import React, { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet, Linking } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { TODAY_M3_LAYOUT, todayMaterial3 } from "../lib/todayMaterial3";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { VerticalGradientFill } from "../components/VerticalGradientFill";
import { bottomTabBarHeight, bottomTabBarScrollInset, CARE_NEXT_CARD, FLARE_FONT_SIZE, FLARE_LINE_HEIGHT, TAB_BAR } from "../lib/layoutConstants";
import { cardSurfaceStyle } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { Brown_separator } from "../lib/brown_separator";
import { PageFooterWash } from "../components/PageFooterWash";
import { FLARE_FEATURE_LUCIDE, FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

function visitDayChip(date: string | null | undefined): "Today" | "Tomorrow" | null {
  if (!date) return null;
  const ymd = date.slice(0, 10);
  const today = todayYmd();
  if (ymd === today) return "Today";
  if (ymd === addDaysToYmd(today, 1)) return "Tomorrow";
  return null;
}

function visitDateParts(date: string | null | undefined): { weekday: string; day: string; month: string; short: string; spoken: string } | null {
  if (!date) return null;
  const ymd = date.slice(0, 10);
  const parsed = new Date(`${ymd}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    weekday: parsed.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 3).toUpperCase(),
    day: String(parsed.getDate()),
    month: parsed.toLocaleDateString("en-GB", { month: "short" }).slice(0, 3).toUpperCase(),
    short: `${parsed.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 3)} ${parsed.getDate()} ${parsed
      .toLocaleDateString("en-GB", { month: "short" })
      .slice(0, 3)}`,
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
        <View style={styles.list}>
        {(() => {
          const visit = careReady ? nextAppointment : null;
          const typeRaw = visit?.type?.trim() ?? "";
          const typeName = typeRaw || "Appointment";
          const when = visit ? visitDayChip(visit.date) : null;
          const parts = visit ? visitDateParts(visit.date) : null;
          const dayLabel = when ?? parts?.short ?? "";
          const clock = visit ? visitClock(visit.time) : "";
          const whenLine = clock && dayLabel ? `${dayLabel} at ${clock}` : dayLabel || clock;
          const place = visit?.location?.trim() || "";
          const spokenWhen = [dayLabel, clock ? `at ${clock}` : ""].filter(Boolean).join(" ");
          const bandLabel = ["Next appointment", typeName, spokenWhen, place].filter(Boolean).join(", ");
          const buttonLabel = visit ? "Add questions for your doctor" : "Add appointment";
          return (
            <View
              pointerEvents={careReady ? "auto" : "none"}
              accessibilityElementsHidden={!careReady}
              importantForAccessibility={careReady ? "auto" : "no-hide-descendants"}
              style={[
                styles.nextCard,
                visit ? styles.nextCardBooked : styles.nextCardEmpty,
                { backgroundColor: visit && !colors.isDark ? "transparent" : m3.slabGradient ? "transparent" : m3.slab },
                careReady ? null : styles.emptyAppointmentsHeld,
              ]}
            >
              {visit && !colors.isDark ? (
                <VerticalGradientFill
                  colors={CARE_NEXT_CARD.lightCardGradient}
                  radius={TODAY_M3_LAYOUT.nextRadius}
                  idKey="care-next"
                />
              ) : m3.slabGradient ? (
                <VerticalGradientFill
                  colors={m3.slabGradient}
                  radius={visit ? TODAY_M3_LAYOUT.nextRadius : CARE_NEXT_CARD.radius}
                  idKey="care-next"
                />
              ) : null}
              {visit ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={bandLabel}
                  onPress={() => navigation.navigate("AppointmentDetail", { id: String(visit.id) })}
                  style={[
                    styles.nextBand,
                    styles.nextBandBooked,
                    {
                      backgroundColor: colors.isDark ? m3.heroBand : "transparent",
                      overflow: colors.isDark ? undefined : "hidden",
                    },
                  ]}
                >
                  {colors.isDark ? null : (
                    <VerticalGradientFill
                      colors={CARE_NEXT_CARD.lightBandGradient}
                      radius={CARE_NEXT_CARD.bandRadius}
                      idKey="care-next-band"
                    />
                  )}
                  <Text
                    style={[
                      styles.nextTitle,
                      { color: colors.isDark ? m3.onSlab : CARE_NEXT_CARD.lightEyebrow },
                      colors.isDark ? null : styles.nextTitleLight,
                    ]}
                  >
                    Next appointment
                  </Text>
                  {whenLine ? (
                    <Text
                      style={[styles.nextWhen, { color: colors.isDark ? m3.onSlab : CARE_NEXT_CARD.lightWhen }]}
                      numberOfLines={1}
                    >
                      {whenLine}
                    </Text>
                  ) : null}
                  {typeRaw ? (
                    <Text
                      style={[
                        styles.nextWhere,
                        styles.nextPlaceLine,
                        styles.nextNameLine,
                        !place ? styles.nextNameLineLast : null,
                        {
                          color: colors.isDark ? m3.onSlab : CARE_NEXT_CARD.lightName,
                          fontWeight: TYPOGRAPHY.fontWeight.regular,
                          fontSize: FLARE_FONT_SIZE.subhead,
                        },
                      ]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {typeRaw}
                    </Text>
                  ) : null}
                  {place ? (
                    <View style={[styles.nextWhereRow, typeRaw ? styles.nextWhereRowAfterName : null]}>
                      <View accessible={false} importantForAccessibility="no-hide-descendants">
                        <FlareLucideIcon
                          icon={FLARE_CHROME_LUCIDE.mapPin}
                          size={CARE_NEXT_CARD.pinSize}
                          color={m3.onSlab}
                          strokeWidth={CARE_NEXT_CARD.buttonIconStroke}
                        />
                      </View>
                      <Pressable
                        accessibilityRole="link"
                        accessibilityLabel={`Open ${place} in Google Maps`}
                        hitSlop={colors.isDark ? undefined : { top: CARE_NEXT_CARD.placeHitSlop, bottom: CARE_NEXT_CARD.placeHitSlop }}
                        onPress={() => {
                          Linking.openURL(
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`,
                          ).catch(() => {});
                        }}
                        style={styles.nextPlaceLink}
                      >
                        <Text
                          style={[
                            styles.nextWhere,
                            styles.nextPlaceLine,
                            {
                              color: colors.isDark ? m3.onSlab : CARE_NEXT_CARD.lightPlace,
                              fontFamily: TYPOGRAPHY.fontFamily.medium,
                              fontWeight: TYPOGRAPHY.fontWeight.medium,
                              fontSize: TYPOGRAPHY.fontSize.sm,
                            },
                          ]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {place}
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </Pressable>
              ) : (
                <View style={[styles.nextBand, styles.nextBandFlush, styles.nextBandEmpty, { backgroundColor: m3.heroBand }]}>
                  <Text style={[styles.nextEmptyTitle, { color: m3.onSlab }]} numberOfLines={2}>
                    No appointments
                  </Text>
                  <Text style={[styles.nextWhere, { color: m3.onSlab }]} numberOfLines={2}>
                    Keep your care organised so you never miss a visit.
                  </Text>
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={buttonLabel}
                hitSlop={{ top: CARE_NEXT_CARD.buttonHitSlop, bottom: CARE_NEXT_CARD.buttonHitSlop }}
                onPress={() =>
                  visit
                    ? navigation.navigate("AppointmentDetail", { id: String(visit.id), addQuestion: true })
                    : openAddAppointment()
                }
                style={[
                  styles.nextButton,
                  visit ? styles.nextButtonBooked : [styles.nextButtonEmpty, styles.nextButtonBooked],
                  {
                    backgroundColor:
                      visit && colors.isDark
                        ? "#C8C8B0"
                        : !visit && colors.isDark
                          ? "#C8C8B0"
                          : colors.isDark
                            ? m3.surface
                            : m3.slabButton,
                  },
                ]}
              >
                {({ pressed }) => (
                  <>
                    {pressed ? (
                      <View
                        pointerEvents="none"
                        style={[StyleSheet.absoluteFill, { backgroundColor: m3.slabButtonPressed }]}
                      />
                    ) : null}
                    <View accessible={false} importantForAccessibility="no-hide-descendants">
                      <FlareLucideIcon
                        icon={FLARE_CHROME_LUCIDE.add}
                        size={CARE_NEXT_CARD.buttonIconSize}
                        color={m3.onSlabButton}
                        strokeWidth={CARE_NEXT_CARD.buttonIconStroke}
                      />
                    </View>
                    <Text
                      style={[
                        visit ? styles.nextButtonLabelBooked : styles.nextButtonLabelBooked,
                        {
                          color:
                            visit && colors.isDark
                              ? m3.onSlabButton
                              : !visit
                                ? m3.onSlabButton
                                : colors.isDark
                                  ? m3.onSurface
                                  : m3.onSlabButton,
                        },
                      ]}
                    >
                      {buttonLabel}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          );
        })()}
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
  nextCard: {
    marginBottom: SPACING.xl,
    borderRadius: CARE_NEXT_CARD.radius,
    overflow: "hidden",
    padding: TODAY_M3_LAYOUT.cardPad,
  },
  nextCardBooked: {
    paddingTop: SPACING.card,
    paddingBottom: SPACING.card,
    paddingHorizontal: SPACING.card,
    borderRadius: TODAY_M3_LAYOUT.nextRadius,
  },
  nextCardEmpty: {
    paddingTop: SPACING.card,
    paddingBottom: SPACING.card,
    paddingHorizontal: SPACING.card,
  },
  nextTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.buttonBold,
    fontSize: 10,
    lineHeight: FLARE_LINE_HEIGHT.muted,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    opacity: 0.74,
    marginBottom: 0,
  },
  nextTitleLight: {
    opacity: 1,
  },
  nextBandFlush: {
    marginTop: 0,
  },
  nextBandEmpty: {
    marginTop: 0,
    marginHorizontal: 0,
    padding: SPACING.screen,
    minHeight: CARE_NEXT_CARD.bandHeight,
  },
  nextBand: {
    marginTop: CARE_NEXT_CARD.sectionGap,
    borderRadius: CARE_NEXT_CARD.bandRadius,
    marginHorizontal: SPACING.screen - TODAY_M3_LAYOUT.cardPad,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  nextBandBooked: {
    marginTop: 0,
    marginHorizontal: 0,
    borderRadius: CARE_NEXT_CARD.bandRadius,
    paddingTop: CARE_NEXT_CARD.bandPadTop,
    paddingBottom: CARE_NEXT_CARD.bandPadBottom,
    paddingHorizontal: CARE_NEXT_CARD.bandPadH,
  },
  nextWhen: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: CARE_NEXT_CARD.whenSize,
    lineHeight: 24,
    marginTop: SPACING.sm,
    marginBottom: 0,
  },
  nextEmptyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: CARE_NEXT_CARD.emptyTitleSize,
    lineHeight: CARE_NEXT_CARD.whenLine,
    marginBottom: CARE_NEXT_CARD.whenToWhere,
  },
  nextNameLine: {
    alignSelf: "stretch",
    marginTop: CARE_NEXT_CARD.whenToName,
  },
  nextNameLineLast: {
    marginBottom: -3,
  },
  nextWhereRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    marginTop: SPACING.sm,
    marginBottom: -3,
    gap: 5,
  },
  nextWhereRowAfterName: {
    marginTop: CARE_NEXT_CARD.nameToPlace,
  },
  nextPlaceLink: {
    flex: 1,
    minWidth: 0,
  },
  nextWhere: {
    flexShrink: 1,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: CARE_NEXT_CARD.whereSize,
    lineHeight: CARE_NEXT_CARD.whereLine,
  },
  nextPlaceLine: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  nextButton: {
    marginTop: CARE_NEXT_CARD.sectionGap,
    marginHorizontal: SPACING.screen - TODAY_M3_LAYOUT.cardPad,
    minHeight: CARE_NEXT_CARD.buttonHeight,
    borderRadius: CARE_NEXT_CARD.buttonRadius,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: CARE_NEXT_CARD.buttonGap,
  },
  nextButtonBooked: {
    marginTop: 11,
    marginHorizontal: 0,
    height: CARE_NEXT_CARD.buttonHeight,
  },
  nextButtonEmpty: {
    marginTop: 11,
    marginHorizontal: 0,
    marginBottom: 0,
  },
  nextButtonLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: CARE_NEXT_CARD.buttonLabelSize,
    lineHeight: CARE_NEXT_CARD.buttonLabelLine,
  },
  nextButtonLabelBooked: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 14.5,
    lineHeight: 22,
  },
});
