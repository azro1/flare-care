import React, { useCallback, useState } from "react";
import { PixelRatio, View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { PAGE_EDGE_WASH } from "../lib/slateSage";
import { TODAY_M3_LAYOUT, todayMaterial3 } from "../lib/todayMaterial3";
import { useFlareColors } from "../theme";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { bottomTabBarHeight, bottomTabBarScrollInset, CARE_DATE_TILE, FLARE_FONT_SIZE, MIN_TAP_TARGET, TAB_BAR } from "../lib/layoutConstants";
import { FLARE_BUTTON_FONT_SIZE, PrimaryButton } from "../components/FlareButton";
import { cardSurfaceStyle } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { Brown_separator } from "../lib/brown_separator";
import { PageFooterWash } from "../components/PageFooterWash";
import { FLARE_FEATURE_LUCIDE, FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import {
  fetchAppointmentsForUser,
  findNextUpcomingAppointment,
  getAppointmentDateTime,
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

function visitDayChip(date: string | null | undefined): "Today" | "Tomorrow" | null {
  if (!date) return null;
  const ymd = date.slice(0, 10);
  const today = todayYmd();
  if (ymd === today) return "Today";
  if (ymd === addDaysToYmd(today, 1)) return "Tomorrow";
  return null;
}

function visitDateParts(date: string | null | undefined): { weekday: string; day: string; month: string; spoken: string } | null {
  if (!date) return null;
  const ymd = date.slice(0, 10);
  const parsed = new Date(`${ymd}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    weekday: parsed.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 3).toUpperCase(),
    day: String(parsed.getDate()),
    month: parsed.toLocaleDateString("en-GB", { month: "short" }).slice(0, 3).toUpperCase(),
    spoken: parsed.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
  };
}

function visitClock(time: string | null | undefined): string {
  const hm = time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  if (!hm) return "";
  const formatted = formatMedicationReminderTime(hm);
  return formatted === "Not set" ? "" : formatted.toLowerCase();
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

/** The saved card can outlive its visit (app reopened after the start time). Drop it so first paint matches the fetch. */
function savedCare(userId: string): { next: CareCardNext | null; upcoming: number; questions: number } | null {
  const saved = getCareCardSnapshot(userId);
  if (!saved?.next) return saved;
  const startMs = getAppointmentDateTime(saved.next)?.getTime();
  if (startMs != null && startMs >= Date.now()) return saved;
  if (saved.upcoming > 1) return null;
  return { ...saved, next: null, upcoming: 0, questions: 0 };
}

export function CareScreen({ user }: CareScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();
  const initialCare = savedCare(user.id) ?? careFromCaches(user.id);
  const [careReady, setCareReady] = useState(initialCare != null);
  const [nextAppointment, setNextAppointment] = useState<CareCardNext | null>(initialCare?.next ?? null);
  const [upcomingCount, setUpcomingCount] = useState(initialCare?.upcoming ?? 0);
  const initialSupplies = supplyDashboardSummaryFromKitListCache(user.id);
  const [suppliesSummary, setSuppliesSummary] = useState<SupplyDashboardSummary | null>(initialSupplies);
  const [suppliesReady, setSuppliesReady] = useState(initialSupplies != null);
  const m3 = todayMaterial3(colors.isDark);
  const visitLines = PixelRatio.getFontScale() > 1 ? 2 : 1;
  const rowDisc = {
    bareIcon: true as const,
    iconDisc: true as const,
    plain: true as const,
    showChevron: true as const,
    iconDiscFill: m3.primary,
    iconDiscIcon: m3.onPrimary,
    labelColor: m3.onSurface,
    labelFontFamily: TYPOGRAPHY.fontFamily.medium,
    labelFontWeight: TYPOGRAPHY.fontWeight.medium,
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
          <View style={[styles.visitCard, { backgroundColor: m3.surfaceContainerHighest }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={(() => {
                const typeName = nextAppointment.type?.trim() || "Appointment";
                const when = visitDayChip(nextAppointment.date);
                const whenWord = when === "Today" ? "today" : when === "Tomorrow" ? "tomorrow" : "";
                const parts = visitDateParts(nextAppointment.date);
                const clock = visitClock(nextAppointment.time);
                return [typeName, whenWord, parts?.spoken, clock ? `at ${clock}` : ""]
                  .filter((part): part is string => Boolean(part))
                  .join(", ")
                  .replace(", at ", " at ");
              })()}
              onPress={() => navigation.navigate("AppointmentDetail", { id: String(nextAppointment.id) })}
              style={styles.visitTop}
            >
              {visitDateParts(nextAppointment.date) ? (
                <View style={[styles.dateTile, { backgroundColor: m3.primary }]}>
                  <View style={styles.dateCaptionRow}>
                    <Text style={[styles.dateCaption, { color: m3.onPrimary }]}>
                      {visitDateParts(nextAppointment.date)?.weekday}
                    </Text>
                    <Text style={[styles.dateCaption, { color: m3.onPrimary }]}>
                      {visitDateParts(nextAppointment.date)?.month}
                    </Text>
                  </View>
                  <Text style={[styles.dateDay, { color: m3.onPrimary }]}>
                    {visitDateParts(nextAppointment.date)?.day}
                  </Text>
                </View>
              ) : null}
              <View style={styles.visitCopy}>
                <Text style={[styles.visitTitle, { color: m3.onSurface }]} numberOfLines={visitLines}>
                  {(() => {
                    const typeName = nextAppointment.type?.trim() || "Appointment";
                    const when = visitDayChip(nextAppointment.date);
                    if (when === "Today") return `${typeName} today`;
                    if (when === "Tomorrow") return `${typeName} tomorrow`;
                    return typeName;
                  })()}
                </Text>
                <Text style={[styles.visitSubtitle, { color: m3.onSurfaceVariant }]} numberOfLines={visitLines}>
                  {visitClock(nextAppointment.time)
                    ? `${visitClock(nextAppointment.time)} · You've got this!`
                    : "You've got this!"}
                </Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add questions for your doctor"
              hitSlop={{ top: 4, bottom: 4 }}
              onPress={() =>
                navigation.navigate("AppointmentDetail", { id: String(nextAppointment.id), addQuestion: true })
              }
              style={[styles.visitButton, { backgroundColor: m3.primary }]}
            >
              <View accessible={false} importantForAccessibility="no-hide-descendants">
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.add} size={16} color={m3.onPrimary} />
              </View>
              <Text style={[styles.visitButtonLabel, { color: m3.onPrimary }]}>Add questions for your doctor</Text>
            </Pressable>
          </View>
        ) : (
          <View
            pointerEvents={careReady ? "auto" : "none"}
            accessibilityElementsHidden={!careReady}
            importantForAccessibility={careReady ? "auto" : "no-hide-descendants"}
            style={[
              cardSurfaceStyle(colors, { padding: SPACING.xl }),
              styles.emptyAppointments,
              careReady ? null : styles.emptyAppointmentsHeld,
            ]}
          >
            <Text
              style={[
                type.sectionHeading,
                { color: m3.onSurface, fontSize: TYPOGRAPHY.fontSize.stat, lineHeight: 22 },
              ]}
            >
              No upcoming appointments
            </Text>
            <Text style={[type.body, styles.emptyAppointmentSupport, { color: m3.onSurfaceVariant }]}>
              Keep your care organised so you never miss an appointment.
            </Text>
            <View style={styles.emptyAppointmentAction}>
              <PrimaryButton
                title="Add appointment"
                fitContent
                noTopMargin
                evenPadding
                minHeight={MIN_TAP_TARGET}
                labelSize={FLARE_BUTTON_FONT_SIZE}
                labelFontFamily={TYPOGRAPHY.fontFamily.buttonBold}
                onPress={openAddAppointment}
              />
            </View>
          </View>
        )}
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
            careReady && nextAppointment
              ? undefined
              : careReady
                ? countLabel(upcomingCount, "upcoming", "upcoming")
                : " "
          }
          onPress={() => navigation.navigate("Appointments", { tab: "appointments" })}
        />
        <Brown_separator />
        <TrayRow
          {...rowDisc}
          icon={FLARE_FEATURE_LUCIDE.reports}
          label="Reports"
          sublabel="Share or email"
          onPress={() => navigation.navigate("Reports")}
        />
        <Brown_separator />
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
  emptyAppointmentsHeld: {
    opacity: 0,
  },
  visitCard: {
    marginBottom: SPACING.xl,
    borderRadius: TODAY_M3_LAYOUT.nextRadius,
    padding: SPACING.lg,
  },
  visitTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.lg,
  },
  dateTile: {
    width: CARE_DATE_TILE.width,
    height: CARE_DATE_TILE.height,
    borderRadius: RADIUS.tray,
    alignItems: "center",
    justifyContent: "center",
    gap: 2.5,
  },
  dateCaptionRow: {
    flexDirection: "row",
    gap: CARE_DATE_TILE.captionGap,
  },
  dateCaption: {
    fontFamily: TYPOGRAPHY.fontFamily.display,
    fontSize: TYPOGRAPHY.fontSize.xs,
    lineHeight: 16,
    letterSpacing: 0.96,
    includeFontPadding: false,
  },
  dateDay: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 26,
    lineHeight: 28,
    includeFontPadding: false,
  },
  visitCopy: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.xs,
  },
  visitTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.fontSize.stat,
    lineHeight: type.sectionHeading.lineHeight,
  },
  visitSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: FLARE_FONT_SIZE.subhead,
    lineHeight: 20,
  },
  visitButton: {
    marginTop: SPACING.lg,
    height: MIN_TAP_TARGET,
    borderRadius: RADIUS.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
  visitButtonLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
    lineHeight: 20,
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
});
