import React, { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { RaisedVerticalFill } from "../components/RaisedVerticalFill";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { SPACING, RADIUS, TYPOGRAPHY } from "../designTokens";
import { FLARE_FONT_SIZE, NEXT_VISIT } from "../lib/layoutConstants";
import { Card } from "../components/MidnightLagoonCard";
import { HeroCard } from "../components/MidnightLagoonHeroCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { FLARE_FEATURE_LUCIDE, FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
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
type CareScreenProps = {
  user: SessionUser;
};

function appointmentChips(row: CareCardNext): string[] {
  const date = row.date ? formatUkGreetingDate(row.date) : "";
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return [date, time && time !== "Not set" ? time : ""].filter((part) => part.length > 0);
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
  const visitChips = nextAppointment ? appointmentChips(nextAppointment) : [];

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
                  id: next.id,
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
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 },
        ]}
      >
        <View style={styles.menuRow}>
          <HeaderOverflowMenu navigation={navigation} routeName="Care" edgePadding={0} compact />
        </View>
        <Pressable
          accessibilityRole={nextAppointment?.id != null ? "button" : undefined}
          onPress={
            nextAppointment?.id != null
              ? () => navigation.navigate("AppointmentDetail", { id: String(nextAppointment.id) })
              : undefined
          }
        >
        <HeroCard
          fillStart={colors.mossCardStart}
          fillEnd={colors.mossCardEnd}
          style={[styles.heroCard, { borderColor: colors.mossCardBorder }]}
        >
          <View style={styles.heroTop}>
            <Text style={[styles.heroLabel, { color: colors.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              NEXT VISIT
            </Text>
            {nextAppointment && appointmentHasReminder(nextAppointment) ? (
              <FlareLucideIcon
                icon={FLARE_CHROME_LUCIDE.bell}
                size={FLARE_FONT_SIZE.navTitle}
                color={colors.mossCardText}
                style={{ opacity: NEXT_VISIT.labelOpacity }}
              />
            ) : null}
          </View>
          <Text
            style={[
              styles.heroTitle,
              { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.bold },
              visitChips.length > 0 ? styles.heroTitleBare : null,
            ]}
          >
            {careReady
              ? nextAppointment
                ? nextAppointment.type?.trim() || "Appointment"
                : "No upcoming appointments"
              : " "}
          </Text>
          {visitChips.length > 0 ? (
            <View style={styles.heroActions}>
              {visitChips.map((label, index) => (
                <View
                  key={`${index}-${label}`}
                  style={[
                    styles.heroButton,
                    colors.raised.shadow,
                    {
                      backgroundColor: colors.raised.onHero.bg,
                      borderColor: colors.raised.onHero.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  {colors.raised.onHero.bgEnd ? (
                    <RaisedVerticalFill from={colors.raised.onHero.bg} to={colors.raised.onHero.bgEnd} />
                  ) : null}
                  <Text style={[styles.heroButtonText, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </HeroCard>
        </Pressable>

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
  menuRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: SPACING.sm,
  },
  heroCard: {
    marginTop: 0,
    borderWidth: 1,
    padding: SPACING.screen,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: NEXT_VISIT.labelGap,
  },
  heroLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * NEXT_VISIT.labelTracking,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.fontSize.stat,
  },
  heroTitleBare: {
    marginBottom: SPACING.card,
  },
  heroActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  heroButton: {
    height: NEXT_VISIT.chipHeight,
    borderRadius: RADIUS.heroButton,
    paddingHorizontal: SPACING.md,
    justifyContent: "center",
    overflow: "hidden",
  },
  heroButtonText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
});
