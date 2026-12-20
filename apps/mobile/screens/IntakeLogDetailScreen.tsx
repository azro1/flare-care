import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FLARE_TAB_LUCIDE, FlareLucideIcon, type LucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmModal } from "../components/ConfirmModal";
import { Card } from "../components/MidnightLagoonCard";
import { Brown_separator } from "../lib/brown_separator";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { formatUkTimeFromOccurred } from "../lib/bowelMovementShared";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { HEADER_ACTION_BTN_WIDTH, HEADER_CHROME_ICON_SIZE, TRACK_TILES } from "../lib/layoutConstants";
import { TILE_CHIP } from "../lib/slateSage";
import {
  formatIntakeMl,
  intakeFormFromRow,
  intakeKindIcon,
  intakeKindLabel,
  intakeSizeLabel,
  intakePayloadFromForm,
  invalidateIntakeListCache,
  quickIntakeFormState,
  type IntakeFormState,
  type IntakeRow,
} from "../lib/intakeShared";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { IntakeLogSheet } from "./IntakeScreen";

type SessionUser = { id: string };

const ROW_CENTER_PAD = 13;

/** "Thu 3 Dec 2026" — same date line as Bowel Log. */
function formatIntakeLogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not set";
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  return `${weekday} ${d.getDate()} ${month} ${d.getFullYear()}`;
}

/** "Logged Sat 5 Dec at 15:13" — when the entry was saved. */
function formatLoggedLine(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  const time = formatUkTimeFromOccurred(iso);
  return `Logged ${weekday} ${d.getDate()} ${month} at ${time}`;
}

export type IntakeLogDetailParams = {
  id: string;
  kind?: string;
};

function DetailEditHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Edit entry" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.edit} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function DetailDeleteHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Delete entry" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function IntakeLogDetailRow({
  item,
  chip,
  rowStyle,
}: {
  item: { label: string; value: string; icon: LucideIcon };
  chip: { circle: string; icon: string };
  rowStyle: object;
}) {
  const c = useFlareColors();
  const [wraps, setWraps] = useState(false);
  return (
    <View style={[rowStyle, styles.rowBody, wraps ? styles.rowBodyAlignStart : null]}>
      <View style={[styles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={item.icon} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.fieldLabel, { color: c.textSecondary }]}>{item.label}</Text>
        <Text
          style={[styles.fieldValue, { color: c.text }]}
          onTextLayout={(event) => {
            const next = event.nativeEvent.lines.length > 1;
            setWraps((prev) => (prev === next ? prev : next));
          }}
        >
          {item.value}
        </Text>
      </View>
    </View>
  );
}

export function IntakeLogDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const id = String((route.params as IntakeLogDetailParams | undefined)?.id ?? "");
  const paramKind = String((route.params as IntakeLogDetailParams | undefined)?.kind ?? "");
  const intakeId = parseInt(id, 10);

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<IntakeRow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<IntakeFormState>(() => quickIntakeFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const deleteInFlight = useRef(false);

  const load = useCallback(async () => {
    if (!id || Number.isNaN(intakeId)) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from(TABLES.TRACK_INTAKE)
      .select("*")
      .eq("user_id", user.id)
      .eq("id", intakeId)
      .maybeSingle();
    setRow(error || !data ? null : (data as IntakeRow));
    setLoading(false);
  }, [id, intakeId, user.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
    setForm(quickIntakeFormState());
  }, []);

  const handleEdit = useCallback(() => {
    if (!row) return;
    setForm(intakeFormFromRow(row));
    setSaveError("");
    setSheetOpen(true);
  }, [row]);

  const handleSave = useCallback(
    async (values: IntakeFormState) => {
      if (!row) return;
      setSaveError("");
      setSaving(true);
      try {
        const payload = intakePayloadFromForm(values);
        const { error } = await supabase
          .from(TABLES.TRACK_INTAKE)
          .update(payload)
          .eq("id", row.id)
          .eq("user_id", user.id);
        if (error) throw error;
        closeSheet();
        invalidateDashboardSnapshot(user.id);
        invalidateIntakeListCache(user.id);
        await load();
      } catch (err: unknown) {
        setSaveError(err instanceof Error ? err.message : "Could not save this entry.");
      } finally {
        setSaving(false);
      }
    },
    [closeSheet, load, row, user.id],
  );

  const handleDelete = useCallback(async () => {
    if (deleteInFlight.current || !row) return;
    deleteInFlight.current = true;
    setDeleting(true);
    setDeleteOpen(false);
    try {
      const { error } = await supabase.from(TABLES.TRACK_INTAKE).delete().eq("id", row.id).eq("user_id", user.id);
      if (error) throw error;
      invalidateDashboardSnapshot(user.id);
      invalidateIntakeListCache(user.id);
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate("Intake");
    } catch (err: unknown) {
      showFlareAlert("Could not delete", err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeleting(false);
      deleteInFlight.current = false;
    }
  }, [navigation, row, user.id]);

  useLayoutEffect(() => {
    const headerTitle = intakeKindLabel(row?.kind ?? paramKind) || "Food & Drink";
    if (loading || !row) {
      navigation.setOptions({ headerTitle, headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerTitle,
      headerRight: () => (
        <View style={styles.headerEditDeleteRow}>
          <DetailEditHeaderButton onPress={handleEdit} disabled={deleting} />
          <DetailDeleteHeaderButton onPress={() => setDeleteOpen(true)} disabled={deleting} />
        </View>
      ),
    });
    return () => {
      navigation.setOptions({ headerRight: undefined });
    };
  }, [deleting, handleEdit, loading, navigation, paramKind, row]);

  const bottomPad = Math.max(insets.bottom, 16) + 24;
  const notes = row?.notes?.trim() ?? "";

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.screen, paddingBottom: bottomPad }]}>
        <ActivityIndicator size="small" color={c.primary} />
        <Text style={[styles.mutedText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Loading…</Text>
      </View>
    );
  }

  if (!row) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}>
          <Text style={[styles.mutedText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            Could not load this entry.
          </Text>
        </ScrollView>
      </View>
    );
  }

  const amountLabel = formatIntakeMl(row.amount_ml);
  const kindIcon = intakeKindIcon(row.kind);
  const detailRows: { label: string; value: string; icon: LucideIcon }[] = [
    { label: "Item", value: row.body?.trim() || "Not set", icon: kindIcon },
  ];
  const portionLabel = intakeSizeLabel(row.size);
  if (portionLabel) detailRows.push({ label: "Portion", value: portionLabel, icon: FLARE_CHROME_LUCIDE.expandOpen });
  if (row.quantity != null && Number.isFinite(Number(row.quantity))) {
    detailRows.push({ label: "Qty", value: String(row.quantity), icon: FLARE_CHROME_LUCIDE.dose });
  }
  if (amountLabel) detailRows.push({ label: "Amount", value: amountLabel, icon: FLARE_FEATURE_LUCIDE.output });
  detailRows.push(
    { label: "Type", value: intakeKindLabel(row.kind) || "Not set", icon: FLARE_TAB_LUCIDE.logs },
    { label: "Date", value: formatIntakeLogDate(row.occurred_at), icon: FLARE_CHROME_LUCIDE.calendar },
    { label: "Time", value: formatUkTimeFromOccurred(row.occurred_at) || "Not set", icon: FLARE_CHROME_LUCIDE.time },
  );
  if (notes) detailRows.push({ label: "Notes", value: notes, icon: FLARE_CHROME_LUCIDE.notes });

  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}>
          <Card noPadding style={styles.logCard}>
            {detailRows.map((item, index) => {
              const rowStyle =
                index === 0 ? styles.rowFirst : index === detailRows.length - 1 ? styles.rowLast : styles.rowMid;
              return (
                <View key={item.label}>
                  {index > 0 ? <Brown_separator /> : null}
                  <IntakeLogDetailRow item={item} chip={chip} rowStyle={rowStyle} />
                </View>
              );
            })}
          </Card>
          <Text style={[styles.loggedLine, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{formatLoggedLine(row.created_at)}</Text>
        </ScrollView>
      </View>

      <ConfirmModal
        visible={deleteOpen}
        title="Delete entry"
        message="Are you sure you want to delete this entry? This action cannot be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <IntakeLogSheet visible={sheetOpen} editingId={row.id} initialValues={form} saving={saving} saveError={saveError} onClose={closeSheet} onSave={handleSave} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: 0,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  mutedText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  logCard: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 16,
    marginTop: SPACING.sm,
    marginBottom: 0,
  },
  rowMid: {
    minHeight: 72,
    justifyContent: "center",
  },
  rowBody: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  rowBodyAlignStart: {
    alignItems: "flex-start",
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowFirst: {
    paddingBottom: ROW_CENTER_PAD,
  },
  rowLast: {
    paddingTop: ROW_CENTER_PAD,
  },
  fieldLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.fontSize.sm,
    lineHeight: 18,
  },
  fieldValue: {
    marginTop: 4,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.fontSize.button,
    lineHeight: 24,
  },
  loggedLine: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: "center",
    marginTop: SPACING.md,
  },
  headerEditDeleteRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  headerIconBtn: { width: HEADER_ACTION_BTN_WIDTH, height: 44, alignItems: "center", justifyContent: "center" },
});
