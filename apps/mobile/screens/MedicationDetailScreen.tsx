import { Repeat } from "lucide-react-native";
import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import type { LucideIcon } from "../lib/flareLucideIcons";
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmModal } from "../components/ConfirmModal";
import { DoseTick, DoseUndoLink, TookOnePill } from "../components/MedicationDoseControls";
import { Card } from "../components/MidnightLagoonCard";
import { HeroCard } from "../components/MidnightLagoonHeroCard";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { TrayRow } from "../components/MidnightLagoonTray";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { formatAddedAtHeader } from "../lib/logDisplay";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import {
  deleteMedicationForUser,
  invalidateMedicationsListCache,
  emptyMedicationFormState,
  formatMedicationAmount,
  formatMedicationReminderTime,
  formatTakenAt,
  MEDICATION_AS_NEEDED_LABEL,
  medicationDoseTimes,
  medicationFormFromRow,
  medicationIsAsNeeded,
  medicationReminderSlots,
  normalizeFrequencyPreset,
  medicationUpdatePayloadFromForm,
  scheduledDoseLabel,
  scheduledDosesForToday,
  type MedicationFormState,
  type MedicationRow,
  type ScheduledDose,
} from "../lib/medicationShared";
import { rescheduleLocalRemindersIfGranted } from "../lib/medicationNotifications";
import { useMedicationsList } from "../lib/useMedicationsList";
import { useReduceMotion } from "../lib/useReduceMotion";
import { useTodayDoses } from "../lib/useTodayDoses";
import { SLATE_SAGE, SLATE_SAGE_LIGHT, TILE_CHIP } from "../lib/slateSage";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { APPOINTMENT_DETAIL, HEADER_CHROME_ICON_SIZE, MED_DOSE, TRACK_TILES } from "../lib/layoutConstants";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { MedicationSheet } from "./MedicationsScreen";

type SessionUser = { id: string };

export type MedicationDetailParams = {
  id: string;
};

function doseTimesLine(row: MedicationRow): string {
  const times = medicationDoseTimes(row).filter(Boolean);
  return times.length ? times.map(formatMedicationReminderTime).join(", ") : "Not set";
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
  const [wraps, setWraps] = useState(false);
  return (
    <View style={[styles.fact, wraps ? styles.factAlignStart : null]}>
      <View style={[styles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={icon} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={styles.factText}>
        <Text style={[styles.factLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{label}</Text>
        <Text
          style={[type.row, { color: c.text }]}
          onTextLayout={(event) => {
            const next = event.nativeEvent.lines.length > 1;
            setWraps((prev) => (prev === next ? prev : next));
          }}
        >
          {value}
        </Text>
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
  const { meds: allMeds, loading: medsLoading, load: loadAllMeds } = useMedicationsList(user.id);
  const today = useTodayDoses(user.id, allMeds, !medsLoading);
  const reduceMotion = useReduceMotion();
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
    const { data, error } = await supabase.from(TABLES.MEDICATIONS).select("*").eq("user_id", user.id).eq("id", medId).maybeSingle();
    setRow(error || !data ? null : (data as MedicationRow));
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
        await Promise.all([load(), loadAllMeds()]);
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
    [closeSheet, load, loadAllMeds, row, user.id],
  );

  const toggleDose = useCallback(
    (dose: ScheduledDose) => {
      if (!reduceMotion) {
        LayoutAnimation.configureNext(LayoutAnimation.create(MED_DOSE.moveMs, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity));
      }
      today.setDoseTaken(dose.med, dose.index, dose.key, !today.isTaken(dose.key)).catch(() => {
        showFlareAlert("Could not update", "Please try again.");
      });
    },
    [reduceMotion, today],
  );

  const todaysDoses = useMemo(() => (row ? scheduledDosesForToday([row]) : []), [row]);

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
  const asNeeded = medicationIsAsNeeded(row);
  const frequency = asNeeded ? MEDICATION_AS_NEEDED_LABEL : normalizeFrequencyPreset(row.frequency);
  const amount = formatMedicationAmount(row.dosage);
  const hasReminder = medicationReminderSlots([row]).length > 0;
  const notes = row.notes?.trim() ?? "";
  const neededTimes = (today.doses?.asNeeded[String(row.id)] ?? []).map((d) => d.takenAt);
  const neededBusy = today.busyMedIds.has(String(row.id));
  const doseRow = {
    paddingLeft: SPACING.card,
    paddingRight: SPACING.xs,
    paddingVertical: 0,
    height: TRACK_TILES.height,
    marginVertical: 0,
    backgroundColor: "transparent",
  };

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]} showsVerticalScrollIndicator={false}>
          <HeroCard
            fillStart={c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card}
            fillEnd={c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card}
            style={[
              styles.hero,
            ]}
          >
            <View style={styles.heroTop}>
              <Text style={[styles.heroTitle, { color: c.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
                {row.name}
              </Text>
              {hasReminder ? (
                <View accessible accessibilityLabel="Reminder on">
                  <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.bell} size={HEADER_CHROME_ICON_SIZE} color={c.mossCardText} />
                </View>
              ) : null}
            </View>
          </HeroCard>

          <Card
            noPadding
            style={styles.detailsCard}
          >
            <DetailFact icon={FLARE_FEATURE_LUCIDE.meds} label="Amount" value={amount || "Not set"} />
            <DetailFact icon={Repeat} label="How often" value={frequency || "Not set"} />
            {!asNeeded ? (
              <DetailFact icon={FLARE_CHROME_LUCIDE.time} label={todaysDoses.length > 1 ? "Times" : "Time"} value={doseTimesLine(row)} />
            ) : null}
          </Card>

          {today.ready && (todaysDoses.length > 0 || asNeeded) ? (
            <>
              <SectionLabel style={{ marginTop: TRACK_TILES.sectionGap }}>Today</SectionLabel>
              <Card noPadding style={styles.todayCard}>
                {asNeeded ? (
                  <TrayRow
                    plain
                    reserveTwoLineLabel
                    label={neededTimes.length ? `${neededTimes.length} today` : "None today"}
                    sublabel={neededTimes.length ? formatTakenAt(neededTimes[neededTimes.length - 1]) : undefined}
                    trailing={
                      <View style={styles.neededActions}>
                        {neededTimes.length ? <DoseUndoLink disabled={neededBusy} onPress={() => today.undoOne(row).catch(() => showFlareAlert("Could not update", "Please try again."))} /> : null}
                        <TookOnePill disabled={neededBusy} onPress={() => today.tookOne(row).catch(() => showFlareAlert("Could not save", "Please try again."))} />
                      </View>
                    }
                    style={doseRow}
                  />
                ) : (
                  todaysDoses.map((dose) => {
                    const taken = today.isTaken(dose.key);
                    const takenAt = today.doses?.taken[dose.key] ?? new Date().toISOString();
                    const label = scheduledDoseLabel(dose) || "Today's dose";
                    return (
                      <TrayRow
                        key={dose.key}
                        plain
                        reserveTwoLineLabel
                        label={label}
                        labelColor={taken ? c.textSecondary : undefined}
                        sublabel={taken ? formatTakenAt(takenAt) : undefined}
                        trailing={
                          <DoseTick
                            taken={taken}
                            label={taken ? `${label} taken. Tap to untick` : `Mark ${label} as taken`}
                            onPress={() => toggleDose(dose)}
                          />
                        }
                        style={doseRow}
                      />
                    );
                  })
                )}
              </Card>
            </>
          ) : null}

          {notes ? (
            <Card
              style={styles.notesCard}
            >
              <Text style={[styles.notesLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Notes</Text>
              <Text style={[type.row, { color: c.text }]}>{notes}</Text>
            </Card>
          ) : null}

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
  heroTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  heroTitle: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    marginBottom: SPACING.xxs,
  },
  detailsCard: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
    marginBottom: 0,
  },
  todayCard: {
    padding: SPACING.xs,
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
  factAlignStart: {
    alignItems: "flex-start",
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
  neededActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingRight: SPACING.sm,
  },
});
