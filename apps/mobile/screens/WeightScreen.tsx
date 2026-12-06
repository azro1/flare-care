import { FLARE_CHROME_LUCIDE, FlareLucideIcon, FLARE_FEATURE_LUCIDE } from "../lib/flareLucideIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  InteractionManager,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "../components/FormSheet";
import { flareFieldErrorStyle, FlareTextInput, FLARE_INPUT_BORDER_RADIUS } from "../components/FlareInput";
import { Card } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { ScreenHeader } from "../components/MidnightLagoonScreenHeader";
import { ConfirmModal } from "../components/ConfirmModal";
import { TrackerThumbFab, useTrackerThumbFabLayout } from "../components/TrackerThumbFab";
import { STACKED_DETAIL_ROW_EDGE } from "../components/StackedDetailField";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import { useLogListSelection } from "../lib/useLogListSelection";
import { usePaginatedLogList } from "../lib/paginatedLogList";
import { useDeferredListLoading } from "../lib/useDeferredListLoading";
import { formatUkDate } from "../lib/formatUkDate";
import { SPACING, TYPOGRAPHY, RADIUS } from "../designTokens";
import {
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  CARD_SECTION_INNER_GAP,
  TRACK_TILES,
  UNDER_CARD_LINK,
  SCREEN_EDGE_PADDING,
  bottomTabBarHeight,
} from "../lib/layoutConstants";
import {
  WEIGHT_FEATURE_ICON,
  deleteWeightsForUser,
  formatWeightKg,
  getWeightListCache,
  invalidateWeightListCache,
  normalizeWeightKgInput,
  quickWeightFormState,
  setWeightListCache,
  validateWeightForm,
  weightPayloadFromForm,
  type WeightFormState,
  type WeightRow,
} from "../lib/weightShared";
import { LOG_HISTORY_LOAD_MORE_BATCH } from "../components/LogHistoryList";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseYmd(s: string): Date {
  const d = new Date(`${s}T12:00:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

function isAndroidPickerDismissed(event: { type?: string }): boolean {
  return Platform.OS === "android" && event.type === "dismissed";
}

export function WeightLogSheet({
  visible,
  editingId,
  initialValues,
  saving,
  saveError,
  onClose,
  onSave,
}: {
  visible: boolean;
  editingId: number | null;
  initialValues: WeightFormState;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: WeightFormState) => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [form, setForm] = useState<WeightFormState>(initialValues);
  const [fieldError, setFieldError] = useState("");
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [pickerDraftDate, setPickerDraftDate] = useState<Date | null>(null);

  React.useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setFieldError("");
    }
  }, [visible, initialValues]);

  const setField = <K extends keyof WeightFormState>(key: K, value: WeightFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePress = () => {
    const validationError = validateWeightForm(form);
    if (validationError) {
      setFieldError(validationError);
      return;
    }
    setFieldError("");
    onSave(form);
  };

  const handleDatePickerChange = (event: { type?: string }, d?: Date) => {
    if (Platform.OS === "android") {
      setDatePickerOpen(false);
      setPickerDraftDate(null);
      if (isAndroidPickerDismissed(event)) return;
      if (event.type === "set" && d) setField("date", toYmd(d));
      return;
    }
    setDatePickerOpen(false);
    setPickerDraftDate(null);
    if (event.type === "dismissed") return;
    if (d) setField("date", toYmd(d));
  };

  return (
    <FormSheet
      visible={visible}
      title={editingId ? "Edit weight" : "Log weight"}
      saveLabel="Save weight"
      saving={saving}
      onClose={onClose}
      onSave={handleSavePress}
      dock={
        datePickerOpen && pickerDraftDate ? (
          <DateTimePicker
            value={pickerDraftDate}
            mode="date"
            display="default"
            maximumDate={new Date()}
            onChange={handleDatePickerChange}
          />
        ) : null
      }
    >
      <View>
        <SheetFieldLabel>Date *</SheetFieldLabel>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Date"
          onPress={() => {
            setPickerDraftDate(form.date ? parseYmd(form.date) : new Date());
            setDatePickerOpen(true);
          }}
          style={[formSheetStyles.whenPill, fieldStyle]}
        >
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.calendar} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
          <Text style={[formSheetStyles.whenPillText, { color: form.date ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            {form.date ? formatUkDate(form.date) : "Select date"}
          </Text>
        </Pressable>
      </View>

      <View>
        <SheetFieldLabel>Weight (kg) *</SheetFieldLabel>
        <FlareTextInput
          value={form.valueKg}
          onChangeText={(valueKg) => setField("valueKg", normalizeWeightKgInput(valueKg))}
          placeholder="e.g. 70.5"
          placeholderTextColor={c.sheetPlaceholder}
          keyboardType="decimal-pad"
          style={fieldStyle}
        />
      </View>

      <View>
        <SheetFieldLabel>Notes</SheetFieldLabel>
        <FlareTextInput
          multiline
          value={form.notes}
          onChangeText={(notes) => setField("notes", notes)}
          placeholder="e.g. morning, after breakfast"
          placeholderTextColor={c.sheetPlaceholder}
          style={[fieldStyle, formSheetStyles.notesInput]}
        />
      </View>

      {fieldError ? <Text style={errTextStyle}>{fieldError}</Text> : null}
      {saveError ? <Text style={errTextStyle}>{saveError}</Text> : null}
    </FormSheet>
  );
}

export function WeightScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const tabBarClearance = bottomTabBarHeight(insets.bottom);
  const { scrollBottomPad } = useTrackerThumbFabLayout(tabBarClearance);

  const {
    rows: historyRows,
    totalCount: historyTotalCount,
    visibleCount: historyVisibleCount,
    loading: historyLoading,
    loadingMore: historyLoadingMore,
    hasMore: historyHasMore,
    loadMore: loadMoreHistory,
    refresh: refreshHistoryLoad,
    syncExpandedFromCache,
  } = usePaginatedLogList<WeightRow>({
    userId: user.id,
    table: TABLES.TRACK_WEIGHT,
    select: "*",
    orderColumn: "date",
    ascending: false,
    initialVisible: LOG_HISTORY_LOAD_MORE_BATCH,
    cache: {
      get: getWeightListCache,
      set: setWeightListCache,
    },
  });

  const [form, setForm] = useState<WeightFormState>(() => quickWeightFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const weightItemIds = useMemo(() => historyRows.map((row) => String(row.id)), [historyRows]);
  const {
    selectionMode,
    selectedIds,
    bulkDeleteOpen,
    setBulkDeleteOpen,
    bulkDeleting,
    enterSelectionWith,
    toggleSelect,
    runBulkDelete,
  } = useLogListSelection({
    routeName: "Weight",
    itemIds: weightItemIds,
    navigation,
    headerTitle: "",
    renderIdleHeaderRight: undefined,
  });

  const handleBulkDeleteConfirm = useCallback(() => {
    void runBulkDelete(async (ids) => {
      try {
        await deleteWeightsForUser(user.id, ids);
        await recordRecentActivityEvent(user.id, "weight-deleted");
        invalidateDashboardSnapshot(user.id);
        invalidateWeightListCache(user.id);
        await refreshHistoryLoad();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Could not delete these entries.";
        showFlareAlert("Could not delete", message);
        throw err;
      }
    });
  }, [refreshHistoryLoad, runBulkDelete, user.id]);

  const refreshHistoryLoadRef = useRef(refreshHistoryLoad);
  refreshHistoryLoadRef.current = refreshHistoryLoad;
  const syncExpandedFromCacheRef = useRef(syncExpandedFromCache);
  syncExpandedFromCacheRef.current = syncExpandedFromCache;

  useFocusEffect(
    useCallback(() => {
      syncExpandedFromCacheRef.current();
      const task = InteractionManager.runAfterInteractions(() => {
        void refreshHistoryLoadRef.current();
      });
      return () => task.cancel();
    }, []),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
    setEditingId(null);
    setForm(quickWeightFormState());
  }, []);

  const openNewLog = useCallback(() => {
    setForm(quickWeightFormState());
    setEditingId(null);
    setSaveError("");
    setSheetOpen(true);
  }, []);

  const handleSave = async (values: WeightFormState) => {
    setSaveError("");
    setSaving(true);
    try {
      const payload = weightPayloadFromForm(values);
      if (editingId) {
        const { error } = await supabase.from(TABLES.TRACK_WEIGHT).update(payload).eq("id", editingId).eq("user_id", user.id);
        if (error) throw error;
        await recordRecentActivityEvent(user.id, "weight-updated");
      } else {
        const { error } = await supabase.from(TABLES.TRACK_WEIGHT).insert([{ ...payload, user_id: user.id }]);
        if (error) throw error;
      }
      closeSheet();
      invalidateDashboardSnapshot(user.id);
      void refreshHistoryLoad();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not save this entry.";
      setSaveError(message);
    } finally {
      setSaving(false);
    }
  };

  const listInitialLoad = historyLoading && historyRows.length === 0;
  const showListLoading = useDeferredListLoading(listInitialLoad);
  const historyEmpty = !historyLoading && historyTotalCount === 0;
  const showFab = !selectionMode;

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: showFab ? scrollBottomPad : Math.max(insets.bottom, 16) + 24 }]}
        >
          <ScreenHeader title="My Weight" />
          {showListLoading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={c.primary} />
            </View>
          ) : historyEmpty ? (
            <Card>
              <View style={styles.emptyWrap}>
                <FlareLucideIcon icon={WEIGHT_FEATURE_ICON} size={40} color={c.textSecondary} />
                <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                  No weight entries yet.
                </Text>
              </View>
            </Card>
          ) : (
            <>
              <Card noPadding style={{ marginBottom: 0 }}>
                {historyRows.map((row) => {
                  const timestamp = new Date(row.date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  });
                  return (
                    <TrayRow
                      key={row.id}
                      plain
                      icon={FLARE_FEATURE_LUCIDE.weight}
                      iconDisc
                      label={formatWeightKg(row.value_kg)}
                      value={timestamp}
                      showChevron
                      selectionMode={selectionMode}
                      selected={selectedIds.has(String(row.id))}
                      onPress={() => {
                        if (selectionMode) toggleSelect(String(row.id));
                        else navigation.navigate("WeightLogDetail", { id: String(row.id) });
                      }}
                      onLongPress={selectionMode ? undefined : () => enterSelectionWith(String(row.id))}
                      style={styles.weightRow}
                    />
                  );
                })}
              </Card>

              {historyHasMore ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void loadMoreHistory()}
                  style={({ pressed }) => [styles.loadMore, pressed && { opacity: 0.7 }]}
                >
                  <Text style={[styles.loadMoreText, { color: c.isDark ? UNDER_CARD_LINK.colorDark : UNDER_CARD_LINK.colorLight, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>
                    {historyLoadingMore ? "loading…" : "load more"}
                  </Text>
                </Pressable>
              ) : null}
            </>
          )}
        </ScrollView>

        {showFab ? <TrackerThumbFab accessibilityLabel="Log weight" onPress={openNewLog} tabBarClearance={tabBarClearance} /> : null}
      </View>

      <ConfirmModal
        visible={bulkDeleteOpen}
        title={selectedIds.size === 1 ? "Delete entry?" : `Delete ${selectedIds.size} entries?`}
        message="This action cannot be undone."
        confirmLabel={bulkDeleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />

      {sheetOpen ? (
        <WeightLogSheet visible={sheetOpen} editingId={editingId} initialValues={form} saving={saving} saveError={saveError} onClose={closeSheet} onSave={handleSave} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  loadingWrap: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyWrap: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
    gap: SPACING.md,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
  },
  weightRow: {
    marginVertical: 0,
    backgroundColor: "transparent",
  },
  loadMore: {
    marginTop: UNDER_CARD_LINK.gapFromCard,
    minHeight: TRACK_TILES.historyMinHeight,
    justifyContent: "center",
    paddingBottom: 0,
    alignItems: "center",
  },
  loadMoreText: {
    fontSize: UNDER_CARD_LINK.fontSize,
  },
  sheetRoot: { flex: 1 },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingBottom: SCREEN_EDGE_PADDING,
  },
  sheetClose: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  sheetTitle: { fontSize: FLARE_FONT_SIZE.navTitle, fontFamily: FLARE_FONT_FAMILY.bold },
  sheetScroll: { paddingHorizontal: 20, paddingTop: 14 },
  datePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: FLARE_INPUT_BORDER_RADIUS,
    borderWidth: 1,
  },
  datePillText: { flex: 1, fontSize: FLARE_FONT_SIZE.body, fontFamily: FLARE_FONT_FAMILY.regular },
  notesInput: { marginTop: 0 },
  fieldError: { marginTop: 8, marginBottom: 4 },
  sheetActions: { marginTop: STACKED_DETAIL_ROW_EDGE, gap: 8 },
});
