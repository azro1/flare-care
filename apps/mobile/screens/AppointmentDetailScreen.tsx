import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import type { LucideIcon } from "../lib/flareLucideIcons";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmModal } from "../components/ConfirmModal";
import { Card } from "../components/MidnightLagoonCard";
import { HeroCard } from "../components/MidnightLagoonHeroCard";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { formatAddedAtHeader } from "../lib/logDisplay";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import { rescheduleAppointmentNotificationsForUser } from "../lib/medicationNotifications";
import { invalidateAllAppointmentCaches } from "../lib/appointmentCaches";
import {
  appointmentFormFromRow,
  appointmentPayloadFromForm,
  quickAppointmentFormState,
  reminderLabelFromMinutes,
  type AppointmentFormState,
  type AppointmentRow,
} from "../lib/appointmentShared";
import { SLATE_SAGE, SLATE_SAGE_LIGHT, TILE_CHIP } from "../lib/slateSage";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { APPOINTMENT_DETAIL, HEADER_ACTION_BTN_WIDTH, HEADER_CHROME_ICON_SIZE, TRACK_TILES } from "../lib/layoutConstants";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";
import { AppointmentSheet } from "./AppointmentsScreen";
import { QuestionSheet } from "./AppointmentQuestionsPane";
import {
  emptyAppointmentQuestionForm,
  fetchAppointmentQuestionsForUser,
  insertAppointmentQuestion,
  questionsForAppointment,
  updateAppointmentQuestion,
  type AppointmentQuestionFormState,
  type AppointmentQuestionRow,
} from "../lib/appointmentQuestionsShared";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { TrayRow } from "../components/MidnightLagoonTray";

type SessionUser = { id: string };

export type AppointmentDetailParams = {
  id: string;
};

function DetailEditHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Edit appointment" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function appointmentCalendarDate(input: string | null | undefined): Date | null {
  if (!input) return null;
  const match = String(input).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function appointmentDayChip(date: Date | null): string | null {
  if (!date) return null;
  const today = new Date();
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((start(date) - start(today)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return null;
}

function appointmentWhenLine(date: Date | null, time: string | null | undefined): string {
  const day = date
    ? `${date.toLocaleDateString("en-GB", { weekday: "short" })} ${date.getDate()} ${date.toLocaleDateString("en-GB", { month: "short" })}`
    : "";
  const hm = time?.trim().match(/^(\d{2}:\d{2})/)?.[1] ?? "";
  return [day, hm].filter(Boolean).join(" · ");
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

function DetailDeleteHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Delete appointment" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.trash} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

export function AppointmentDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const id = String((route.params as AppointmentDetailParams | undefined)?.id ?? "");
  const aptId = parseInt(id, 10);

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<AppointmentRow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<AppointmentFormState>(() => quickAppointmentFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [questions, setQuestions] = useState<AppointmentQuestionRow[]>([]);
  const [questionSheetOpen, setQuestionSheetOpen] = useState(false);
  const [questionForm, setQuestionForm] = useState<AppointmentQuestionFormState>(() => emptyAppointmentQuestionForm());
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [questionSaveError, setQuestionSaveError] = useState("");
  const deleteInFlight = useRef(false);

  const load = useCallback(async () => {
    if (!id || Number.isNaN(aptId)) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.from(TABLES.APPOINTMENTS).select("*").eq("user_id", user.id).eq("id", aptId).maybeSingle();
    setRow(error || !data ? null : (data as AppointmentRow));
    try {
      const all = await fetchAppointmentQuestionsForUser(user.id);
      setQuestions(questionsForAppointment(all, aptId));
    } catch {
      setQuestions([]);
    }
    setLoading(false);
  }, [aptId, id, user.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
    setForm(quickAppointmentFormState());
  }, []);

  const handleEdit = useCallback(() => {
    if (!row) return;
    setForm(appointmentFormFromRow(row));
    setSaveError("");
    setSheetOpen(true);
  }, [row]);

  const handleSave = useCallback(
    async (values: AppointmentFormState) => {
      if (!row) return;
      setSaveError("");
      setSaving(true);
      try {
        const payload = appointmentPayloadFromForm(values, true);
        const { error } = await supabase.from(TABLES.APPOINTMENTS).update(payload).eq("id", row.id).eq("user_id", user.id);
        if (error) throw error;
        closeSheet();
        invalidateDashboardSnapshot(user.id);
        invalidateAllAppointmentCaches(user.id);
        await load();
        try {
          await rescheduleAppointmentNotificationsForUser(user.id);
        } catch {}
      } catch (err: unknown) {
        setSaveError(err instanceof Error ? err.message : "Could not save this appointment.");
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
      const { error } = await supabase.from(TABLES.APPOINTMENTS).delete().eq("id", row.id).eq("user_id", user.id);
      if (error) throw error;
      await recordRecentActivityEvent(user.id, "appointment-deleted");
      invalidateDashboardSnapshot(user.id);
      invalidateAllAppointmentCaches(user.id);
      try {
        await rescheduleAppointmentNotificationsForUser(user.id);
      } catch {}
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate("Appointments");
    } catch (err: unknown) {
      showFlareAlert("Could not delete", err instanceof Error ? err.message : "Something went wrong.");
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

  const bottomPad = Math.max(insets.bottom, 16) + 24;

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
          <Text style={[styles.errorText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Could not load this appointment.</Text>
        </ScrollView>
      </View>
    );
  }

  const visitDate = appointmentCalendarDate(row.date);
  const dayChip = appointmentDayChip(visitDate);
  const whenLine = appointmentWhenLine(visitDate, row.time);
  const notes = row.notes?.trim() ?? "";
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;

  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]} showsVerticalScrollIndicator={false}>
          <HeroCard
            fillStart={c.isDark ? SLATE_SAGE.trayRow : c.mossCardStart}
            fillEnd={c.isDark ? SLATE_SAGE.trayRow : c.mossCardEnd}
            style={[
              styles.hero,
              {
                borderColor: c.mossCardBorder,
                shadowColor: c.cardShadow.shadowColor,
                shadowOpacity: c.isDark ? 0.2 : c.cardShadow.shadowOpacity,
                shadowRadius: c.cardShadow.shadowRadius,
                shadowOffset: c.cardShadow.shadowOffset,
                elevation: c.cardShadow.elevation,
              },
            ]}
          >
            {dayChip ? (
              <View
                style={[
                  styles.dayPill,
                  { backgroundColor: chip.circle },
                ]}
              >
                <Text
                  style={[
                    styles.dayPillText,
                    { color: chip.icon, fontFamily: TYPOGRAPHY.fontFamily.semibold },
                  ]}
                >
                  {dayChip}
                </Text>
              </View>
            ) : null}
            <Text style={[styles.heroTitle, { color: c.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
              {row.type?.trim() || "Appointment"}
            </Text>
            {whenLine ? (
              <Text style={[styles.heroWhen, { color: c.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{whenLine}</Text>
            ) : null}
          </HeroCard>

          <Card
            noPadding
            style={[
              styles.detailsCard,
              styles.flatCard,
              notes ? null : styles.cardAboveAdded,
              { backgroundColor: c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card },
            ]}
          >
            <DetailFact icon={FLARE_CHROME_LUCIDE.person} label="Clinician" value={row.clinician_name?.trim() || "Not set"} />
            <DetailFact icon={FLARE_CHROME_LUCIDE.mapPin} label="Location" value={row.location?.trim() || "Not set"} />
            <DetailFact icon={FLARE_CHROME_LUCIDE.bell} label="Reminder" value={reminderLabelFromMinutes(row.reminder_minutes_before)} />
          </Card>

          {notes ? (
            <Card
              style={[
                styles.notesCard,
                styles.flatCard,
                styles.cardAboveAdded,
                { backgroundColor: c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card },
              ]}
            >
              <Text style={[styles.notesLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Notes</Text>
              <Text style={[type.row, { color: c.text }]}>{notes}</Text>
            </Card>
          ) : null}

          <SectionLabel>Questions</SectionLabel>
          <Card
            noPadding
            style={[
              styles.questionsCard,
              styles.flatCard,
              { backgroundColor: c.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card },
            ]}
          >
            {questions.length === 0 ? (
              <Text style={[styles.questionsEmpty, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                No questions yet.
              </Text>
            ) : (
              questions.map((question) => (
                <TrayRow
                  key={question.id}
                  icon={FLARE_CHROME_LUCIDE.help}
                  label={question.body}
                  showChevron
                  onPress={() => {
                    setQuestionForm({ body: question.body });
                    setEditingQuestionId(question.id);
                    setQuestionSaveError("");
                    setQuestionSheetOpen(true);
                  }}
                />
              ))
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add question"
              onPress={() => {
                setQuestionForm(emptyAppointmentQuestionForm());
                setEditingQuestionId(null);
                setQuestionSaveError("");
                setQuestionSheetOpen(true);
              }}
              style={questions.length === 0 ? styles.addQuestionAfterEmpty : undefined}
            >
              <Text style={[styles.addQuestionText, { color: c.link, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                Add question
              </Text>
            </Pressable>
          </Card>

          <Text style={[styles.added, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            {formatAddedAtHeader(row.created_at)}
          </Text>
        </ScrollView>
      </View>

      <ConfirmModal
        visible={deleteOpen}
        title="Delete appointment?"
        message="This visit will be removed, including questions saved on it."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <AppointmentSheet visible={sheetOpen} editingId={row.id} initialValues={form} saving={saving} saveError={saveError} onClose={closeSheet} onSave={handleSave} />
      <QuestionSheet
        visible={questionSheetOpen}
        editingId={editingQuestionId}
        initialValues={questionForm}
        visits={[{ id: row.id, label: row.type?.trim() || "Appointment" }]}
        visitId={row.id}
        onVisitId={() => {}}
        saving={savingQuestion}
        saveError={questionSaveError}
        onClose={() => {
          setQuestionSheetOpen(false);
          setQuestionSaveError("");
          setEditingQuestionId(null);
        }}
        onSave={async (values) => {
          setQuestionSaveError("");
          setSavingQuestion(true);
          try {
            if (editingQuestionId) await updateAppointmentQuestion(user.id, editingQuestionId, values.body);
            else await insertAppointmentQuestion(user.id, row.id, values.body);
            const all = await fetchAppointmentQuestionsForUser(user.id);
            setQuestions(questionsForAppointment(all, row.id));
            setQuestionSheetOpen(false);
            setEditingQuestionId(null);
          } catch (err: unknown) {
            setQuestionSaveError(err instanceof Error ? err.message : "Could not save this question.");
          } finally {
            setSavingQuestion(false);
          }
        }}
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
  hero: {
    marginTop: 0,
    padding: APPOINTMENT_DETAIL.heroPadding,
    borderWidth: 0,
  },
  dayPill: {
    alignSelf: "flex-start",
    borderRadius: RADIUS.heroButton,
    paddingVertical: APPOINTMENT_DETAIL.pillPadY,
    paddingHorizontal: APPOINTMENT_DETAIL.pillPadX,
    marginBottom: SPACING.md,
  },
  dayPillText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.04,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    marginBottom: SPACING.xxs,
  },
  heroWhen: {
    fontSize: TYPOGRAPHY.fontSize.button,
  },
  flatCard: {
    shadowOpacity: 0,
    elevation: 0,
  },
  detailsCard: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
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
    paddingVertical: SPACING.screen,
    paddingHorizontal: SPACING.card,
  },
  questionsCard: {
    paddingVertical: SPACING.screen,
    paddingHorizontal: SPACING.card,
  },
  cardAboveAdded: {
    marginBottom: 0,
  },
  notesLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    marginBottom: APPOINTMENT_DETAIL.notesLabelGap,
  },
  added: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
  questionsEmpty: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  addQuestionAfterEmpty: {
    marginTop: TRACK_TILES.sectionGap,
  },
  addQuestionText: {
    fontSize: TYPOGRAPHY.fontSize.md,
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
    width: HEADER_ACTION_BTN_WIDTH,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
