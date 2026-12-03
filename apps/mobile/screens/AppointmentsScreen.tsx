import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "../components/FormSheet";
import { flareFieldErrorStyle, FlareTextInput } from "../components/FlareInput";
import { SegmentedTabs } from "../components/MidnightLagoonSegmentedTabs";
import { ScreenHeader } from "../components/MidnightLagoonScreenHeader";
import { InfoHintButton } from "../components/InfoHintButton";
import { OptionPickerModal } from "../components/OptionPickerModal";
import { TrackerThumbFab, useTrackerThumbFabLayout } from "../components/TrackerThumbFab";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { useAppointmentsList } from "../lib/useAppointmentsList";
import { formatUkDate } from "../lib/formatUkDate";
import { rescheduleAppointmentNotificationsForUser } from "../lib/medicationNotifications";
import { invalidateAllAppointmentCaches } from "../lib/appointmentCaches";
import {
  APPOINTMENT_REMINDER_PICKER_LABELS,
  appointmentPayloadFromForm,
  quickAppointmentFormState,
  reminderLabelFromMinutes,
  reminderMinutesFromPickerLabel,
  validateAppointmentForm,
  type AppointmentFormState,
} from "../lib/appointmentShared";
import { FLARE_FONT_SIZE, TIME_PICKER_MINUTE_INTERVAL, bottomTabBarHeight } from "../lib/layoutConstants";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { AppointmentBriefContent } from "./AppointmentBriefContent";
import { AppointmentsListPane } from "./AppointmentsListPane";
import { AppointmentQuestionsPane } from "./AppointmentQuestionsPane";

type SessionUser = { id: string };

const APPOINTMENTS_HUB_TABS = [
  { label: "Appointments", value: "appointments" },
  { label: "Questions", value: "questions" },
  { label: "Summary", value: "summary" },
] as const;

const APPOINTMENTS_HUB_HINT = "Add your appointments and choose when you want to be reminded.";
const APPOINTMENT_SUMMARY_HINT = "Generate a health summary from your records for your next appointment. Choose a suggested period or select your own dates.";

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

function parseTimeHm(s: string): Date {
  if (/^\d{2}:\d{2}$/.test(s)) {
    const d = new Date(`2000-01-01T${s}:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

function isAndroidPickerDismissed(event: { type?: string }): boolean {
  return Platform.OS === "android" && event.type === "dismissed";
}

function snapTimeHmFromDate(d: Date): string {
  let totalMins = d.getHours() * 60 + d.getMinutes();
  totalMins = Math.round(totalMins / TIME_PICKER_MINUTE_INTERVAL) * TIME_PICKER_MINUTE_INTERVAL;
  if (totalMins >= 24 * 60) totalMins = 24 * 60 - TIME_PICKER_MINUTE_INTERVAL;
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

async function maybeRescheduleAppointmentReminders(userId: string) {
  try {
    await rescheduleAppointmentNotificationsForUser(userId);
  } catch {}
}

export function AppointmentSheet({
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
  initialValues: AppointmentFormState;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: AppointmentFormState) => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const [form, setForm] = useState<AppointmentFormState>(initialValues);
  const [fieldError, setFieldError] = useState("");
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [pickerDraftDate, setPickerDraftDate] = useState<Date | null>(null);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [pickerDraftTime, setPickerDraftTime] = useState<Date | null>(null);
  const [reminderPickerOpen, setReminderPickerOpen] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setFieldError("");
    }
  }, [visible, initialValues]);

  const setField = <K extends keyof AppointmentFormState>(key: K, value: AppointmentFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePress = () => {
    const validationError = validateAppointmentForm(form);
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

  const reminderLabel = reminderLabelFromMinutes(form.reminderMinutesBefore);

  const fieldStyle = formFieldStyle(c);

  return (
    <>
      <FormSheet
        visible={visible}
        title={editingId ? "Edit appointment" : "Add appointment"}
        saveLabel="Save appointment"
        saving={saving}
        onClose={onClose}
        onSave={handleSavePress}
      >
              <View style={formSheetStyles.whenRow}>
                <View style={formSheetStyles.whenCol}>
                  <SheetFieldLabel>Date *</SheetFieldLabel>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Date"
                    onPress={() => {
                      setTimePickerOpen(false);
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
                      setDatePickerOpen(false);
                      setPickerDraftTime(form.time ? parseTimeHm(form.time) : new Date());
                      setTimePickerOpen(true);
                    }}
                    style={[formSheetStyles.whenPill, fieldStyle]}
                  >
                    <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.time} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
                    <Text style={[formSheetStyles.whenPillText, { color: form.time ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                      {form.time || "Select time"}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View>
                <SheetFieldLabel>Type of appointment *</SheetFieldLabel>
                <FlareTextInput value={form.type} onChangeText={(type) => setField("type", type)} placeholder="e.g. GP, Surgical, MRI, Endoscopy" placeholderTextColor={c.sheetPlaceholder} style={fieldStyle} />
              </View>

              <View>
                <SheetFieldLabel>Name of clinician</SheetFieldLabel>
                <FlareTextInput value={form.clinicianName} onChangeText={(clinicianName) => setField("clinicianName", clinicianName)} placeholder="e.g. Dr Smith" placeholderTextColor={c.sheetPlaceholder} style={fieldStyle} />
              </View>

              <View>
                <SheetFieldLabel>Location *</SheetFieldLabel>
                <FlareTextInput value={form.location} onChangeText={(location) => setField("location", location)} placeholder="e.g. St Mary's Hospital" placeholderTextColor={c.sheetPlaceholder} style={fieldStyle} />
              </View>

              <View>
                <SheetFieldLabel>Notes</SheetFieldLabel>
                <FlareTextInput
                  multiline
                  value={form.notes}
                  onChangeText={(notes) => setField("notes", notes)}
                  placeholder="e.g. Bring medications, list any questions you have"
                  placeholderTextColor={c.sheetPlaceholder}
                  style={[fieldStyle, formSheetStyles.notesInput]}
                />
              </View>

              <View>
                <SheetFieldLabel>Remind me</SheetFieldLabel>
                <Pressable accessibilityRole="button" accessibilityLabel="Reminder" onPress={() => setReminderPickerOpen(true)} style={[formSheetStyles.whenPill, fieldStyle]}>
                  <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.notifications} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
                  <Text style={[formSheetStyles.whenPillText, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{reminderLabel}</Text>
                  <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.down} size={FLARE_FONT_SIZE.sectionTitle} color={c.textSecondary} />
                </Pressable>
              </View>

              {fieldError ? <Text style={errTextStyle}>{fieldError}</Text> : null}
              {saveError ? <Text style={errTextStyle}>{saveError}</Text> : null}
      </FormSheet>

      {datePickerOpen && pickerDraftDate ? (
        <DateTimePicker
          value={pickerDraftDate}
          mode="date"
          display="default"
          minimumDate={editingId ? undefined : new Date()}
          onChange={handleDatePickerChange}
        />
      ) : null}
      {timePickerOpen && pickerDraftTime ? (
        <DateTimePicker
          value={pickerDraftTime}
          mode="time"
          display="default"
          minuteInterval={TIME_PICKER_MINUTE_INTERVAL}
          onChange={handleTimePickerChange}
        />
      ) : null}

      <OptionPickerModal
        visible={reminderPickerOpen}
        options={APPOINTMENT_REMINDER_PICKER_LABELS}
        selectedOption={reminderLabel}
        onSelect={(label) => {
          setField("reminderMinutesBefore", reminderMinutesFromPickerLabel(label));
          setReminderPickerOpen(false);
        }}
        onClose={() => setReminderPickerOpen(false)}
      />
    </>
  );
}

export function AppointmentsScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const tabBarClearance = bottomTabBarHeight(insets.bottom);
  const { scrollBottomPad } = useTrackerThumbFabLayout(tabBarClearance);
  const appointmentsList = useAppointmentsList(user.id);
  const { load } = appointmentsList;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AppointmentFormState>(() => quickAppointmentFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [activeTab, setActiveTab] = useState("appointments");
  const [listSelectionMode, setListSelectionMode] = useState(false);
  const [questionsSelectionMode, setQuestionsSelectionMode] = useState(false);
  const openQuestionAddRef = useRef<() => void>(() => {});

  useFocusEffect(
    useCallback(() => {
      const tab = route.params?.tab;
      if (tab === "appointments" || tab === "questions" || tab === "summary") {
        setActiveTab(tab);
      }
    }, [route.params?.tab]),
  );
  const anySelectionMode = listSelectionMode || questionsSelectionMode;

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setEditingId(null);
    setSaveError("");
    setForm(quickAppointmentFormState());
  }, []);

  const openAdd = useCallback(() => {
    setForm(quickAppointmentFormState());
    setEditingId(null);
    setSaveError("");
    setSheetOpen(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!route.params?.add) return;
      openAdd();
      navigation.setParams({ add: undefined });
    }, [navigation, openAdd, route.params?.add]),
  );

  const registerOpenQuestionAdd = useCallback((fn: () => void) => {
    openQuestionAddRef.current = fn;
  }, []);

  const renderAppointmentsHint = useCallback(
    () => (
      <InfoHintButton
        title="Appointments"
        message={APPOINTMENTS_HUB_HINT}
        accessibilityLabel="About Appointments"
      />
    ),
    [],
  );

  useLayoutEffect(() => {
    if (activeTab !== "summary" || anySelectionMode) return;
    navigation.setOptions({
      headerRight: () => (
        <InfoHintButton
          title="Summary"
          message={APPOINTMENT_SUMMARY_HINT}
          accessibilityLabel="About Summary"
        />
      ),
    });
  }, [activeTab, anySelectionMode, navigation]);

  const handleSave = async (values: AppointmentFormState) => {
    setSaveError("");
    setSaving(true);
    try {
      const payload = appointmentPayloadFromForm(values, Boolean(editingId));
      if (editingId) {
        const { error } = await supabase.from(TABLES.APPOINTMENTS).update(payload).eq("id", editingId).eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(TABLES.APPOINTMENTS).insert([{ ...payload, user_id: user.id }]);
        if (error) throw error;
      }
      closeSheet();
      invalidateDashboardSnapshot(user.id);
      invalidateAllAppointmentCaches(user.id);
      await load();
      await maybeRescheduleAppointmentReminders(user.id);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Could not save this appointment.");
    } finally {
      setSaving(false);
    }
  };

  const showFab = (activeTab === "appointments" && !listSelectionMode) || (activeTab === "questions" && !questionsSelectionMode);

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: showFab ? scrollBottomPad : Math.max(insets.bottom, 16) + 24 },
          ]}
        >
          <ScreenHeader
            title="Appointments"
            rightAction={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Past Appointments"
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                onPress={() => navigation.navigate("AppointmentsPast")}
              >
                <Text style={[styles.navLabel, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Past</Text>
              </Pressable>
            }
          />

          <SegmentedTabs
            tabs={APPOINTMENTS_HUB_TABS}
            activeValue={activeTab}
            onChange={setActiveTab}
            activePrimary
            shadow
            border={false}
            trackPadding={SPACING.sm}
          />

          {activeTab === "appointments" && (
            <AppointmentsListPane
              user={user}
              tab="upcoming"
              showFab={false}
              onAddPress={openAdd}
              selectionRouteName="Appointments"
              headerTitle=""
              list={appointmentsList}
              embedded
              onSelectionModeChange={setListSelectionMode}
              ownsHeader={true}
              renderIdleHeaderRight={renderAppointmentsHint}
            />
          )}

          {activeTab === "questions" && (
            <AppointmentQuestionsPane
              user={user}
              embedded
              selectionRouteName="Appointments"
              headerActive={true}
              registerOpenAdd={registerOpenQuestionAdd}
              onSelectionModeChange={setQuestionsSelectionMode}
            />
          )}

          {activeTab === "summary" && <AppointmentBriefContent />}
        </ScrollView>

        {showFab ? (
          <TrackerThumbFab
            accessibilityLabel={activeTab === "questions" ? "Add question" : "Add appointment"}
            onPress={activeTab === "questions" ? () => openQuestionAddRef.current() : openAdd}
            tabBarClearance={tabBarClearance}
          />
        ) : null}
      </View>

      <AppointmentSheet visible={sheetOpen} editingId={editingId} initialValues={form} saving={saving} saveError={saveError} onClose={closeSheet} onSave={handleSave} />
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
  navLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
});
