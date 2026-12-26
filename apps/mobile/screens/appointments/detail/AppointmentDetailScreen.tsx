import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../../../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import type { LucideIcon } from "../../../lib/flareLucideIcons";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, InteractionManager, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../../../components/FlareAlertHost";
import { ScrollView } from "../../../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConfirmModal } from "../../../components/ConfirmModal";
import { Card } from "../../../components/MidnightLagoonCard";
import { SectionLabel } from "../../../components/MidnightLagoonSectionLabel";
import { SlideUpSheet } from "../../../components/SlideUpSheet";
import { HeroCard } from "../../../components/MidnightLagoonHeroCard";
import { invalidateDashboardSnapshot } from "../../../lib/dashboardSnapshotCache";
import { recordRecentActivityEvent } from "../../../lib/recentActivityEvents";
import { rescheduleAppointmentNotificationsForUser } from "../../../lib/medicationNotifications";
import { invalidateAllAppointmentCaches } from "../../../lib/appointmentCaches";
import {
  appointmentFormFromRow,
  appointmentPayloadFromForm,
  getAppointmentsListCache,
  quickAppointmentFormState,
  reminderLabelFromMinutes,
  type AppointmentFormState,
  type AppointmentRow,
} from "../../../lib/appointmentShared";
import { SLATE_SAGE, TILE_CHIP } from "../../../lib/slateSage";
import { formatTime12hFromHm } from "../../../lib/formatTime12h";
import { todayMaterial3 } from "../../../lib/todayMaterial3";
import { RADIUS, SPACING, TYPOGRAPHY } from "../../../designTokens";
import { type } from "../../../theme/typography";
import { APPOINTMENT_DETAIL, HEADER_ACTION_BTN_WIDTH, HEADER_CHROME_ICON_SIZE, LOG_ENTRY_CARD, TRACK_TILES, UNDER_CARD_LINK } from "../../../lib/layoutConstants";
import { supabase, TABLES } from "../../../lib/supabase";
import { useFlareColors } from "../../../theme";
import { AppointmentSheet } from "../AppointmentsScreen";
import { QuestionSheet } from "../questions/AppointmentQuestionsPane";
import {
  emptyAppointmentQuestionForm,
  fetchAppointmentQuestionsForUser,
  getAppointmentQuestionsCache,
  insertAppointmentQuestion,
  deleteAppointmentQuestionsForUser,
  questionsForAppointment,
  updateAppointmentQuestion,
  type AppointmentQuestionFormState,
  type AppointmentQuestionRow,
} from "../../../lib/appointmentQuestionsShared";
import { HAIRLINE } from "../../../lib/brown_separator";

type SessionUser = { id: string };

/** Cap so a long Questions list still fits on Appointment. */
const QUESTIONS_SHEET_HEIGHT_FRACTION = 0.62;
/** Floor so a short Questions list does not collapse the sheet. */
const QUESTIONS_SHEET_MIN_HEIGHT_FRACTION = 0.36;

function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export type AppointmentDetailParams = {
  id: string;
  addQuestion?: boolean;
};

function DetailEditHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Edit appointment" onPress={onPress} disabled={disabled} hitSlop={10} style={styles.headerIconBtn}>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.edit} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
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
  const clock = formatTime12hFromHm(time);
  return [day, clock].filter(Boolean).join(" · ");
}

function DetailFact({
  icon,
  label,
  value,
  link,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  link?: boolean;
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const mapsLink = Boolean(link && value && value !== "Not set");
  const [wraps, setWraps] = useState(false);
  const onValueLayout = (event: { nativeEvent: { lines: unknown[] } }) => {
    const next = event.nativeEvent.lines.length > 1;
    setWraps((prev) => (prev === next ? prev : next));
  };
  return (
    <View style={[styles.fact, wraps ? styles.factAlignStart : null]}>
      <View style={[styles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={icon} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={styles.factText}>
        <Text style={[styles.factLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{label}</Text>
        {mapsLink ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Open ${value} in Google Maps`}
            onPress={() => {
              Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`).catch(() => {});
            }}
          >
            <Text
              style={[
                type.row,
                { color: c.text, textDecorationLine: "underline", textDecorationColor: c.text },
              ]}
              onTextLayout={onValueLayout}
            >
              {value}
            </Text>
          </Pressable>
        ) : (
          <Text style={[type.row, { color: c.text }]} onTextLayout={onValueLayout}>
            {value}
          </Text>
        )}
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

  const cachedVisits = getAppointmentsListCache(user.id);
  const cachedQuestions = getAppointmentQuestionsCache(user.id);
  const cachedRow = cachedVisits?.find((item) => item.id === aptId) ?? null;
  const [loading, setLoading] = useState(!cachedRow || !cachedQuestions);
  const [row, setRow] = useState<AppointmentRow | null>(cachedRow);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<AppointmentFormState>(() => quickAppointmentFormState());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [questions, setQuestions] = useState<AppointmentQuestionRow[]>(() =>
    cachedQuestions && cachedRow ? questionsForAppointment(cachedQuestions.rows, aptId) : [],
  );
  const [questionSheetOpen, setQuestionSheetOpen] = useState(false);
  const [questionsListOpen, setQuestionsListOpen] = useState(false);
  const [questionForm, setQuestionForm] = useState<AppointmentQuestionFormState>(() => emptyAppointmentQuestionForm());
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [questionSaveError, setQuestionSaveError] = useState("");
  const deleteInFlight = useRef(false);

  useFocusEffect(
    useCallback(() => {
      const addQuestion = (route.params as AppointmentDetailParams | undefined)?.addQuestion;
      if (!addQuestion || loading || !row) return undefined;
      let cancelled = false;
      const task = InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(() => {
          if (cancelled) return;
          setQuestionForm(emptyAppointmentQuestionForm());
          setEditingQuestionId(null);
          setQuestionSaveError("");
          setQuestionSheetOpen(true);
          navigation.setParams({ addQuestion: undefined });
        });
      });
      return () => {
        cancelled = true;
        task.cancel();
      };
    }, [loading, navigation, route.params, row]),
  );

  const load = useCallback(async () => {
    if (!id || Number.isNaN(aptId)) {
      setRow(null);
      setLoading(false);
      return;
    }
    const knownVisit = getAppointmentsListCache(user.id)?.some((item) => item.id === aptId) ?? false;
    const knownQuestions = getAppointmentQuestionsCache(user.id) != null;
    if (!knownVisit || !knownQuestions) setLoading(true);
    const { data, error } = await supabase.from(TABLES.APPOINTMENTS).select("*").eq("user_id", user.id).eq("id", aptId).maybeSingle();
    let nextQuestions: AppointmentQuestionRow[] = [];
    try {
      const all = await fetchAppointmentQuestionsForUser(user.id);
      nextQuestions = questionsForAppointment(all, aptId);
    } catch {
      nextQuestions = [];
    }
    setRow(error || !data ? null : (data as AppointmentRow));
    setQuestions(nextQuestions);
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
  const m3 = todayMaterial3(c.isDark);
  const questionRipple = withAlpha(m3.primary, 0.12);
  const addQuestionRipple = withAlpha(m3.onPrimary, 0.12);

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
            <View style={styles.heroTitleRow}>
              <Text style={[styles.heroTitle, { color: c.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
                {row.type?.trim() || "Appointment"}
              </Text>
              {dayChip ? (
                <View style={[styles.dayPill, { backgroundColor: chip.circle }]}>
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
            </View>
            {whenLine ? (
              <Text style={[styles.heroWhen, { color: c.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{whenLine}</Text>
            ) : null}
          </HeroCard>

          <Card
            noPadding
            style={[styles.detailsCard, styles.cardAboveAdded]}
          >
            <DetailFact icon={FLARE_CHROME_LUCIDE.person} label="Clinician" value={row.clinician_name?.trim() || "Not set"} />
            <DetailFact icon={FLARE_CHROME_LUCIDE.mapPin} label="Location" value={row.location?.trim() || "Not set"} link />
            <DetailFact icon={FLARE_CHROME_LUCIDE.bell} label="Reminder" value={reminderLabelFromMinutes(row.reminder_minutes_before)} />
            <DetailFact icon={FLARE_CHROME_LUCIDE.notes} label="Notes" value={notes || "Not set"} />
          </Card>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Questions"
            onPress={() => setQuestionsListOpen(true)}
            style={styles.questionsTrigger}
          >
            <View style={styles.questionsTriggerStack}>
              <SectionLabel style={styles.questionsTriggerLabel}>Questions</SectionLabel>
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.up} size={HEADER_CHROME_ICON_SIZE} color={c.textMuted} />
            </View>
          </Pressable>
        </ScrollView>
      </View>

      <SlideUpSheet
        visible={questionsListOpen}
        onClose={() => setQuestionsListOpen(false)}
        maxHeightFraction={QUESTIONS_SHEET_HEIGHT_FRACTION}
        minHeightFraction={QUESTIONS_SHEET_MIN_HEIGHT_FRACTION}
        backgroundColor={c.isDark ? c.card : LOG_ENTRY_CARD.fillLight}
        topRadius={RADIUS.sheet}
        grabberColor={c.isDark ? "#8A8A7C" : chip.circle}
        grabberTopInset={c.isDark ? 11 : undefined}
      >
        <View style={styles.questionsSheetBody}>
          <Text style={[styles.questionsSheetTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>Questions</Text>
          {questions.length > 0 ? (
            <ScrollView style={styles.questionsSheetScroll} showsVerticalScrollIndicator={false}>
              <View style={[styles.questionPanel, { backgroundColor: c.isDark ? LOG_ENTRY_CARD.fillDark : LOG_ENTRY_CARD.fillLight }]}>
                {questions.map((question, index) => (
                  <View key={question.id}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={question.body}
                      android_ripple={{ color: questionRipple }}
                      onPress={() => {
                        setQuestionForm({ body: question.body });
                        setEditingQuestionId(question.id);
                        setQuestionSaveError("");
                        setQuestionSheetOpen(true);
                      }}
                      hitSlop={{ top: SPACING.xs, bottom: SPACING.xs }}
                      style={({ pressed }) => [
                        styles.questionRow,
                        c.isDark ? styles.questionRowDark : null,
                        pressed && Platform.OS !== "android" && { backgroundColor: questionRipple },
                      ]}
                    >
                      <Text style={[styles.questionText, { color: m3.onSurface }]}>{question.body}</Text>
                    </Pressable>
                    {index < questions.length - 1 ? (
                      <View
                        pointerEvents="none"
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={styles.questionDivider}
                      >
                        <View
                          style={[
                            styles.questionDividerLine,
                            c.isDark ? styles.questionDividerLineDark : null,
                            { backgroundColor: c.isDark ? HAIRLINE.colorDark : HAIRLINE.colorLight },
                          ]}
                        />
                      </View>
                    ) : null}
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add question"
            android_ripple={{ color: addQuestionRipple }}
            onPress={() => {
              setQuestionForm(emptyAppointmentQuestionForm());
              setEditingQuestionId(null);
              setQuestionSaveError("");
              setQuestionSheetOpen(true);
            }}
            style={({ pressed }) => [
              styles.addQuestion,
              { backgroundColor: m3.primary },
              questions.length > 0 && (c.isDark ? styles.addQuestionAfterPanelDark : styles.addQuestionAfterPanel),
              pressed && Platform.OS !== "android" && { opacity: 0.92 },
            ]}
          >
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.add} size={18} color={m3.onPrimary} />
            <Text style={[styles.addQuestionText, { color: m3.onPrimary }]}>Add question</Text>
          </Pressable>
        </View>
      </SlideUpSheet>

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
        onDelete={async () => {
          if (editingQuestionId == null) return;
          await deleteAppointmentQuestionsForUser(user.id, [String(editingQuestionId)]);
          const all = await fetchAppointmentQuestionsForUser(user.id);
          setQuestions(questionsForAppointment(all, row.id));
          setQuestionSheetOpen(false);
          setEditingQuestionId(null);
          setQuestionSaveError("");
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
    paddingTop: SPACING.xl,
    paddingBottom: APPOINTMENT_DETAIL.heroPadding,
    paddingHorizontal: APPOINTMENT_DETAIL.heroPadding,
    borderWidth: 0,
  },
  heroTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
    marginBottom: SPACING.xxs,
  },
  dayPill: {
    flexShrink: 0,
    borderRadius: RADIUS.heroButton,
    paddingVertical: APPOINTMENT_DETAIL.pillPadY,
    paddingHorizontal: APPOINTMENT_DETAIL.pillPadX,
  },
  dayPillText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.04,
    textTransform: "uppercase",
  },
  heroTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
  },
  heroWhen: {
    fontSize: TYPOGRAPHY.fontSize.button,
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
  questionsTrigger: {
    width: "100%",
    alignItems: "center",
    marginTop: UNDER_CARD_LINK.gapToWords,
  },
  questionsTriggerStack: {
    flexDirection: "column",
    alignItems: "center",
  },
  questionsTriggerLabel: {
    marginTop: 0,
    marginBottom: SPACING.xs,
    marginHorizontal: 0,
    textAlign: "center",
  },
  questionsSheetBody: {
    flexShrink: 1,
  },
  questionsSheetTitle: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    marginBottom: SPACING.md,
  },
  questionsSheetScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  questionPanel: {
    borderRadius: RADIUS.tray,
    overflow: "hidden",
    justifyContent: "flex-start",
  },
  questionRow: {
    justifyContent: "flex-start",
    paddingVertical: SPACING.card,
    paddingHorizontal: SPACING.md,
  },
  questionRowDark: {
    paddingHorizontal: SPACING.lg,
  },
  questionDivider: {
    alignSelf: "stretch",
    width: "100%",
    height: HAIRLINE.weight,
    marginTop: -(HAIRLINE.weight / 2),
    marginBottom: -(HAIRLINE.weight / 2),
  },
  questionDividerLine: {
    height: HAIRLINE.weight,
    marginHorizontal: SPACING.md,
  },
  questionDividerLineDark: {
    marginHorizontal: SPACING.lg,
  },
  questionText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
    lineHeight: type.row.lineHeight,
  },
  addQuestion: {
    height: 48,
    borderRadius: RADIUS.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    overflow: "hidden",
  },
  addQuestionAfterPanel: {
    marginTop: 10,
  },
  addQuestionAfterPanelDark: {
    marginTop: 20,
  },
  cardAboveAdded: {
    marginBottom: 0,
  },
  addQuestionText: {
    fontFamily: TYPOGRAPHY.fontFamily.buttonBold,
    fontSize: 18,
    lineHeight: 22,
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
    gap: 2,
  },
  headerIconBtn: {
    width: HEADER_ACTION_BTN_WIDTH,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
