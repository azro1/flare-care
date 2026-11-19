import React, { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { bottomTabBarScrollInset } from "../lib/layoutConstants";
import { Card } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { FLARE_FEATURE_LUCIDE, FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import {
  fetchAppointmentsForUser,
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

function visitWhenLine(row: CareCardNext): string {
  const date = row.date ? formatUkGreetingDate(row.date) : "";
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return [date, time && time !== "Not set" ? time : ""].filter((part) => part.length > 0).join(" · ");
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
  const initialSupplies = supplyDashboardSummaryFromKitListCache(user.id);
  const [suppliesSummary, setSuppliesSummary] = useState<SupplyDashboardSummary | null>(initialSupplies);
  const [suppliesReady, setSuppliesReady] = useState(initialSupplies != null);
  const visitWhen = nextAppointment ? visitWhenLine(nextAppointment) : "";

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
          { paddingTop: insets.top + 6, paddingBottom: bottomTabBarScrollInset(insets.bottom) },
        ]}
      >
        <View style={styles.menuRow}>
          <HeaderOverflowMenu navigation={navigation} routeName="Care" edgePadding={0} compact />
        </View>
        <Text style={[type.screenTitle, styles.pageTitle, { color: colors.text }]}>Care</Text>
        <SectionLabel style={{ marginTop: 0 }}>Next appointment</SectionLabel>
        <Pressable
          accessibilityRole={nextAppointment?.id != null ? "button" : undefined}
          onPress={
            nextAppointment?.id != null
              ? () => navigation.navigate("AppointmentDetail", { id: String(nextAppointment.id) })
              : undefined
          }
        >
        <Card
          noPadding
          flat={colors.isDark}
          style={[
            styles.flatCard,
            {
              paddingVertical: SPACING.xs,
              paddingHorizontal: SPACING.xxs,
              backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card,
            },
          ]}
        >
          {careReady && nextAppointment ? (
            <View style={[styles.careRow, styles.nextAppointmentCopy]}>
              <Text style={[styles.nextAppointmentTitle, { color: colors.text }]}>
                {nextAppointment.type?.trim() || "Appointment"}
              </Text>
              {visitWhen ? (
                <Text style={[styles.nextAppointmentWhen, { color: colors.textSecondary }]}>{visitWhen}</Text>
              ) : null}
            </View>
          ) : (
            <Text style={[type.body, styles.careRow, styles.emptyVisit, { color: colors.textSecondary }]}>
              {careReady ? "No upcoming appointments" : " "}
            </Text>
          )}
        </Card>
        </Pressable>

        <SectionLabel>My Meds</SectionLabel>

        <Card
          noPadding
          flat={colors.isDark}
          style={[
            styles.flatCard,
            {
              paddingVertical: SPACING.xs,
              paddingHorizontal: SPACING.xxs,
              backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card,
            },
          ]}
        >
          <TrayRow
            bareIcon
            iconDisc
            plain
            icon={FLARE_FEATURE_LUCIDE.meds}
            label="My Meds"
            showChevron
            style={styles.careRow}
            onPress={() => navigation.navigate("Meds")}
          />
        </Card>

        <SectionLabel>Clinic</SectionLabel>

        <Card
          noPadding
          flat={colors.isDark}
          style={[
            styles.flatCard,
            {
              paddingVertical: SPACING.xs,
              paddingHorizontal: SPACING.xxs,
              backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card,
            },
          ]}
        >
          <TrayRow
            bareIcon
            iconDisc
            plain
            icon={FLARE_CHROME_LUCIDE.calendar}
            label="Appointments"
            sublabel={
              careReady && !nextAppointment ? countLabel(upcomingCount, "upcoming", "upcoming") : undefined
            }
            showChevron
            style={styles.careRow}
            onPress={() => navigation.navigate("Appointments", { tab: "appointments" })}
          />
          <TrayRow
            bareIcon
            iconDisc
            plain
            icon={FLARE_FEATURE_LUCIDE.reports}
            label="Reports"
            sublabel="Share or email"
            showChevron
            style={styles.careRow}
            onPress={() => navigation.navigate("Reports")}
          />
        </Card>

        <SectionLabel>Supplies</SectionLabel>

        <Card
          noPadding
          flat={colors.isDark}
          style={[
            styles.flatCard,
            {
              paddingVertical: SPACING.xs,
              paddingHorizontal: SPACING.xxs,
              backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card,
            },
          ]}
        >
          <TrayRow
            bareIcon
            iconDisc
            plain
            icon={FLARE_FEATURE_LUCIDE.supplies}
            label="Supplies"
            sublabel={suppliesReady ? supplyCareStatusLabel(suppliesSummary) : " "}
            showChevron
            style={styles.careRow}
            onPress={openSupplies}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  careRow: {
    paddingVertical: 11,
    marginVertical: 0,
  },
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
  pageTitle: {
    marginBottom: SPACING.lg,
  },
  flatCard: {
    shadowOpacity: 0,
    elevation: 0,
  },
  emptyVisit: {
    paddingHorizontal: SPACING.card,
  },
  nextAppointmentCopy: {
    paddingHorizontal: SPACING.card,
  },
  nextAppointmentTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.fontSize.stat,
    lineHeight: 26,
  },
  nextAppointmentWhen: {
    marginTop: SPACING.xxs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.fontSize.md,
    lineHeight: TYPOGRAPHY.type.time.lineHeight,
  },
});
