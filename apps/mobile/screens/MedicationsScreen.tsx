import { FLARE_CHROME_LUCIDE, FlareLucideIcon, FLARE_FEATURE_LUCIDE } from "../lib/flareLucideIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "../components/FormSheet";
import { flareFieldErrorStyle, FlareTextInput } from "../components/FlareInput";
import { Card } from "../components/MidnightLagoonCard";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { TrayRow } from "../components/MidnightLagoonTray";
import { OptionPickerModal } from "../components/OptionPickerModal";
import { ConfirmModal } from "../components/ConfirmModal";
import { TrackerThumbFab } from "../components/TrackerThumbFab";
import { DoseTick, DoseUndoLink, TookOnePill } from "../components/MedicationDoseControls";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { useDeferredListLoading } from "../lib/useDeferredListLoading";
import { useLogListSelection } from "../lib/useLogListSelection";
import { rescheduleLocalRemindersIfGranted } from "../lib/medicationNotifications";
import { WriggleReminderBell } from "../components/WriggleReminderBell";
import {
  asNeededMedications,
  dosesPerDayForForm,
  emptyMedicationFormState,
  formatMedicationAmount,
  formatMedicationReminderTime,
  formatTakenAt,
  formatTakenClock,
  medicationClockLabel,
  medicationDayProgress,
  MEDICATION_AMOUNT_MAX_LENGTH,
  MEDICATION_AS_NEEDED_LABEL,
  MEDICATION_FREQUENCY_PRESETS,
  medicationPayloadFromForm,
  medicationUpdatePayloadFromForm,
  deleteMedicationsForUser,
  invalidateMedicationsListCache,
  resizeDoseReminders,
  resizeDoseTimes,
  medicationDoseReminders,
  type MedicationDayProgress,
  type MedicationFormState,
  type MedicationRow,
  type ScheduledDose,
} from "../lib/medicationShared";
import { useMedicationsList } from "../lib/useMedicationsList";
import { useReduceMotion } from "../lib/useReduceMotion";
import { useTodayDoses } from "../lib/useTodayDoses";
import { snapTimeHmFromDate } from "../lib/bowelMovementShared";
import {
  APPOINTMENT_SHEET,
  FLARE_FONT_SIZE,
  MED_DOSE,
  TIME_PICKER_MINUTE_INTERVAL,
  TRACK_TILES,
  bottomTabBarHeight,
  bottomTabBarScrollInset,
  trackerThumbFabBottom,
  trackerThumbFabScrollPadding,
} from "../lib/layoutConstants";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { todayMaterial3 } from "../lib/todayMaterial3";

type SessionUser = { id: string };

const CUSTOM_FREQUENCY_OPTION = "Custom frequency…";
const FREQUENCY_PICKER_OPTIONS = [
  ...MEDICATION_FREQUENCY_PRESETS,
  MEDICATION_AS_NEEDED_LABEL,
  CUSTOM_FREQUENCY_OPTION,
] as const;

function parseTimeHm(s: string): Date {
  if (/^\d{2}:\d{2}$/.test(s)) {
    const d = new Date(`2000-01-01T${s}:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  return d;
}

function isAndroidPickerDismissed(event: { type?: string }): boolean {
  return Platform.OS === "android" && event.type === "dismissed";
}

function frequencyPickerLabel(form: MedicationFormState): string {
  if (form.frequencyMode === "asNeeded") return MEDICATION_AS_NEEDED_LABEL;
  if (form.frequencyMode === "custom") return CUSTOM_FREQUENCY_OPTION;
  return form.frequency;
}

function ReminderSwitch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={styles.switchHit}
    >
      <View style={[styles.switch, { backgroundColor: on ? c.primary : c.inputBorder }]}>
        <View
          style={[
            styles.switchThumb,
            { backgroundColor: c.white, transform: [{ translateX: on ? MED_DOSE.switchWidth - MED_DOSE.switchHeight : 0 }] },
          ]}
        />
      </View>
    </Pressable>
  );
}

export function MedicationSheet({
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
  initialValues: MedicationFormState;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: MedicationFormState) => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [form, setForm] = useState<MedicationFormState>(initialValues);
  const [nameError, setNameError] = useState("");
  const [frequencyPickerOpen, setFrequencyPickerOpen] = useState(false);
  const [timePickerIndex, setTimePickerIndex] = useState<number | null>(null);

  useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setNameError("");
    }
  }, [visible, initialValues]);

  const setField = <K extends keyof MedicationFormState>(key: K, value: MedicationFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setDoseTime = (index: number, time: string) => {
    setForm((prev) => {
      const doseTimes = [...prev.doseTimes];
      doseTimes[index] = time;
      return { ...prev, doseTimes };
    });
  };

  const setDoseReminder = (index: number, on: boolean) => {
    setForm((prev) => {
      const doseReminders = resizeDoseReminders(prev.doseReminders, Math.max(prev.doseTimes.length, index + 1));
      doseReminders[index] = on;
      return { ...prev, doseReminders };
    });
  };

  const handleSavePress = () => {
    const nameMissing = !form.name.trim();
    setNameError(nameMissing ? "Medication name is required." : "");
    if (nameMissing) return;
    onSave(form);
  };

  const handleTimePickerChange = (event: { type?: string }, d?: Date) => {
    const index = timePickerIndex;
    setTimePickerIndex(null);
    if (index == null || isAndroidPickerDismissed(event) || event.type === "dismissed") return;
    if (d) setDoseTime(index, snapTimeHmFromDate(d));
  };

  const doseCount = dosesPerDayForForm(form);
  const pickerTime = timePickerIndex != null ? parseTimeHm(form.doseTimes[timePickerIndex] ?? "") : null;

  return (
    <>
      <FormSheet
        visible={visible}
        title={editingId ? "Edit medication" : "Add medication"}
        saveLabel="Save medication"
        saving={saving}
        onClose={onClose}
        onSave={handleSavePress}
      >
        <View>
          <SheetFieldLabel>Medication *</SheetFieldLabel>
          <FlareTextInput
            value={form.name}
            onChangeText={(name) => {
              setNameError("");
              setField("name", name);
            }}
            placeholder="e.g. Mesalazine"
            placeholderTextColor={c.sheetPlaceholder}
            autoCapitalize="words"
            style={fieldStyle}
          />
          {nameError ? <Text style={errTextStyle}>{nameError}</Text> : null}
        </View>

        <View>
          <SheetFieldLabel>Amount</SheetFieldLabel>
          <FlareTextInput
            value={form.dosage}
            onChangeText={(dosage) => setField("dosage", dosage)}
            placeholder="e.g. 20 mg or 2 tablets"
            placeholderTextColor={c.sheetPlaceholder}
            maxLength={MEDICATION_AMOUNT_MAX_LENGTH}
            style={fieldStyle}
          />
        </View>

        <View>
          <SheetFieldLabel>How often</SheetFieldLabel>
          <Pressable
            accessibilityRole="button"
            onPress={() => setFrequencyPickerOpen(true)}
            style={[formSheetStyles.whenPill, fieldStyle]}
          >
            <Text style={[formSheetStyles.whenPillText, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              {frequencyPickerLabel(form)}
            </Text>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.down} size={FLARE_FONT_SIZE.sectionTitle} color={c.textSecondary} />
          </Pressable>
          {form.frequencyMode === "custom" ? (
            <FlareTextInput
              value={form.frequency}
              onChangeText={(frequency) => setField("frequency", frequency)}
              placeholder="e.g. Every other day"
              placeholderTextColor={c.sheetPlaceholder}
              autoCapitalize="sentences"
              style={fieldStyle}
            />
          ) : null}
        </View>

        {doseCount > 0 ? (
          <View>
            <View style={styles.editTimesHeader}>
              <Text style={[formSheetStyles.fieldLabel, styles.editTimesLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>
                {doseCount === 1 ? "Time" : "Times"}
              </Text>
              {form.doseTimes.slice(0, doseCount).some((time) => /^\d{2}:\d{2}$/.test(time)) ? (
                <Text style={[formSheetStyles.fieldLabel, styles.editTimesLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>
                  Reminders
                </Text>
              ) : null}
            </View>
            <View style={styles.doseTimes}>
              {Array.from({ length: doseCount }, (_, index) => {
                const time = form.doseTimes[index] ?? "";
                const doseName = doseCount > 1 ? `Dose ${index + 1}` : "";
                const hasTime = /^\d{2}:\d{2}$/.test(time);
                const doseLabel = [doseName, hasTime ? formatMedicationReminderTime(time) : "Add a time (optional)"].filter(Boolean).join(" · ");
                return (
                  <View key={index} style={styles.editDoseRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${doseName || "Dose"} time, ${hasTime ? formatMedicationReminderTime(time) : "not set"}`}
                      onPress={() => setTimePickerIndex(index)}
                      style={[formSheetStyles.whenPill, fieldStyle, styles.editDosePill]}
                    >
                      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.time} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
                      <Text
                        style={[
                          formSheetStyles.whenPillText,
                          styles.editDoseText,
                          { color: hasTime ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular },
                        ]}
                      >
                        {doseLabel}
                      </Text>
                      {hasTime ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Clear ${doseName || "the"} time`}
                          onPress={() => setDoseTime(index, "")}
                          hitSlop={15}
                          style={styles.editDoseClear}
                        >
                          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.close} size={FLARE_FONT_SIZE.sectionTitle} color={c.textSecondary} />
                        </Pressable>
                      ) : null}
                    </Pressable>
                    {hasTime ? (
                      <View style={styles.editReminder}>
                        <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.bell} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
                        <ReminderSwitch
                          on={form.doseReminders[index] !== false}
                          label={`Reminder for ${doseName || "this dose"} at ${formatMedicationReminderTime(time)}`}
                          onToggle={() => setDoseReminder(index, form.doseReminders[index] === false)}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {saveError ? (
          <Text style={[styles.saveError, { color: c.danger, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{saveError}</Text>
        ) : null}
      </FormSheet>

      {pickerTime ? (
        Platform.OS === "ios" ? (
          <Modal visible transparent animationType="slide" onRequestClose={() => setTimePickerIndex(null)}>
            <Pressable style={styles.timePickerBackdrop} onPress={() => setTimePickerIndex(null)}>
              <View style={[styles.timePickerModal, { backgroundColor: c.card }]}>
                <DateTimePicker
                  value={pickerTime}
                  mode="time"
                  display="spinner"
                  minuteInterval={TIME_PICKER_MINUTE_INTERVAL}
                  onChange={handleTimePickerChange}
                  themeVariant={c.isDark ? "dark" : "light"}
                />
              </View>
            </Pressable>
          </Modal>
        ) : (
          <DateTimePicker
            value={pickerTime}
            mode="time"
            minuteInterval={TIME_PICKER_MINUTE_INTERVAL}
            onChange={handleTimePickerChange}
          />
        )
      ) : null}

      <OptionPickerModal
        visible={frequencyPickerOpen}
        options={FREQUENCY_PICKER_OPTIONS}
        onSelect={(opt) => {
          setForm((prev) => {
            if (opt === CUSTOM_FREQUENCY_OPTION) {
              return {
                ...prev,
                frequencyMode: "custom",
                frequency: prev.frequencyMode === "custom" ? prev.frequency : "",
                doseTimes: resizeDoseTimes(prev.doseTimes, 1),
                doseReminders: resizeDoseReminders(prev.doseReminders, 1),
              };
            }
            if (opt === MEDICATION_AS_NEEDED_LABEL) {
              return { ...prev, frequencyMode: "asNeeded", frequency: MEDICATION_AS_NEEDED_LABEL };
            }
            const next = { ...prev, frequencyMode: "preset" as const, frequency: opt };
            const count = dosesPerDayForForm(next);
            return {
              ...next,
              doseTimes: resizeDoseTimes(prev.doseTimes, count),
              doseReminders: resizeDoseReminders(prev.doseReminders, count),
            };
          });
          setFrequencyPickerOpen(false);
        }}
        onCancel={() => setFrequencyPickerOpen(false)}
      />
    </>
  );
}

function toTakeSublabel(item: MedicationDayProgress): string {
  const nextClock = item.next ? medicationClockLabel(item.next.time) : null;
  if (item.doses.length === 1) return nextClock ?? "";
  return [`${item.takenCount} of ${item.doses.length} taken`, nextClock ? `next ${nextClock}` : ""]
    .filter(Boolean)
    .join(" · ");
}

function doneSublabel(item: MedicationDayProgress, lastTakenAt: string): string {
  if (item.doses.length === 1) return formatTakenAt(lastTakenAt);
  const clock = formatTakenClock(lastTakenAt);
  return [`All ${item.doses.length} taken`, clock ? `last ${clock}` : ""].filter(Boolean).join(" · ");
}

function asNeededSublabel(takenTimes: string[]): string | undefined {
  if (takenTimes.length === 0) return undefined;
  const last = formatTakenAt(takenTimes[takenTimes.length - 1]);
  return [last, takenTimes.length > 1 ? `${takenTimes.length} today` : ""].filter(Boolean).join(" · ");
}

export function MedicationsScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  // Same name colour as the Track tiles and the Care rows.
  const medNameColor = todayMaterial3(c.isDark).onSurface;
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const tabBarClearance = bottomTabBarHeight(insets.bottom);
  const reduceMotion = useReduceMotion();

  const { meds: medications, loading: dataLoading, load } = useMedicationsList(user.id);
  const today = useTodayDoses(user.id, medications, !dataLoading);
  const listLoading = useDeferredListLoading(dataLoading || !today.ready);

  const [sheetVisible, setSheetVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sheetInitial, setSheetInitial] = useState<MedicationFormState>(emptyMedicationFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const medIds = useMemo(() => medications.map((m) => String(m.id)), [medications]);
  const selection = useLogListSelection({
    routeName: "Meds",
    itemIds: medIds,
    navigation,
    headerTitle: "My Meds",
  });

  const takenAtFor = useCallback(
    (key: string) => today.doses?.taken[key] ?? (today.isTaken(key) ? new Date().toISOString() : undefined),
    [today.doses, today.isTaken],
  );
  const progress = useMemo(
    () => medicationDayProgress(medications, today.isTaken, takenAtFor),
    [medications, takenAtFor, today.isTaken],
  );
  const toTake = useMemo(() => progress.filter((item) => item.next), [progress]);
  const done = useMemo(() => progress.filter((item) => !item.next), [progress]);
  const whenNeeded = useMemo(() => asNeededMedications(medications), [medications]);

  const animateMove = useCallback(() => {
    if (reduceMotion) return;
    LayoutAnimation.configureNext(LayoutAnimation.create(MED_DOSE.moveMs, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity));
  }, [reduceMotion]);

  const setDose = useCallback(
    (dose: ScheduledDose, taken: boolean) => {
      animateMove();
      today.setDoseTaken(dose.med, dose.index, dose.key, taken).catch(() => {
        animateMove();
        showFlareAlert("Could not update", "Please try again.");
      });
    },
    [animateMove, today],
  );

  const tookOne = useCallback(
    (med: MedicationRow) => {
      today.tookOne(med).catch(() => showFlareAlert("Could not save", "Please try again."));
    },
    [today],
  );

  const undoOne = useCallback(
    (med: MedicationRow) => {
      today.undoOne(med).catch(() => showFlareAlert("Could not update", "Please try again."));
    },
    [today],
  );

  const openAddSheet = useCallback(() => {
    setEditingId(null);
    setSheetInitial(emptyMedicationFormState());
    setSaveError("");
    setSheetVisible(true);
  }, []);

  const handleSheetSave = useCallback(
    async (values: MedicationFormState) => {
      setSaving(true);
      setSaveError("");
      try {
        if (editingId) {
          const payload = medicationUpdatePayloadFromForm(values);
          const { error: updateError } = await supabase
            .from(TABLES.MEDICATIONS)
            .update(payload)
            .eq("id", editingId)
            .eq("user_id", user.id);
          if (updateError) throw updateError;
        } else {
          const payload = medicationPayloadFromForm(values, user.id);
          const { error: insertError } = await supabase.from(TABLES.MEDICATIONS).insert(payload);
          if (insertError) throw insertError;
        }
        invalidateMedicationsListCache(user.id);
        invalidateDashboardSnapshot(user.id);
        await rescheduleLocalRemindersIfGranted(user.id);
        void load();
        setSheetVisible(false);
      } catch (err: any) {
        setSaveError(err?.message ?? "Save failed.");
      } finally {
        setSaving(false);
      }
    },
    [editingId, load, user.id],
  );

  const handleDeleteSelected = useCallback(() => {
    void selection.runBulkDelete(async (ids) => {
      await deleteMedicationsForUser(user.id, ids.map((id) => Number.parseInt(id, 10)));
      invalidateDashboardSnapshot(user.id);
      await load();
    });
  }, [selection, user.id, load]);

  const rowPress = useCallback(
    (med: MedicationRow) => {
      const id = String(med.id);
      if (selection.selectionMode) selection.toggleSelect(id);
      else navigation.navigate("MedicationDetail", { medicationId: med.id });
    },
    [navigation, selection],
  );

  const rowLongPress = useCallback(
    (med: MedicationRow) => (selection.selectionMode ? undefined : () => selection.enterSelectionWith(String(med.id))),
    [selection],
  );

  const groupCard = {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
    gap: 0,
    marginBottom: 0,
  };
  const firstCardPad = {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  };
  const medRow = {
    paddingLeft: TRACK_TILES.discInset,
    paddingRight: SPACING.xs,
    paddingVertical: 0,
    height: TRACK_TILES.height,
    marginVertical: 0,
    backgroundColor: "transparent",
  };

  const fabClearance = trackerThumbFabScrollPadding(trackerThumbFabBottom(insets.bottom, { tabBarClearance }));
  const scrollBottom = Math.max(bottomTabBarScrollInset(insets.bottom), fabClearance);

  const sections: { key: string; title: string; body: React.ReactNode }[] = [];
  if (toTake.length > 0) {
    sections.push({
      key: "toTake",
      title: "Still to take",
      body: toTake.map((item) => {
        const { med, next } = item;
        const id = String(med.id);
        const hasTime = Boolean(next?.time) && Boolean(med.reminders_enabled) && next != null && medicationDoseReminders(med)[next.index];
        return (
          <TrayRow
            key={`take-${med.id}`}
            icon={FLARE_FEATURE_LUCIDE.meds}
            iconDisc
            label={med.name}
            labelColor={medNameColor}
            sublabel={toTakeSublabel(item) || undefined}
            sublabelLeading={hasTime ? <WriggleReminderBell color={c.textSecondary} /> : undefined}
            trailing={
              <DoseTick
                taken={false}
                label={`Mark ${med.name} as taken`}
                onPress={() => next && setDose(next, true)}
              />
            }
            selectionMode={selection.selectionMode}
            selected={selection.selectedIds.has(id)}
            onPress={() => rowPress(med)}
            onLongPress={rowLongPress(med)}
            style={medRow}
          />
        );
      }),
    });
  }
  if (whenNeeded.length > 0) {
    sections.push({
      key: "whenNeeded",
      title: "When I need it",
      body: whenNeeded.map((med) => {
        const id = String(med.id);
        const takenTimes = (today.doses?.asNeeded[id] ?? []).map((d) => d.takenAt);
        const busy = today.busyMedIds.has(id);
        return (
          <TrayRow
            key={`needed-${med.id}`}
            icon={FLARE_FEATURE_LUCIDE.meds}
            iconDisc
            label={med.name}
            labelColor={medNameColor}
            sublabel={asNeededSublabel(takenTimes)}
            trailing={
              <View style={styles.neededActions}>
                {takenTimes.length > 0 ? <DoseUndoLink disabled={busy} onPress={() => undoOne(med)} /> : null}
                <TookOnePill disabled={busy} onPress={() => tookOne(med)} />
              </View>
            }
            selectionMode={selection.selectionMode}
            selected={selection.selectedIds.has(id)}
            onPress={() => rowPress(med)}
            onLongPress={rowLongPress(med)}
            style={medRow}
          />
        );
      }),
    });
  }
  if (done.length > 0) {
    sections.push({
      key: "done",
      title: "Done",
      body: done.map((item) => {
        const { med, last } = item;
        const id = String(med.id);
        const lastTakenAt = last ? takenAtFor(last.key) ?? "" : "";
        return (
          <TrayRow
            key={`done-${med.id}`}
            icon={FLARE_FEATURE_LUCIDE.meds}
            iconDisc
            label={med.name}
            labelColor={medNameColor}
            sublabel={doneSublabel(item, lastTakenAt)}
            trailing={
              <DoseTick
                taken
                label={`${med.name} taken. Tap to untick`}
                onPress={() => last && setDose(last, false)}
              />
            }
            selectionMode={selection.selectionMode}
            selected={selection.selectedIds.has(id)}
            onPress={() => rowPress(med)}
            onLongPress={rowLongPress(med)}
            style={medRow}
          />
        );
      }),
    });
  }
  const ready = !dataLoading && today.ready;

  return (
    <View style={[styles.screen, { backgroundColor: c.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
      >
        {!ready ? (
          listLoading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={c.primary} />
            </View>
          ) : null
        ) : medications.length === 0 ? (
          <Card>
            <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              No medications added yet.
            </Text>
          </Card>
        ) : (
          sections.map((section, i) => (
            <React.Fragment key={section.key}>
              <SectionLabel style={{ marginTop: i === 0 ? 0 : TRACK_TILES.sectionGap }}>{section.title}</SectionLabel>
              <Card noPadding style={i === 0 ? { ...groupCard, ...firstCardPad } : groupCard}>
                {section.body}
              </Card>
            </React.Fragment>
          ))
        )}
      </ScrollView>

      {!selection.selectionMode ? (
        <TrackerThumbFab
          accessibilityLabel="Add medication"
          onPress={openAddSheet}
          tabBarClearance={tabBarClearance}
        />
      ) : null}

      <MedicationSheet
        visible={sheetVisible}
        editingId={editingId}
        initialValues={sheetInitial}
        saving={saving}
        saveError={saveError}
        onClose={() => setSheetVisible(false)}
        onSave={handleSheetSave}
      />

      <ConfirmModal
        visible={selection.bulkDeleteOpen}
        title="Delete medications"
        message={`Delete ${selection.selectedIds.size} medication${selection.selectedIds.size === 1 ? "" : "s"}?`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        confirmDanger
        onConfirm={handleDeleteSelected}
        onCancel={() => selection.setBulkDeleteOpen(false)}
      />
    </View>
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
    paddingVertical: SPACING.xl,
    alignItems: "center",
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
  },
  neededActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingRight: SPACING.sm,
  },
  doseTimes: {
    gap: SPACING.sm,
  },
  doseTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  doseTimePill: {
    flex: 1,
  },
  editTimesHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: APPOINTMENT_SHEET.labelGap,
  },
  editTimesLabel: {
    marginBottom: 0,
    textTransform: "uppercase",
  },
  editDoseRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  editDosePill: {
    width: 228,
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: "flex-start",
    justifyContent: "space-between",
  },
  editDoseText: {
    flex: 1,
  },
  editDoseClear: {
    width: FLARE_FONT_SIZE.sectionTitle,
    height: FLARE_FONT_SIZE.sectionTitle,
    alignItems: "center",
    justifyContent: "center",
  },
  editReminder: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  doseTimeClear: {
    width: MED_DOSE.tickHit,
    height: MED_DOSE.tickHit,
    alignItems: "center",
    justifyContent: "center",
  },
  switchHit: {
    minHeight: MED_DOSE.tickHit,
    justifyContent: "center",
  },
  switch: {
    width: MED_DOSE.switchWidth,
    height: MED_DOSE.switchHeight,
    borderRadius: MED_DOSE.switchHeight / 2,
    padding: (MED_DOSE.switchHeight - MED_DOSE.switchThumb) / 2,
    justifyContent: "center",
  },
  switchThumb: {
    width: MED_DOSE.switchThumb,
    height: MED_DOSE.switchThumb,
    borderRadius: MED_DOSE.switchThumb / 2,
  },
  saveError: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginTop: SPACING.md,
    textAlign: "center",
  },
  timePickerBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  timePickerModal: {
    borderTopLeftRadius: SPACING.lg,
    borderTopRightRadius: SPACING.lg,
    padding: SPACING.lg,
  },
});
