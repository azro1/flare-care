import { Repeat } from "lucide-react-native";
import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import type { LucideIcon } from "../lib/flareLucideIcons";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmModal } from "../components/ConfirmModal";
import { FLARE_BUTTON_BORDER_RADIUS, FLARE_BUTTON_MIN_HEIGHT, FLARE_BUTTON_PADDING_H } from "../components/FlareButton";
import { Card } from "../components/MidnightLagoonCard";
import { HeroCard } from "../components/MidnightLagoonHeroCard";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { formatAddedAtHeader } from "../lib/logDisplay";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import {
  deleteMedicationForUser,
  invalidateMedicationsListCache,
  emptyMedicationFormState,
  fetchTakenMedicationIdsForToday,
  formatMedicationReminderTime,
  medicationFormFromRow,
  medicationHasReminder,
  normalizeFrequencyPreset,
  medicationUpdatePayloadFromForm,
  toggleMedicationTakenToday,
  type MedicationFormState,
  type MedicationRow,
} from "../lib/medicationShared";
import { rescheduleLocalRemindersIfGranted } from "../lib/medicationNotifications";
import {
  SLATE_SAGE,
  SLATE_SAGE_ACCENT_TEXT,
  SLATE_SAGE_ACCENT_TEXT_LIGHT,
  SLATE_SAGE_LIGHT,
  TILE_CHIP,
} from "../lib/slateSage";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { APPOINTMENT_DETAIL, HEADER_CHROME_ICON_SIZE, TRACK_TILES } from "../lib/layoutConstants";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { MedicationSheet } from "./MedicationsScreen";

type SessionUser = { id: string };

export type MedicationDetailParams = {
  id: string;
};

function medicationWhenLine(time: string | null | undefined): string {
  const hm = time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  if (hm) return hm;
  const label = formatMedicationReminderTime(time);
  return label === "Not set" ? "" : label;
}

function DetailFact({
  icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  return (
    <View style={styles.fact}>
      <View style={[styles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={icon} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={styles.factText}>
        <Text style={[styles.factLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{label}</Text>
        <Text style={[type.row, { color: c.text }]}>{value}</Text>
      </View>
    </View>
  );
}

function DetailEditHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Edit medication" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function DetailDeleteHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Delete medication" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.trash} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

export function MedicationDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const params = route.params as (MedicationDetailParams & { medicationId?: string | number }) | undefined;
  const id = String(params?.id ?? params?.medicationId ?? "");
  const medId = parseInt(id, 10);

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<MedicationRow | null>(null);
  const [takenToday, setTakenToday] = useState(false);
  const [takenBusy, setTakenBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<MedicationFormState>(() => emptyMedicationFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const deleteInFlight = useRef(false);

  const load = useCallback(async () => {
    if (!id || Number.isNaN(medId)) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [{ data, error }, takenIds] = await Promise.all([
      supabase.from(TABLES.MEDICATIONS).select("*").eq("user_id", user.id).eq("id", medId).maybeSingle(),
      fetchTakenMedicationIdsForToday(user.id),
    ]);
    setRow(error || !data ? null : (data as MedicationRow));
    setTakenToday(takenIds.includes(String(medId)));
    setLoading(false);
  }, [id, medId, user.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
  }, []);

  const handleEdit = useCallback(() => {
    if (!row) return;
    setForm(medicationFormFromRow(row));
    setSaveError("");
    setSheetOpen(true);
  }, [row]);

  const handleSave = useCallback(
    async (values: MedicationFormState) => {
      if (!row) return;
      setSaveError("");
      setSaving(true);
      try {
        const { error } = await supabase
          .from(TABLES.MEDICATIONS)
          .update(medicationUpdatePayloadFromForm(values))
          .eq("id", row.id)
          .eq("user_id", user.id);
        if (error) throw error;
        closeSheet();
        invalidateDashboardSnapshot(user.id);
        invalidateMedicationsListCache(user.id);
        await load();
        try {
          await rescheduleLocalRemindersIfGranted(user.id);
        } catch (error) {
          console.error("MED_REMINDER_RESCHEDULE_ERROR", error);
        }
      } catch (err: unknown) {
        setSaveError(err instanceof Error ? err.message : "Could not save this medication.");
      } finally {
        setSaving(false);
      }
    },
    [closeSheet, load, row, user.id],
  );

  const handleToggleTaken = useCallback(async () => {
    if (!row || takenBusy) return;
    const wasTaken = takenToday;
    setTakenToday(!wasTaken);
    setTakenBusy(true);
    try {
      await toggleMedicationTakenToday(user.id, row.id, wasTaken);
      invalidateDashboardSnapshot(user.id);
    } catch (err: unknown) {
      setTakenToday(wasTaken);
      showFlareAlert("Could not update");
    } finally {
      setTakenBusy(false);
    }
  }, [row, takenBusy, takenToday, user.id]);

  const handleDelete = useCallback(async () => {
    if (deleteInFlight.current || !row) return;
    deleteInFlight.current = true;
    setDeleting(true);
    setDeleteOpen(false);
    try {
      await deleteMedicationForUser(user.id, row.id);
      await recordRecentActivityEvent(user.id, "medication-deleted");
      invalidateDashboardSnapshot(user.id);
      invalidateMedicationsListCache(user.id);
      try {
        await rescheduleLocalRemindersIfGranted(user.id);
      } catch (error) {
        console.error("MED_REMINDER_RESCHEDULE_ERROR", error);
      }
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate("Meds");
    } catch (err: unknown) {
      showFlareAlert("Could not delete");
    } finally {
      setDeleting(false);
      deleteInFlight.current = false;
    }
  }, [navigation, row, user.id]);

  useLayoutEffect(() => {
    if (loading || !row) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerBtnRow}>
          <DetailEditHeaderButton onPress={handleEdit} disabled={deleting} />
          <DetailDeleteHeaderButton onPress={() => setDeleteOpen(true)} disabled={deleting} />
        </View>
      ),
    });
    return () => {
      navigation.setOptions({ headerRight: undefined });
    };
  }, [deleting, handleEdit, loading, navigation, row]);

  const bottomPad = insets.bottom + 24;

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.screen, paddingBottom: bottomPad }]}>
        <ActivityIndicator color={c.primary} />
        <Text style={[styles.loadingText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Loading…</Text>
      </View>
    );
  }

  if (!row) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}>
          <Text style={[styles.errorText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Could not load this medication.</Text>
        </ScrollView>
      </View>
    );
  }

  const addedLine = formatAddedAtHeader(row.created_at);
  const frequency = normalizeFrequencyPreset(row.frequency);
  const dosage = row.dosage?.trim() ?? "";
  const whenLine = medicationWhenLine(row.time_of_day);
  const hasReminder = medicationHasReminder(row);
  const notes = row.notes?.trim() ?? "";

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]} showsVerticalScrollIndicator={false}>
          <HeroCard
            fillStart={c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card}
            fillEnd={c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card}
            style={[
              styles.hero,
              styles.flatCard,
            ]}
          >
            <Text style={[styles.heroTitle, { color: c.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
              {row.name}
            </Text>
          </HeroCard>

          <Card
            noPadding
            style={[
              styles.detailsCard,
              styles.flatCard,
              { backgroundColor: c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card },
            ]}
          >
            <DetailFact icon={FLARE_FEATURE_LUCIDE.meds} label="Dosage" value={row.dosage?.trim() || "Not set"} />
            <DetailFact icon={Repeat} label="Frequency" value={frequency || "Not set"} />
            <DetailFact icon={FLARE_CHROME_LUCIDE.bell} label="Reminder" value={formatMedicationReminderTime(row.time_of_day)} />
          </Card>

          {notes ? (
            <Card
              style={[
                styles.notesCard,
                styles.flatCard,
                { backgroundColor: c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card },
              ]}
            >
              <Text style={[styles.notesLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Notes</Text>
              <Text style={[type.row, { color: c.text }]}>{notes}</Text>
            </Card>
          ) : null}

          <View style={styles.takenActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ checked: takenToday }}
              accessibilityLabel={takenToday ? "Taken today" : "Mark as taken today"}
              onPress={handleToggleTaken}
              disabled={takenBusy}
              style={[
                styles.takenButton,
                {
                  backgroundColor: takenToday
                    ? c.cta
                    : c.isDark
                      ? SLATE_SAGE.trayRow
                      : SLATE_SAGE_LIGHT.card,
                  opacity: takenBusy ? 0.6 : 1,
                },
              ]}
            >
              {takenToday ? (
                <FlareLucideIcon
                  icon={FLARE_CHROME_LUCIDE.check}
                  size={18}
                  color={c.onCta}
                />
              ) : null}
              <Text
                style={[
                  type.button,
                  {
                    color: takenToday
                      ? c.onCta
                      : c.isDark
                        ? SLATE_SAGE_ACCENT_TEXT
                        : SLATE_SAGE_ACCENT_TEXT_LIGHT,
                  },
                ]}
              >
                {takenToday ? "Taken today" : "Mark as taken today"}
              </Text>
            </Pressable>
          </View>

          {addedLine ? (
            <Text style={[styles.added, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{addedLine}</Text>
          ) : null}
        </ScrollView>
      </View>

      <ConfirmModal
        visible={deleteOpen}
        title="Delete medication"
        message="Are you sure you want to delete this medication? This cannot be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <MedicationSheet visible={sheetOpen} editingId={row.id} initialValues={form} saving={saving} saveError={saveError} onClose={closeSheet} onSave={handleSave} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.screen,
  },
  hero: {
    marginTop: 0,
    padding: APPOINTMENT_DETAIL.heroPadding,
    borderWidth: 0,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    marginBottom: SPACING.xxs,
  },
  flatCard: {
    shadowOpacity: 0,
    elevation: 0,
  },
  detailsCard: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
    marginBottom: 0,
  },
  fact: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: 11,
    paddingHorizontal: SPACING.card,
    marginVertical: 0,
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  factText: {
    flex: 1,
    gap: APPOINTMENT_DETAIL.labelValueGap,
  },
  factLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
  notesCard: {
    padding: SPACING.card,
    marginTop: SPACING.lg,
    marginBottom: 0,
  },
  notesLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    marginBottom: APPOINTMENT_DETAIL.notesLabelGap,
  },
  added: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: "center",
    marginTop: SPACING.md,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
    marginTop: SPACING.xl,
  },
  headerBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.screen,
  },
  headerIconBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  takenActions: {
    marginTop: 24,
  },
  takenButton: {
    minHeight: FLARE_BUTTON_MIN_HEIGHT,
    borderRadius: FLARE_BUTTON_BORDER_RADIUS,
    borderWidth: 0,
    paddingHorizontal: FLARE_BUTTON_PADDING_H,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    gap: SPACING.sm,
  },
});
