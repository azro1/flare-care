import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FlareLucideIcon, type LucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmModal } from "../components/ConfirmModal";
import { Card } from "../components/MidnightLagoonCard";
import { LogDetailHeroHeader } from "../components/LogDetailHeroHeader";
import { Brown_separator } from "../lib/brown_separator";
import { getBristolTypeMeta } from "../lib/bristolStoolChart";
import {
  boolToTri,
  invalidateBowelListCache,
  type BowelMovementRow,
  formatUkTimeFromOccurred,
  triStateDisplayLabel,
  bowelFormFromRow,
  bowelFormHasOptionalDetails,
  bowelPayloadFromForm,
  quickBowelFormState,
  type BowelFormState,
} from "../lib/bowelMovementShared";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { HEADER_ACTION_BTN_WIDTH, HEADER_CHROME_ICON_SIZE, TRACK_TILES } from "../lib/layoutConstants";
import { TILE_CHIP } from "../lib/slateSage";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import type { BowelReturnParams, BristolGuideParams } from "./BristolGuideScreen";
import { BowelLogSheet } from "./BowelScreen";

type SessionUser = { id: string };

export type BowelLogDetailParams = {
  id: string;
  pickedBristolType?: number;
  openLogSheet?: boolean;
};

function triStateFromBool(value: boolean | null): string {
  return triStateDisplayLabel(boolToTri(value));
}

/** "Thu 3 Dec 2026" — the date row on Bowel Log. */
function formatBowelLogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not set";
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  return `${weekday} ${d.getDate()} ${month} ${d.getFullYear()}`;
}

/** "Logged: Sat 5 Dec at 3:13 pm" — when the entry was saved. */
function formatLoggedLine(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  const time = formatUkTimeFromOccurred(iso);
  return `Logged: ${weekday} ${d.getDate()} ${month} at ${time}`;
}

function formatBristolValue(type: number): string {
  const meta = getBristolTypeMeta(type);
  if (!meta) return `Type ${type}`;
  return `Type ${meta.type}`;
}

const ROW_CENTER_PAD = 13;

function DetailEditHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Edit entry"
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={styles.headerEditButton}
    >
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.edit} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function DetailDeleteHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Delete entry"
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={styles.headerDeleteButton}
    >
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function DetailEditDeleteHeaderButtons({
  onEdit,
  onDelete,
  disabled,
}: {
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.headerEditDeleteRow}>
      <DetailEditHeaderButton onPress={onEdit} disabled={disabled} />
      <DetailDeleteHeaderButton onPress={onDelete} disabled={disabled} />
    </View>
  );
}

function BowelLogDetailRow({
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

export function BowelLogDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const routeParams: Partial<BowelLogDetailParams> = (route.params as BowelLogDetailParams | undefined) ?? {};
  const id = String(routeParams.id ?? "");

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<BowelMovementRow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<BowelFormState>(() => quickBowelFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const deleteInFlight = useRef(false);

  const load = useCallback(async () => {
    if (!id) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from(TABLES.BOWEL_MOVEMENTS)
      .select("*")
      .eq("user_id", user.id)
      .eq("id", id)
      .maybeSingle();
    setRow(error || !data ? null : (data as BowelMovementRow));
    setLoading(false);
  }, [id, user.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useFocusEffect(
    useCallback(() => {
      const params = route.params as BowelLogDetailParams | undefined;
      const picked = params?.pickedBristolType;
      if (picked == null || picked < 1 || picked > 7) return;
      setForm((prev) => ({ ...prev, bristolType: picked }));
      if (params?.openLogSheet) {
        setSheetOpen(true);
        setSaveError("");
      }
      navigation.setParams({ pickedBristolType: undefined, openLogSheet: undefined });
    }, [navigation, route.params]),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
    setShowOptional(false);
    setForm(quickBowelFormState());
  }, []);

  const openGuide = useCallback(
    (highlightedType: number | null) => {
      const reopenSheet = sheetOpen;
      if (reopenSheet) setSheetOpen(false);
      const guideParams: BristolGuideParams = {
        pickMode: true,
        highlightedType: (highlightedType ?? form.bristolType) ?? undefined,
        returnOpenLogSheet: reopenSheet,
        returnRoute: "BowelLogDetail",
        returnRouteParams: { id },
      };
      navigation.navigate("BristolGuide", guideParams);
    },
    [form.bristolType, id, navigation, sheetOpen],
  );

  const handleSave = useCallback(
    async (values: BowelFormState) => {
      if (!id) return;
      setSaveError("");
      setSaving(true);
      try {
        const payload = bowelPayloadFromForm(values);
        const { error } = await supabase
          .from(TABLES.BOWEL_MOVEMENTS)
          .update(payload)
          .eq("id", id)
          .eq("user_id", user.id);
        if (error) throw error;
        closeSheet();
        invalidateDashboardSnapshot(user.id);
        await load();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Could not save this log.";
        setSaveError(message);
      } finally {
        setSaving(false);
      }
    },
    [closeSheet, id, load, user.id],
  );

  const handleDelete = useCallback(async () => {
    if (deleteInFlight.current || !id) return;
    deleteInFlight.current = true;
    setDeleting(true);
    setDeleteOpen(false);
    try {
      const { error } = await supabase.from(TABLES.BOWEL_MOVEMENTS).delete().eq("id", id).eq("user_id", user.id);
      if (error) throw error;
      await recordRecentActivityEvent(user.id, "bowel-deleted");
      invalidateDashboardSnapshot(user.id);
      invalidateBowelListCache(user.id);
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate("Bowel");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not delete this log.";
      showFlareAlert("Could not delete", message);
    } finally {
      setDeleting(false);
      deleteInFlight.current = false;
    }
  }, [id, navigation, user.id]);

  const handleEdit = useCallback(() => {
    if (!row) return;
    const next = bowelFormFromRow(row);
    setForm(next);
    setSaveError("");
    setShowOptional(bowelFormHasOptionalDetails(next));
    setSheetOpen(true);
  }, [row]);

  useLayoutEffect(() => {
    if (loading || !row) {
      navigation.setOptions({ headerTitle: "Log Details", headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerTitle: "Log Details",
      headerRight: () => (
        <DetailEditDeleteHeaderButtons
          onEdit={handleEdit}
          onDelete={() => setDeleteOpen(true)}
          disabled={deleting}
        />
      ),
    });
    return () => {
      navigation.setOptions({ headerRight: undefined });
    };
  }, [deleting, handleEdit, loading, navigation, row]);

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

  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const typeTitle = getBristolTypeMeta(row.bristol_type)?.shortLabel || "Not set";
  const detailRows: { label: string; value: string; icon: LucideIcon }[] = [
    { label: "Date", value: formatBowelLogDate(row.occurred_at), icon: FLARE_CHROME_LUCIDE.calendar },
    { label: "Time", value: formatUkTimeFromOccurred(row.occurred_at) || "Not set", icon: FLARE_CHROME_LUCIDE.time },
    { label: "Bristol type", value: formatBristolValue(row.bristol_type), icon: FLARE_FEATURE_LUCIDE.bowel },
    { label: "Blood visible?", value: triStateFromBool(row.blood), icon: FLARE_FEATURE_LUCIDE.output },
    { label: "Pain or straining?", value: triStateFromBool(row.strain), icon: FLARE_FEATURE_LUCIDE.symptoms },
    { label: "Urgent need to go?", value: triStateFromBool(row.urgency), icon: FLARE_FEATURE_LUCIDE.goingOut },
  ];

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}>
          <LogDetailHeroHeader title={typeTitle} />
          <Card noPadding style={styles.logCard}>
            {detailRows.map((item, index) => {
              const rowStyle =
                index === 0 ? styles.rowFirst : index === detailRows.length - 1 ? styles.rowLast : styles.rowMid;
              return (
                <View key={item.label}>
                  {index > 0 ? <Brown_separator /> : null}
                  <BowelLogDetailRow item={item} chip={chip} rowStyle={rowStyle} />
                </View>
              );
            })}
          </Card>
          <Text style={[styles.loggedLine, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{formatLoggedLine(row.created_at)}</Text>
          {notes ? (
            <Text style={[styles.notesText, { color: c.text }]}>{notes}</Text>
          ) : null}
        </ScrollView>
      </View>

      <ConfirmModal
        visible={deleteOpen}
        title="Delete bowel log"
        message="Are you sure you want to delete this log? This action cannot be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <BowelLogSheet
        visible={sheetOpen}
        editingId={id}
        initialValues={form}
        saving={saving}
        saveError={saveError}
        showOptional={showOptional}
        setShowOptional={setShowOptional}
        onClose={closeSheet}
        onSave={handleSave}
        onOpenGuide={(highlightedType) => openGuide(highlightedType)}
      />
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
  rowFirst: {
    paddingBottom: ROW_CENTER_PAD,
  },
  rowLast: {
    paddingTop: ROW_CENTER_PAD,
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
  notesText: {
    marginTop: 12,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.fontSize.button,
    lineHeight: 24,
  },
  headerEditDeleteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  headerEditButton: {
    width: HEADER_ACTION_BTN_WIDTH,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerDeleteButton: {
    width: HEADER_ACTION_BTN_WIDTH,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
