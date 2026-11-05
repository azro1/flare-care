import React, { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { SLATE_SAGE } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, RADIUS, TYPOGRAPHY } from "../designTokens";
import { FLARE_FONT_SIZE, NEXT_VISIT } from "../lib/layoutConstants";
import { Card } from "../components/MidnightLagoonCard";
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
import { fetchAppointmentQuestionsForUser, getAppointmentQuestionsCache, questionsForAppointment } from "../lib/appointmentQuestionsShared";
import { getCareCardSnapshot, saveCareCardSnapshot, type CareCardNext } from "../lib/careCardCache";
import {
  fetchSupplyDashboardSummary,
  getMedicalSupplyKitListCache,
  needsMedicalSuppliesSetup,
  supplyCareStatusLabel,
  supplyDashboardSummaryFromKitListCache,
  type SupplyDashboardSummary,
} from "../lib/medicalSuppliesShared";
import { SUPPLIES_SETUP_STEP_INTRO } from "./MedicalSuppliesSetupScreen";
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
  const next = findNextUpcomingAppointment(appointments);
  return {
    next,
    upcoming: splitAppointmentsByTab(appointments).upcoming.length,
    questions: next ? questionsForAppointment(questions.rows, next.id).length : 0,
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
  const initialSupplies = supplyDashboardSummaryFromKitListCache(user.id);
  const [suppliesSummary, setSuppliesSummary] = useState<SupplyDashboardSummary | null>(initialSupplies);
  const [suppliesReady, setSuppliesReady] = useState(initialSupplies != null);
  const visitChips = nextAppointment ? appointmentChips(nextAppointment) : [];

  const openSupplies = useCallback(() => {
    const cached = getMedicalSupplyKitListCache(user.id);
    if (cached == null || needsMedicalSuppliesSetup(cached.length)) {
      navigation.navigate("MedicalSuppliesSetup", { startStep: SUPPLIES_SETUP_STEP_INTRO });
      return;
    }
    navigation.navigate("MedicalSupplies");
  }, [navigation, user.id]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void (async () => {
        try {
          const cachedSupplies = supplyDashboardSummaryFromKitListCache(user.id);
          if (cachedSupplies != null) {
            setSuppliesSummary(cachedSupplies);
            setSuppliesReady(true);
          }
          const [appointments, questions] = await Promise.all([
            fetchAppointmentsForUser(user.id),
            fetchAppointmentQuestionsForUser(user.id),
            fetchSupplyDashboardSummary(user.id)
              .then((summary) => {
                if (cancelled) return;
                setSuppliesSummary(summary);
                setSuppliesReady(true);
              })
              .catch(() => {
                if (!cancelled) setSuppliesReady(true);
              }),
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
            questions: next ? questionsForAppointment(questions, next.id).length : 0,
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
          { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 100 },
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
        <Card
          flat
          style={[styles.heroCard, colors.isDark ? { backgroundColor: SLATE_SAGE.trayRow } : null]}
        >
          <View style={styles.heroTop}>
            <Text style={[styles.heroLabel, { color: colors.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              NEXT VISIT
            </Text>
            {nextAppointment && appointmentHasReminder(nextAppointment) ? (
              <FlareLucideIcon
                icon={FLARE_CHROME_LUCIDE.bell}
                size={FLARE_FONT_SIZE.navTitle}
                color={colors.text}
                style={{ opacity: NEXT_VISIT.labelOpacity }}
              />
            ) : null}
          </View>
          <Text
            style={[
              styles.heroTitle,
              { color: colors.text, fontFamily: TYPOGRAPHY.fontFamily.bold },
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
                    colors.isDark
                      ? { backgroundColor: "#151B1E", borderColor: "#151B1E", borderWidth: 1 }
                      : {
                          backgroundColor: colors.raised.onCard.bg,
                          borderColor: colors.raised.onCard.border,
                          borderWidth: 1,
                        },
                  ]}
                >
                  <Text style={[styles.heroButtonText, { color: colors.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </Card>
        </Pressable>

        <SectionLabel>My Meds</SectionLabel>

        <Card
          noPadding
          flat={colors.isDark}
          style={{
            paddingVertical: SPACING.sm,
            paddingHorizontal: SPACING.md,
            ...(colors.isDark ? { backgroundColor: SLATE_SAGE.trayCard } : null),
          }}
        >
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.meds}
            label="My Meds"
            showChevron
            style={colors.isDark ? { backgroundColor: SLATE_SAGE.trayRow } : undefined}
            onPress={() => navigation.navigate("Meds")}
          />
        </Card>

        <SectionLabel>Clinic</SectionLabel>

        <Card
          noPadding
          flat={colors.isDark}
          style={{
            paddingVertical: SPACING.sm,
            paddingHorizontal: SPACING.md,
            ...(colors.isDark ? { backgroundColor: SLATE_SAGE.trayCard } : null),
          }}
        >
          <TrayRow
            bareIcon
            icon={FLARE_CHROME_LUCIDE.calendar}
            label="Appointments"
            sublabel={
              careReady
                ? nextAppointment
                  ? questionCount === 1
                    ? `${nextAppointment.type?.trim() || "Appointment"} · 1 question`
                    : questionCount > 1
                      ? `${nextAppointment.type?.trim() || "Appointment"} · ${questionCount} questions`
                      : nextAppointment.type?.trim() || "Appointment"
                  : countLabel(upcomingCount, "upcoming", "upcoming")
                : " "
            }
            showChevron
            style={colors.isDark ? { backgroundColor: SLATE_SAGE.trayRow } : undefined}
            onPress={() => navigation.navigate("Appointments", { tab: "appointments" })}
          />
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.reports}
            label="Reports"
            sublabel="Share or email"
            showChevron
            style={colors.isDark ? { backgroundColor: SLATE_SAGE.trayRow } : undefined}
            onPress={() => navigation.navigate("Reports")}
          />
        </Card>

        <SectionLabel>Supplies</SectionLabel>

        <Card
          noPadding
          flat={colors.isDark}
          style={{
            paddingVertical: SPACING.sm,
            paddingHorizontal: SPACING.md,
            ...(colors.isDark ? { backgroundColor: SLATE_SAGE.trayCard } : null),
          }}
        >
          <TrayRow
            bareIcon
            icon={FLARE_FEATURE_LUCIDE.supplies}
            label="Supplies"
            sublabel={suppliesReady ? supplyCareStatusLabel(suppliesSummary) : " "}
            showChevron
            style={colors.isDark ? { backgroundColor: SLATE_SAGE.trayRow } : undefined}
            onPress={openSupplies}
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
