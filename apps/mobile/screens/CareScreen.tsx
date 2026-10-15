import React, { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { SPACING, RADIUS, TYPOGRAPHY } from "../designTokens";
import { Card } from "../components/MidnightLagoonCard";
import { HeroCard } from "../components/MidnightLagoonHeroCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { ScreenHeader } from "../components/MidnightLagoonScreenHeader";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { FLARE_FEATURE_LUCIDE, FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  fetchAppointmentsForUser,
  appointmentHasReminder,
  findNextUpcomingAppointment,
  getAppointmentsListCache,
  splitAppointmentsByTab,
} from "../lib/appointmentShared";
import { fetchAppointmentQuestionsForUser, getAppointmentQuestionsCache } from "../lib/appointmentQuestionsShared";
import { getCareCardSnapshot, saveCareCardSnapshot, type CareCardNext } from "../lib/careCardCache";
import { formatUkGreetingDate } from "../lib/formatUkDate";
import { formatMedicationReminderTime } from "../lib/medicationShared";
import { WriggleReminderBell } from "../components/WriggleReminderBell";

type CareScreenProps = {
  user: SessionUser;
};

function appointmentWhenLine(row: CareCardNext): string {
  const date = row.date ? formatUkGreetingDate(row.date) : "";
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return [date, time && time !== "Not set" ? time : ""].filter(Boolean).join(" · ");
}

function appointmentPlaceLine(row: CareCardNext): string {
  return [row.type?.trim(), row.location?.trim()].filter(Boolean).join(", ");
}

function countLabel(count: number, one: string, many: string): string {
  return count === 1 ? `1 ${one}` : `${count} ${many}`;
}

function careFromCaches(userId: string): { next: CareCardNext | null; upcoming: number; questions: number } | null {
  const appointments = getAppointmentsListCache(userId);
  const questions = getAppointmentQuestionsCache(userId);
  if (!appointments || !questions) return null;
  return {
    next: findNextUpcomingAppointment(appointments),
    upcoming: splitAppointmentsByTab(appointments).upcoming.length,
    questions: questions.rows.length,
  };
}

export function CareScreen({ user }: CareScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();
  const initialCare = getCareCardSnapshot(user.id) ?? careFromCaches(user.id);
  const [careReady, setCareReady] = useState(initialCare != null);
  const [nextAppointment, setNextAppointment] = useState<CareCardNext | null>(initialCare?.next ?? null);
  const [upcomingCount, setUpcomingCount] = useState(initialCare?.upcoming ?? 0);
  const [questionCount, setQuestionCount] = useState(initialCare?.questions ?? 0);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void (async () => {
        try {
          const [appointments, questions] = await Promise.all([
            fetchAppointmentsForUser(user.id),
            fetchAppointmentQuestionsForUser(user.id),
          ]);
          if (cancelled) return;
          const next = findNextUpcomingAppointment(appointments);
          const upcoming = splitAppointmentsByTab(appointments).upcoming.length;
          const snapshot = {
            userId: user.id,
            next: next
              ? {
                  date: next.date,
                  time: next.time,
                  type: next.type,
                  location: next.location,
                  reminder_minutes_before: next.reminder_minutes_before,
                }
              : null,
            upcoming,
            questions: questions.length,
          };
          setNextAppointment(snapshot.next);
          setUpcomingCount(snapshot.upcoming);
          setQuestionCount(snapshot.questions);
          setCareReady(true);
          void saveCareCardSnapshot(snapshot);
        } catch (error) {
          console.error("CareScreen appointment fetch failed:", error);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [user.id]),
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <ScreenHeader title="Care" />
        <HeroCard
          fillStart={colors.mossCardStart}
          fillEnd={colors.mossCardEnd}
          style={[styles.heroCard, { borderColor: colors.mossCardBorder }]}
        >
          <Text style={[styles.heroLabel, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
            NEXT VISIT
          </Text>
          <View
            style={[
              styles.heroWhen,
              !(nextAppointment && appointmentPlaceLine(nextAppointment)) && { marginBottom: SPACING.md },
            ]}
          >
            {nextAppointment && appointmentHasReminder(nextAppointment) ? (
              <WriggleReminderBell color={colors.mossCardText} />
            ) : null}
            <Text style={[styles.heroTitle, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              {careReady ? (nextAppointment ? appointmentWhenLine(nextAppointment) : "No upcoming appointments") : " "}
            </Text>
          </View>
          {careReady && nextAppointment && appointmentPlaceLine(nextAppointment) ? (
            <Text style={[styles.heroSubtitle, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              {appointmentPlaceLine(nextAppointment)}
            </Text>
          ) : null}
          <View style={styles.heroActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate("Appointments", { tab: "questions" })}
              style={[
                styles.heroButton,
                {
                  backgroundColor: colors.mossCardFace,
                  borderColor: colors.mossCardFaceBorder,
                  borderWidth: colors.isDark ? 0 : 1,
                },
              ]}
            >
              <Text style={[styles.heroButtonText, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                {careReady ? countLabel(questionCount, "question", "questions") : " "}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate("Appointments", { tab: "summary" })}
              style={[
                styles.heroButton,
                {
                  backgroundColor: colors.mossCardFace,
                  borderColor: colors.mossCardFaceBorder,
                  borderWidth: colors.isDark ? 0 : 1,
                },
              ]}
            >
              <Text style={[styles.heroButtonText, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                Make summary
              </Text>
            </Pressable>
          </View>
        </HeroCard>

        <SectionLabel>My Meds</SectionLabel>

        <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.meds}
            label="My Meds"
            showChevron
            onPress={() => navigation.navigate("Meds")}
          />
        </Card>

        <SectionLabel>Clinic</SectionLabel>

        <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
          <TrayRow
            bareIcon
            icon={FLARE_CHROME_LUCIDE.calendar}
            label="Appointments"
            sublabel={careReady ? countLabel(upcomingCount, "upcoming", "upcoming") : " "}
            showChevron
            onPress={() => navigation.navigate("Appointments", { tab: "appointments" })}
          />
          <TrayRow
            bareIcon
            icon={FLARE_CHROME_LUCIDE.help}
            label="Questions for my doctor"
            sublabel={careReady ? countLabel(questionCount, "saved", "saved") : " "}
            showChevron
            onPress={() => navigation.navigate("Appointments", { tab: "questions" })}
          />
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.reports}
            label="Reports"
            sublabel="Share or email"
            showChevron
            onPress={() => navigation.navigate("Reports")}
          />
        </Card>

        <SectionLabel>Supplies</SectionLabel>

        <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.supplies}
            label="Stoma bags"
            sublabel="Every 4 weeks"
            value="Due today"
            valueColor={colors.accent}
            onPress={() => navigation.navigate("MedicalSupplies")}
          />
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.supplies}
            label="Dressings"
            sublabel="Every 2 weeks"
            value="In 9 days"
            onPress={() => navigation.navigate("MedicalSupplies")}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  heroCard: {
    marginTop: 0,
    borderWidth: 1,
  },
  heroLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.letterSpacing.section,
    opacity: 0.8,
    marginBottom: 6,
  },
  heroWhen: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.fontSize.stat,
    marginBottom: 2,
  },
  heroSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginBottom: SPACING.md,
  },
  heroActions: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  heroButton: {
    borderRadius: RADIUS.heroButton,
    paddingVertical: 7,
    paddingHorizontal: SPACING.md,
  },
  heroButtonText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
});
