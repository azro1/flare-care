import React, { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { PAGE_EDGE_WASH } from "../lib/slateSage";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { bottomTabBarHeight, bottomTabBarScrollInset, CARE_DAY_CHIP, TAB_BAR } from "../lib/layoutConstants";
import { PrimaryButton } from "../components/FlareButton";
import { cardSurfaceStyle } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { PageFooterWash } from "../components/PageFooterWash";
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
import { todayYmd } from "../lib/bowelMovementShared";
import { addDaysToYmd } from "../lib/medicalSuppliesShared";
type CareScreenProps = {
  user: SessionUser;
};

function HeaderWash({ isDark }: { isDark: boolean }) {
  const top = isDark ? PAGE_EDGE_WASH.darkTop : PAGE_EDGE_WASH.lightTop;
  const id = isDark ? "careHeaderWashDark" : "careHeaderWashLight";
  return (
    <View pointerEvents="none" style={styles.headerWash}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={top} stopOpacity={1} />
            <Stop offset="1" stopColor={top} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

function visitWhenLine(row: CareCardNext): string {
  const date = row.date ? formatUkGreetingDate(row.date) : "";
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return [date, time && time !== "Not set" ? time : ""].filter((part) => part.length > 0).join(" · ");
}

function visitDayChip(date: string | null | undefined): "Today" | "Tomorrow" | null {
  if (!date) return null;
  const ymd = date.slice(0, 10);
  const today = todayYmd();
  if (ymd === today) return "Today";
  if (ymd === addDaysToYmd(today, 1)) return "Tomorrow";
  return null;
}

function countLabel(count: number, one: string, many: string): string {
  return count === 1 ? `1 ${one}` : `${count} ${many}`;
}

/** Today colours only the overdue word: error red, medium face. The rest of the line stays the support colour. */
function suppliesCareLine(summary: SupplyDashboardSummary | null, overdueColor: string): React.ReactNode {
  const line = supplyCareStatusLabel(summary);
  const match = /overdue/i.exec(line);
  if (!match || match.index == null) return line;
  const start = match.index;
  const end = start + match[0].length;
  return (
    <>
      {line.slice(0, start)}
      <Text style={{ color: overdueColor, fontFamily: TYPOGRAPHY.fontFamily.medium }}>{line.slice(start, end)}</Text>
      {line.slice(end)}
    </>
  );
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
  const m3 = todayMaterial3(colors.isDark);
  const visitWhen = nextAppointment ? visitWhenLine(nextAppointment) : "";
  const visitChip = nextAppointment ? visitDayChip(nextAppointment.date) : null;
  const rowDisc = {
    bareIcon: true as const,
    iconDisc: true as const,
    plain: true as const,
    showChevron: true as const,
    iconDiscFill: m3.primary,
    iconDiscIcon: m3.onPrimary,
    labelColor: m3.onSurface,
    labelFontFamily: TYPOGRAPHY.fontFamily.bold,
    labelFontWeight: "600" as const,
    sublabelFontSize: TYPOGRAPHY.fontSize.sm,
    style: styles.careRow,
  };

  const openAddAppointment = useCallback(() => {
    navigation.navigate("Appointments", { tab: "appointments", add: true });
  }, [navigation]);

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
    <View style={[styles.screen, { backgroundColor: colors.screenSolid }]}>
      <ScrollView
        style={[styles.scroll, { backgroundColor: "transparent" }]}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomTabBarScrollInset(insets.bottom) },
        ]}
      >
        <View style={styles.headerBand}>
          <HeaderWash isDark={colors.isDark} />
          <View style={[styles.headerBandContent, { paddingTop: insets.top + 6 }]}>
            <View style={styles.menuRow}>
              <HeaderOverflowMenu navigation={navigation} routeName="Care" edgePadding={0} compact />
            </View>
          </View>
        </View>

        <View style={styles.list}>
        {careReady && nextAppointment ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("AppointmentDetail", { id: String(nextAppointment.id) })}
            style={styles.nextAppointmentBlock}
          >
            <View style={styles.nextAppointmentTitleRow}>
              <Text style={[styles.nextAppointmentTitle, { color: m3.onSurface }]}>
                {nextAppointment.type?.trim() || "Appointment"}
              </Text>
              {visitChip ? (
                <View style={[styles.dayChip, { backgroundColor: m3.primary }]}>
                  <Text style={[styles.dayChipText, { color: m3.onPrimary }]}>{visitChip}</Text>
                </View>
              ) : null}
            </View>
            {visitWhen ? (
              <Text style={[styles.nextAppointmentWhen, { color: m3.onSurfaceVariant }]}>{visitWhen}</Text>
            ) : null}
          </Pressable>
        ) : careReady ? (
          <View style={[cardSurfaceStyle(colors, { padding: SPACING.lg + 2 }), styles.emptyAppointments]}>
            <Text
              style={[
                type.sectionHeading,
                { color: m3.onSurface, fontSize: TYPOGRAPHY.fontSize.stat, lineHeight: 26 },
              ]}
            >
              No upcoming appointments
            </Text>
            <Text style={[type.body, styles.emptyAppointmentSupport, { color: m3.onSurfaceVariant }]}>
              Enjoy the break. You can add one whenever you're ready.
            </Text>
            <View style={styles.emptyAppointmentAction}>
              <PrimaryButton
                title="Add appointment"
                fitContent
                noTopMargin
                evenPadding
                onPress={openAddAppointment}
              />
            </View>
          </View>
        ) : !careReady ? (
          <View style={styles.nextAppointmentBlock}>
            <Text style={[type.body, { color: m3.onSurfaceVariant }]}> </Text>
          </View>
        ) : null}
        <View style={[cardSurfaceStyle(colors, { padding: null }), styles.careListCard]}>
        {m3.metricsTopHighlight ? (
          <View
            pointerEvents="none"
            style={[styles.listHighlight, { backgroundColor: m3.metricsTopHighlight }]}
          />
        ) : null}
        <View style={styles.careListCardBody}>
        <TrayRow
          {...rowDisc}
          icon={FLARE_CHROME_LUCIDE.calendar}
          label="Appointments"
          sublabel={
            careReady && !nextAppointment ? countLabel(upcomingCount, "upcoming", "upcoming") : undefined
          }
          onPress={() => navigation.navigate("Appointments", { tab: "appointments" })}
        />
        <TrayRow
          {...rowDisc}
          icon={FLARE_FEATURE_LUCIDE.reports}
          label="Reports"
          sublabel="Share or email"
          onPress={() => navigation.navigate("Reports")}
        />
        <TrayRow
          {...rowDisc}
          icon={FLARE_FEATURE_LUCIDE.supplies}
          label="Supplies"
          sublabel={suppliesReady ? suppliesCareLine(suppliesSummary, m3.error) : " "}
          onPress={openSupplies}
        />
        </View>
        </View>
        </View>
      </ScrollView>
      <PageFooterWash
        isDark={colors.isDark}
        height={bottomTabBarHeight(insets.bottom) + TAB_BAR.height}
        washId={colors.isDark ? "careFooterWashDark" : "careFooterWashLight"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  careListCard: {
    marginBottom: SPACING.card,
  },
  listHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  careListCardBody: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  careRow: {
    paddingVertical: SPACING.card,
    paddingHorizontal: 0,
    marginVertical: 0,
    minHeight: 64,
    backgroundColor: "transparent",
  },
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    overflow: "visible",
    backgroundColor: "transparent",
  },
  scrollContent: {
    paddingTop: 0,
  },
  headerBand: {
    position: "relative",
  },
  headerBandContent: {
    paddingHorizontal: SPACING.screen,
  },
  list: {
    paddingHorizontal: SPACING.screen,
  },
  menuRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: SPACING.sm,
    zIndex: 1,
  },
  headerWash: {
    ...StyleSheet.absoluteFillObject,
  },
  nextAppointmentBlock: {
    marginBottom: SPACING.xl,
    backgroundColor: "transparent",
  },
  nextAppointmentTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  dayChip: {
    paddingHorizontal: CARE_DAY_CHIP.padH,
    paddingVertical: CARE_DAY_CHIP.padV,
    borderRadius: CARE_DAY_CHIP.padV + TYPOGRAPHY.type.meta.lineHeight / 2,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  emptyAppointments: {
    marginBottom: SPACING.xl,
  },
  emptyAppointmentSupport: {
    marginTop: 10,
  },
  emptyAppointmentAction: {
    marginTop: SPACING.md,
  },
  dayChipText: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: TYPOGRAPHY.type.meta.fontSize,
    lineHeight: TYPOGRAPHY.type.meta.lineHeight,
    includeFontPadding: false,
  },
  nextAppointmentTitle: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 22,
    lineHeight: 26,
  },
  nextAppointmentWhen: {
    marginTop: SPACING.xs + 2,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.fontSize.md,
    lineHeight: TYPOGRAPHY.type.time.lineHeight,
  },
});
