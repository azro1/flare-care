import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { SegmentedTabs } from "../components/MidnightLagoonSegmentedTabs";
import { ConfirmModal } from "../components/ConfirmModal";
import { OptionPickerModal } from "../components/OptionPickerModal";
import { TrackerThumbFab, useTrackerThumbFabLayout } from "../components/TrackerThumbFab";
import { STACKED_DETAIL_ROW_EDGE } from "../components/StackedDetailField";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { useLogListSelection } from "../lib/useLogListSelection";
import { usePaginatedLogList } from "../lib/paginatedLogList";
import { formatUkDate } from "../lib/formatUkDate";
import { formatTime12hFromHm } from "../lib/formatTime12h";
import { snapTimeHmFromDate } from "../lib/bowelMovementShared";
import { useDeferredListLoading } from "../lib/useDeferredListLoading";
import { SPACING, TYPOGRAPHY, RADIUS } from "../designTokens";
import {
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  NAV_ROW_CHEVRON_SIZE,
  SCREEN_EDGE_PADDING,
  TRACK_TILES,
  UNDER_CARD_LINK,
  TIME_PICKER_MINUTE_INTERVAL,
  bottomTabBarHeight,
} from "../lib/layoutConstants";
import {
  INTAKE_KIND_OPTIONS,
  INTAKE_SIZE_OPTIONS,
  deleteIntakesForUser,
  getIntakeListCache,
  intakeKindIcon,
  intakeKindLabel,
  intakeSizeLabel,
  intakePayloadFromForm,
  invalidateIntakeListCache,
  normalizeIntakeKind,
  normalizeIntakeMlInput,
  normalizeIntakeQuantityInput,
  quickIntakeFormState,
  setIntakeListCache,
  validateIntakeForm,
  type IntakeFormState,
  type IntakeKind,
  type IntakeRow,
} from "../lib/intakeShared";
import { LOG_HISTORY_LOAD_MORE_BATCH } from "../components/LogHistoryList";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { Brown_separator } from "../lib/brown_separator";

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

function formDateTimeToDate(dateYmd: string, timeHm: string): Date {
  if (dateYmd && timeHm) {
    const d = new Date(`${dateYmd}T${timeHm}:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (dateYmd) return parseYmd(dateYmd);
  return new Date();
}

function isAndroidPickerDismissed(event: { type?: string }): boolean {
  return Platform.OS === "android" && event.type === "dismissed";
}

export function IntakeLogSheet({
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
  initialValues: IntakeFormState;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: IntakeFormState) => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [form, setForm] = useState<IntakeFormState>(initialValues);
  const [fieldError, setFieldError] = useState("");
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [pickerDraftDate, setPickerDraftDate] = useState<Date | null>(null);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [pickerDraftTime, setPickerDraftTime] = useState<Date | null>(null);
  const [kindPickerOpen, setKindPickerOpen] = useState(false);
  const [portionPickerOpen, setPortionPickerOpen] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setFieldError("");
      setDatePickerOpen(false);
      setTimePickerOpen(false);
      setKindPickerOpen(false);
      setPortionPickerOpen(false);
      setPickerDraftDate(null);
      setPickerDraftTime(null);
    }
  }, [visible, initialValues]);

  const setField = <K extends keyof IntakeFormState>(key: K, value: IntakeFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePress = () => {
    const validationError = validateIntakeForm(form);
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

  const handleTimePickerChange = (event: { type?: string }, d?: Date) => {
    if (Platform.OS === "android") {
      setTimePickerOpen(false);
      setPickerDraftTime(null);
      if (isAndroidPickerDismissed(event)) return;
      if (event.type === "set" && d) setField("time", snapTimeHmFromDate(d));
      return;
    }
    setTimePickerOpen(false);
    setPickerDraftTime(null);
    if (event.type === "dismissed") return;
    if (d) setField("time", snapTimeHmFromDate(d));
  };

  const kindLabel = intakeKindLabel(form.kind);
  const portionLabel = intakeSizeLabel(form.size);

  return (
    <>
      <FormSheet
        visible={visible}
        title={editingId ? "Edit entry" : "Log entry"}
        saveLabel="Save entry"
        saving={saving}
        onClose={onClose}
        onSave={handleSavePress}
        dock={
          <>
            {datePickerOpen && pickerDraftDate ? (
              <DateTimePicker value={pickerDraftDate} mode="date" display="default" maximumDate={new Date()} onChange={handleDatePickerChange} />
            ) : null}
            {timePickerOpen && pickerDraftTime ? (
              <DateTimePicker
                value={pickerDraftTime}
                mode="time"
                display="default"
                minuteInterval={TIME_PICKER_MINUTE_INTERVAL as 1 | 5 | 10 | 15 | 30}
                onChange={handleTimePickerChange}
              />
            ) : null}
          </>
        }
      >
        <View>
          <SheetFieldLabel>Type *</SheetFieldLabel>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={kindLabel ? `Type, ${kindLabel}` : "Choose type"}
            onPress={() => {
              setDatePickerOpen(false);
              setTimePickerOpen(false);
              setPortionPickerOpen(false);
              setPickerDraftDate(null);
              setPickerDraftTime(null);
              setKindPickerOpen(true);
            }}
            style={[formSheetStyles.whenPill, fieldStyle]}
          >
            <Text style={[formSheetStyles.whenPillText, { color: kindLabel ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]} numberOfLines={1}>
              {kindLabel || "Select"}
            </Text>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.down} size={FLARE_FONT_SIZE.sectionTitle} color={c.textSecondary} />
          </Pressable>
        </View>

        <View style={formSheetStyles.whenRow}>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>Date *</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Date"
              onPress={() => {
                setKindPickerOpen(false);
                setPortionPickerOpen(false);
                setTimePickerOpen(false);
                setPickerDraftTime(null);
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
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>Time *</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Time"
              onPress={() => {
                setKindPickerOpen(false);
                setPortionPickerOpen(false);
                setDatePickerOpen(false);
                setPickerDraftDate(null);
                setPickerDraftTime(formDateTimeToDate(form.date, form.time));
                setTimePickerOpen(true);
              }}
              style={[formSheetStyles.whenPill, fieldStyle]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.time} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
              <Text style={[formSheetStyles.whenPillText, { color: form.time ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {form.time ? formatTime12hFromHm(form.time) || form.time : "Select time"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View>
          <SheetFieldLabel>Item *</SheetFieldLabel>
          <FlareTextInput
            value={form.body}
            onChangeText={(body) => setField("body", body)}
            placeholder={form.kind === "drink" ? "e.g. Water" : "e.g. Sandwich"}
            placeholderTextColor={c.sheetPlaceholder}
            autoCapitalize="sentences"
            style={fieldStyle}
          />
        </View>

        <View style={formSheetStyles.whenRow}>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>Portion</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={portionLabel ? `Portion, ${portionLabel}` : "Choose portion"}
              onPress={() => {
                setKindPickerOpen(false);
                setDatePickerOpen(false);
                setTimePickerOpen(false);
                setPickerDraftDate(null);
                setPickerDraftTime(null);
                setPortionPickerOpen(true);
              }}
              style={[formSheetStyles.whenPill, fieldStyle]}
            >
              <Text
                style={[
                  formSheetStyles.whenPillText,
                  { color: portionLabel ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular },
                ]}
                numberOfLines={1}
              >
                {portionLabel || "Select"}
              </Text>
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.down} size={FLARE_FONT_SIZE.sectionTitle} color={c.textSecondary} />
            </Pressable>
          </View>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>Qty</SheetFieldLabel>
            <FlareTextInput
              value={form.quantity}
              onChangeText={(quantity) => setField("quantity", normalizeIntakeQuantityInput(quantity))}
              placeholder="0–99"
              placeholderTextColor={c.sheetPlaceholder}
              keyboardType="number-pad"
              maxLength={2}
              style={fieldStyle}
            />
          </View>
        </View>

        {form.kind === "drink" ? (
          <View>
            <SheetFieldLabel>Amount (ml) *</SheetFieldLabel>
            <FlareTextInput
              value={form.amountMl}
              onChangeText={(amountMl) => setField("amountMl", normalizeIntakeMlInput(amountMl))}
              placeholder="e.g. 300"
              placeholderTextColor={c.sheetPlaceholder}
              keyboardType="decimal-pad"
              style={fieldStyle}
            />
          </View>
        ) : null}

        <View>
          <SheetFieldLabel>Notes</SheetFieldLabel>
          <FlareTextInput
            multiline
            value={form.notes}
            onChangeText={(notes) => setField("notes", notes)}
            placeholder="Optional"
            placeholderTextColor={c.sheetPlaceholder}
            style={[fieldStyle, formSheetStyles.notesInput]}
          />
        </View>

        {fieldError ? <Text style={errTextStyle}>{fieldError}</Text> : null}
        {saveError ? <Text style={errTextStyle}>{saveError}</Text> : null}
      </FormSheet>
      <OptionPickerModal
        visible={kindPickerOpen}
        options={INTAKE_KIND_OPTIONS.map((o) => o.label)}
        onSelect={(label) => {
          const match = INTAKE_KIND_OPTIONS.find((o) => o.label === label);
          if (match) {
            setForm((prev) => ({
              ...prev,
              kind: match.value,
              amountMl: match.value === "food" ? "" : prev.amountMl,
            }));
          }
          setKindPickerOpen(false);
        }}
        onCancel={() => setKindPickerOpen(false)}
      />
      <OptionPickerModal
        visible={portionPickerOpen}
        options={INTAKE_SIZE_OPTIONS.map((o) => o.label)}
        onSelect={(label) => {
          const match = INTAKE_SIZE_OPTIONS.find((o) => o.label === label);
          if (match) setField("size", match.value);
          setPortionPickerOpen(false);
        }}
        onCancel={() => setPortionPickerOpen(false)}
      />
    </>
  );
}

export function IntakeScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const tabBarClearance = bottomTabBarHeight(insets.bottom);
  const { scrollBottomPad } = useTrackerThumbFabLayout(tabBarClearance);

  const {
    rows: historyRows,
    totalCount: historyTotalCount,
    loading: historyLoading,
    loadingMore: historyLoadingMore,
    hasMore: historyHasMore,
    loadMore: loadMoreHistory,
    refresh: refreshHistoryLoad,
    syncExpandedFromCache,
  } = usePaginatedLogList<IntakeRow>({
    userId: user.id,
    table: TABLES.TRACK_INTAKE,
    select: "*",
    orderColumn: "occurred_at",
    ascending: false,
    initialVisible: LOG_HISTORY_LOAD_MORE_BATCH,
    cache: {
      get: getIntakeListCache,
      set: setIntakeListCache,
    },
  });

  const [form, setForm] = useState<IntakeFormState>(() => quickIntakeFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("food");

  const activeKind: IntakeKind = activeTab as IntakeKind;
  const onFoodTab = activeTab === "food";
  const foodRows = useMemo(() => historyRows.filter((row) => normalizeIntakeKind(row.kind) === "food"), [historyRows]);
  const drinkRows = useMemo(() => historyRows.filter((row) => normalizeIntakeKind(row.kind) === "drink"), [historyRows]);
  const activeRows = onFoodTab ? foodRows : drinkRows;

  const intakeItemIds = useMemo(() => activeRows.map((row) => String(row.id)), [activeRows]);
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
    routeName: "Intake",
    itemIds: intakeItemIds,
    navigation,
    headerTitle: "",
    renderIdleHeaderRight: undefined,
  });

  const handleBulkDeleteConfirm = useCallback(() => {
    void runBulkDelete(async (ids) => {
      try {
        await deleteIntakesForUser(user.id, ids);
        invalidateDashboardSnapshot(user.id);
        invalidateIntakeListCache(user.id);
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
      void refreshHistoryLoadRef.current();
    }, []),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
    setEditingId(null);
    setForm(quickIntakeFormState(activeKind));
  }, [activeKind]);

  const openNewLog = useCallback(() => {
    setForm(quickIntakeFormState(activeKind));
    setEditingId(null);
    setSaveError("");
    setSheetOpen(true);
  }, [activeKind]);

  const handleSave = async (values: IntakeFormState) => {
    setSaveError("");
    setSaving(true);
    try {
      const payload = intakePayloadFromForm(values);
      if (editingId) {
        const { error } = await supabase.from(TABLES.TRACK_INTAKE).update(payload).eq("id", editingId).eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(TABLES.TRACK_INTAKE).insert([{ ...payload, user_id: user.id }]);
        if (error) throw error;
      }
      const savedKind = normalizeIntakeKind(payload.kind);
      setActiveTab(savedKind);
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
  const tabEmpty = !historyLoading && activeRows.length === 0 && historyTotalCount >= 0;

  const tabs = INTAKE_KIND_OPTIONS.map((opt) => ({ label: opt.label, value: opt.value }));
  const showFab = !selectionMode;

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: showFab ? scrollBottomPad : Math.max(insets.bottom, 16) + 24 }]}
        >
          <ScreenHeader title="Food & Drink" />
          <SegmentedTabs tabs={tabs} activeValue={activeTab} onChange={setActiveTab} activePrimary />

          {showListLoading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={c.primary} />
            </View>
          ) : tabEmpty ? (
            <Card>
              <View style={styles.emptyWrap}>
                <FlareLucideIcon icon={intakeKindIcon(activeKind)} size={40} color={c.textSecondary} />
                <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                  No entries yet.
                </Text>
              </View>
            </Card>
          ) : (
            <>
              <Card
                noPadding
                style={{
                  paddingTop: SPACING.sm,
                  paddingBottom: SPACING.sm,
                  paddingHorizontal: SPACING.xxs,
                  gap: 0,
                  marginBottom: 0,
                }}
              >
                {activeRows.map((row, index) => {
                  const timestamp = new Date(row.occurred_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  });
                  return (
                    <View key={row.id}>
                    <TrayRow
                      icon={intakeKindIcon(row.kind)}
                      iconDisc
                      label={row.body}
                      value={timestamp}
                      showChevron
                      style={{
                        paddingLeft: TRACK_TILES.discInset,
                        paddingVertical: 0,
                        height: TRACK_TILES.height,
                        marginVertical: 0,
                        backgroundColor: "transparent",
                      }}
                      selectionMode={selectionMode}
                      selected={selectedIds.has(String(row.id))}
                      onPress={() => {
                        if (selectionMode) toggleSelect(String(row.id));
                        else
                          navigation.navigate("IntakeLogDetail", {
                            id: String(row.id),
                            kind: row.kind,
                          });
                      }}
                      onLongPress={selectionMode ? undefined : () => enterSelectionWith(String(row.id))}
                    />
                    {index < activeRows.length - 1 ? <Brown_separator /> : null}
                    </View>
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

        {showFab ? (
          <TrackerThumbFab
            accessibilityLabel={`Log ${intakeKindLabel(activeKind).toLowerCase()}`}
            onPress={openNewLog}
            tabBarClearance={tabBarClearance}
          />
        ) : null}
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
        <IntakeLogSheet visible={sheetOpen} editingId={editingId} initialValues={form} saving={saving} saveError={saveError} onClose={closeSheet} onSave={handleSave} />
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
  kindPickerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  kindPickerText: { flex: 1, fontSize: FLARE_FONT_SIZE.body, fontFamily: FLARE_FONT_FAMILY.regular },
  whenRow: { flexDirection: "row", gap: 10 },
  whenCol: { flex: 1 },
  whenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: FLARE_INPUT_BORDER_RADIUS,
    borderWidth: 1,
  },
  whenPillText: { flex: 1, fontSize: FLARE_FONT_SIZE.body, fontFamily: FLARE_FONT_FAMILY.regular },
  notesInput: { marginTop: 0 },
  fieldError: { marginTop: 8, marginBottom: 4 },
  sheetActions: { marginTop: STACKED_DETAIL_ROW_EDGE, gap: 8 },
});
