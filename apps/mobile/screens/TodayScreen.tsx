import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { TODAY_M3_LAYOUT, todayMaterial3 } from "../lib/todayMaterial3";
import { RADIUS, SPACING, TYPOGRAPHY, smallTextTracking } from "../designTokens";
import { SUPPLIES_SETUP_STEP_INTRO } from "./MedicalSuppliesSetupScreen";
import { type } from "../theme/typography";
import { FLARE_BUTTON_FONT_SIZE, PrimaryButton } from "../components/FlareButton";
import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { supabase, TABLES } from "../lib/supabase";
import { todayYmd } from "../lib/bowelMovementShared";
import {
  fetchMedicationsForUser,
  formatMedicationReminderTime,
  medicationClockLabel,
  medicationHasReminder,
  stillToDoMedication,
} from "../lib/medicationShared";
import { fetchHydrationTarget, getHydrationTargetSnapshot } from "../lib/hydrationShared";
import {
  fetchKitListEntries,
  getMedicalSupplyKitListCache,
  needsMedicalSuppliesSetup,
  nextDueSupplyKit,
  supplyDueListLabel,
  type KitListEntry,
} from "../lib/medicalSuppliesShared";
import {
  fetchAppointmentsForUser,
  getAppointmentsListCache,
  type AppointmentRow,
} from "../lib/appointmentShared";
import {
  getTodayStillSnapshot,
  saveTodayStillSnapshot,
  type TodayStillMed,
  type TodayStillSnapshot,
  type TodayStillSupply,
  type TodayStillVisit,
} from "../lib/todayStillCache";
import { findNearTermAppointment } from "../lib/todayPriorities";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import { formatUkCheckInDate } from "../lib/formatUkDate";
import {
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  GREETING_SCENE,
  INSTRUCTION_CARD_ICON_SIZE,
  MIN_TAP_TARGET,
  PLAIN_GREETING_CARD,
  TRACK_TILES,
  greetingPeriodForHour,
  type GreetingScenePeriod,
} from "../lib/layoutConstants";

type SessionUser = {
  id: string;
  displayName?: string | null;
};

type TodayScreenProps = {
  user: SessionUser;
};

function medFromLive(meds: Parameters<typeof stillToDoMedication>[0], taken: Set<string>): TodayStillMed | null {
  const still = stillToDoMedication(meds, taken);
  if (!still) return null;
  if (still.kind === "count") return still;
  return {
    kind: "medicine",
    id: still.med.id,
    name: still.med.name,
    timeOfDay: still.med.time_of_day,
    hasReminder: medicationHasReminder(still.med),
  };
}

function supplyFromEntry(entry: KitListEntry | null): TodayStillSupply | null {
  if (!entry || (entry.status !== "due" && entry.status !== "overdue")) return null;
  return {
    kitId: entry.kit.id,
    name: entry.kit.name,
    label: entry.status === "overdue" ? "Overdue" : supplyDueListLabel(entry.kit, entry.itemCount),
    status: entry.status,
  };
}

function visitFromRow(row: AppointmentRow | null): TodayStillVisit | null {
  if (!row) return null;
  return { id: row.id, type: row.type, date: row.date, time: row.time };
}

function greetingPeriodTitle(period: GreetingScenePeriod): string {
  if (period === "morning") return "Good morning";
  if (period === "afternoon") return "Good afternoon";
  if (period === "evening") return "Good evening";
  return "Good night";
}

function visitTime(row: TodayStillVisit): string | undefined {
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return time && time !== "Not set" ? time : undefined;
}

type TodayCounts = { day: string; medsTaken: number; medsTotal: number; hydration: number };
const todayCountsCache = new Map<string, TodayCounts>();

function peekTodayCounts(userId: string): TodayCounts | null {
  const cached = todayCountsCache.get(userId);
  if (!cached || cached.day !== todayYmd()) return null;
  return cached;
}

function storeTodayCounts(userId: string, counts: Omit<TodayCounts, "day">) {
  todayCountsCache.set(userId, { day: todayYmd(), ...counts });
}

function seedStill(userId: string): TodayStillSnapshot | null {
  const today = todayYmd();
  const saved = getTodayStillSnapshot(userId);
  if (saved) {
    const next = saved.day === today ? saved : { ...saved, day: today, med: null };
    return next.med || next.supply || next.visit ? next : null;
  }
  const supplies = getMedicalSupplyKitListCache(userId);
  const appointments = getAppointmentsListCache(userId);
  if (supplies === undefined && appointments === undefined) return null;
  const supply = supplies ? supplyFromEntry(nextDueSupplyKit(supplies)) : null;
  const visit = appointments ? visitFromRow(findNearTermAppointment(appointments, today)) : null;
  if (!supply && !visit) return null;
  return { userId, day: today, med: null, supply, visit };
}

export function TodayScreen({ user }: TodayScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const m3 = todayMaterial3(colors.isDark);
  const insets = useSafeAreaInsets();

  const greetingName = (user.displayName ?? "").trim().split(/\s+/)[0] ?? "";
  const cachedCounts = peekTodayCounts(user.id);
  const [medsTaken, setMedsTaken] = useState(cachedCounts?.medsTaken ?? 0);
  const [medsTotal, setMedsTotal] = useState(cachedCounts?.medsTotal ?? 0);
  const [hydration, setHydration] = useState(cachedCounts?.hydration ?? 0);
  const [hydrationTarget, setHydrationTarget] = useState(() => getHydrationTargetSnapshot(user.id));
  const [still, setStill] = useState<TodayStillSnapshot | null>(() => seedStill(user.id));
  const [stillOpen, setStillOpen] = useState(false);
  const [period, setPeriod] = useState<GreetingScenePeriod>(() =>
    greetingPeriodForHour(new Date().getHours()),
  );

  useEffect(() => {
    const refreshPeriod = () => {
      const next = greetingPeriodForHour(new Date().getHours());
      setPeriod((prev) => (prev === next ? prev : next));
    };
    const intervalId = setInterval(refreshPeriod, GREETING_SCENE.periodCheckIntervalMs);
    return () => clearInterval(intervalId);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const today = todayYmd();

      const saved = seedStill(user.id);
      let med = saved?.med ?? null;
      let supply = saved?.supply ?? null;
      let visit = saved?.visit ?? null;
      const publish = () => {
        if (cancelled) return;
        const next: TodayStillSnapshot = { userId: user.id, day: today, med, supply, visit };
        setStill(next.med || next.supply || next.visit ? next : null);
        void saveTodayStillSnapshot(next);
      };

      void (async () => {
        try {
          const [medsListRes, takenMedsRes, hydrationRes] = await Promise.all([
            fetchMedicationsForUser(user.id),
            supabase
              .from(TABLES.MEDICATION_TAKEN)
              .select("medication_id")
              .eq("user_id", user.id)
              .eq("taken_date", today),
            supabase
              .from(TABLES.DAILY_HYDRATION)
              .select("glasses")
              .eq("user_id", user.id)
              .eq("date", today)
              .maybeSingle(),
          ]);
          if (cancelled) return;
          if (takenMedsRes.error) throw takenMedsRes.error;
          if (hydrationRes.error) throw hydrationRes.error;
          const activeMeds = medsListRes.filter((m) => !m.paused && !m.archived);
          const takenSet = new Set((takenMedsRes.data ?? []).map((row) => String(row.medication_id)));
          const nextMedsTotal = activeMeds.length;
          const nextMedsTaken = activeMeds.filter((item) => takenSet.has(String(item.id))).length;
          const nextHydration = hydrationRes.data?.glasses ?? 0;
          storeTodayCounts(user.id, {
            medsTaken: nextMedsTaken,
            medsTotal: nextMedsTotal,
            hydration: nextHydration,
          });
          setMedsTotal(nextMedsTotal);
          setMedsTaken(nextMedsTaken);
          setHydration(nextHydration);
          med = medFromLive(activeMeds, takenSet);
          publish();
        } catch (error) {
          console.error("TodayScreen data fetch failed:", error);
        }
      })();

      void fetchKitListEntries(user.id)
        .then((entries) => {
          if (cancelled) return;
          supply = supplyFromEntry(nextDueSupplyKit(entries));
          publish();
        })
        .catch((error) => {
          console.error("TodayScreen supplies fetch failed:", error);
        });

      void fetchHydrationTarget(user.id).then((next) => {
        if (!cancelled) setHydrationTarget(next);
      });

      void fetchAppointmentsForUser(user.id)
        .then((rows) => {
          if (cancelled) return;
          visit = visitFromRow(findNearTermAppointment(rows, today));
          publish();
        })
        .catch((error) => {
          console.error("TodayScreen appointments fetch failed:", error);
        });

      return () => {
        cancelled = true;
      };
    }, [user.id]),
  );


  const stillMed = still?.med ?? null;
  const stillSupply = still?.supply ?? null;
  const stillVisit = still?.visit ?? null;
  const visitToday = Boolean(stillVisit?.date && stillVisit.date.slice(0, 10) === todayYmd());
  const stillItems: {
    key: string;
    label: string;
    when: string;
    value?: string;
    valueColor: string;
    valueFontFamily: string;
    showBell?: boolean;
  }[] = [];
  if (stillMed?.kind === "medicine") {
    stillItems.push({
      key: `med-${stillMed.id}`,
      when: "Today",
      label: `Take ${stillMed.name}`,
      showBell: stillMed.hasReminder === true,
      value: medicationClockLabel(stillMed.timeOfDay) ?? undefined,
      valueColor: m3.onPrimary,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
    });
  } else if (stillMed?.kind === "count") {
    stillItems.push({
      key: "med-count",
      when: "Today",
      label: stillMed.count === 1 ? "1 med not taken" : `${stillMed.count} meds not taken`,
      valueColor: m3.onPrimary,
      valueFontFamily: TYPOGRAPHY.fontFamily.regular,
    });
  }
  if (stillSupply) {
    const overdue = stillSupply.status === "overdue";
    stillItems.push({
      key: `supply-${stillSupply.kitId}`,
      when: "Today",
      label: stillSupply.name,
      value: stillSupply.label,
      valueColor: overdue ? m3.onPrimaryError : m3.onPrimary,
      valueFontFamily: overdue || colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
    });
  }
  if (stillVisit) {
    stillItems.push({
      key: `visit-${stillVisit.id}`,
      when: visitToday ? "Today" : "Tomorrow",
      label: stillVisit.type?.trim() || "Appointment",
      value: visitTime(stillVisit),
      valueColor: m3.onPrimary,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
    });
  }
  const nextItem = stillItems[0];
  const quietItems = stillItems.slice(1);

  return (
    <View style={[styles.screen, { backgroundColor: m3.surface }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <View style={styles.headerBand}>
          <View style={[styles.headerBandContent, { paddingTop: insets.top + 6 }]}>
        <View style={styles.menuRow}>
          <HeaderOverflowMenu
            navigation={navigation}
            routeName="Today"
            edgePadding={0}
            compact
            iconColor={m3.onSurface}
          />
        </View>
          </View>
        </View>

        <View style={styles.pageBody}>
        <View style={styles.headerBlock}>
          <Text
            style={[
              styles.greetingDate,
              {
                color: m3.onSurfaceVariant,
                fontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
                fontSize: TYPOGRAPHY.type.label.fontSize,
                lineHeight: TYPOGRAPHY.type.label.lineHeight,
                letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.label.fontSize),
              },
            ]}
            numberOfLines={1}
          >
            {formatUkCheckInDate()}
          </Text>
          <Text
            style={[
              styles.greetingTitle,
              type.greeting,
              { color: m3.onSurface },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            {greetingName ? `${greetingPeriodTitle(period)}, ${greetingName}` : greetingPeriodTitle(period)}
          </Text>
        </View>
        {stillMed || stillSupply || stillVisit ? (
          <View style={[styles.stillCard, { backgroundColor: m3.primary }]}>
            <View style={styles.stillHeaderRow}>
              <Text
                style={{
                  flex: 1,
                  color: m3.onPrimary,
                  fontFamily: TYPOGRAPHY.fontFamily.semibold,
                  fontSize: FLARE_FONT_SIZE.sectionTitle,
                  lineHeight: 26,
                }}
              >
                Still to do
              </Text>
              {quietItems.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={stillOpen ? "Hide other items" : `Show ${quietItems.length} more`}
                  accessibilityState={{ expanded: stillOpen }}
                  hitSlop={(MIN_TAP_TARGET - INSTRUCTION_CARD_ICON_SIZE) / 2}
                  onPress={() => setStillOpen((open) => !open)}
                >
                  <FlareLucideIcon
                    icon={stillOpen ? FLARE_CHROME_LUCIDE.up : FLARE_CHROME_LUCIDE.down}
                    size={INSTRUCTION_CARD_ICON_SIZE}
                    color={m3.onPrimary}
                    strokeWidth={FLARE_LUCIDE_STROKE}
                  />
                </Pressable>
              ) : null}
            </View>

            {nextItem ? (
              <View>
                <View style={[styles.heroBand, { backgroundColor: m3.heroBand }]}>
                <Text
                  style={[
                    styles.timelineWhen,
                    {
                      color: m3.onPrimary,
                      fontFamily: TYPOGRAPHY.fontFamily.regular,
                      fontSize: TYPOGRAPHY.type.caption.fontSize,
                      lineHeight: TYPOGRAPHY.type.caption.lineHeight,
                    },
                  ]}
                >
                  {nextItem.when}
                </Text>
                <View style={styles.timelineTitleRow}>
                  <Text style={[type.row, styles.timelineLabel, styles.heroTitle, { color: m3.onPrimary }]} numberOfLines={1}>
                    {nextItem.label}
                  </Text>
                  {nextItem.value ? (
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.timelineValue,
                        {
                          color: nextItem.valueColor,
                          fontFamily: nextItem.valueFontFamily,
                          fontSize: TYPOGRAPHY.type.time.fontSize,
                          lineHeight: TYPOGRAPHY.type.time.lineHeight,
                          letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.time.fontSize),
                        },
                      ]}
                    >
                      {nextItem.value}
                    </Text>
                  ) : null}
                </View>
                </View>
                {stillOpen && quietItems.length > 0 ? (
              <View style={styles.quietList}>
                {quietItems.map((item) => (
                  <View key={item.key} style={styles.quietRow}>
                    <Text
                      style={[
                        styles.timelineWhen,
                        {
                          color: m3.onPrimary,
                          fontFamily: TYPOGRAPHY.fontFamily.regular,
                          fontSize: TYPOGRAPHY.type.caption.fontSize,
                          lineHeight: TYPOGRAPHY.type.caption.lineHeight,
                        },
                      ]}
                    >
                      {item.when}
                    </Text>
                    <View style={styles.timelineTitleRow}>
                      <Text style={[type.row, styles.timelineLabel, { color: m3.onPrimary, fontFamily: TYPOGRAPHY.fontFamily.heroTitle }]} numberOfLines={1}>
                        {item.label}
                      </Text>
                      {item.value ? (
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.timelineValue,
                            {
                              color: item.valueColor,
                              fontFamily: item.valueFontFamily,
                              fontSize: TYPOGRAPHY.type.time.fontSize,
                              lineHeight: TYPOGRAPHY.type.time.lineHeight,
                              letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.time.fontSize),
                            },
                          ]}
                        >
                          {item.value}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : (
          <View
            style={[
              styles.stillEmptyCard,
              { backgroundColor: m3.surfaceContainerHighest, padding: TODAY_M3_LAYOUT.cardPad, paddingTop: 17, borderRadius: TODAY_M3_LAYOUT.metricsRadius },
            ]}
          >
            <Text
              style={[
                type.sectionHeading,
                {
                  color: m3.onSurface,
                  fontSize: TYPOGRAPHY.fontSize.stat,
                  lineHeight: 24,
                },
              ]}
            >
              You’re good!
            </Text>
            <Text style={[type.body, { color: m3.onSurfaceVariant }]}>
              There are no due medications, supplies, or upcoming appointments right now.
            </Text>
            <PrimaryButton
              title="Add a supply"
              fitContent
              noTopMargin
              evenPadding
              minHeight={MIN_TAP_TARGET}
              labelSize={FLARE_BUTTON_FONT_SIZE}
              labelFontFamily={TYPOGRAPHY.fontFamily.buttonBold}
              onPress={() => {
                const cached = getMedicalSupplyKitListCache(user.id);
                if (cached == null || needsMedicalSuppliesSetup(cached.length)) {
                  navigation.navigate("MedicalSuppliesSetup", { startStep: SUPPLIES_SETUP_STEP_INTRO });
                  return;
                }
                navigation.navigate("MedicalSupplies");
              }}
            />
          </View>
        )}
        <View
          style={[
            styles.metricsBar,
            {
              backgroundColor: m3.surfaceContainerHighest,
              shadowColor: m3.metricsShadow.shadowColor,
              shadowOpacity: m3.metricsShadow.shadowOpacity,
              shadowRadius: m3.metricsShadow.shadowRadius,
              shadowOffset: m3.metricsShadow.shadowOffset,
              elevation: m3.metricsShadow.elevation,
            },
          ]}
        >
          {m3.metricsTopHighlight ? (
            <View pointerEvents="none" style={[styles.metricsHighlight, { backgroundColor: m3.metricsTopHighlight }]} />
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Meds, ${medsTaken} of ${medsTotal}, taken today`}
            onPress={() => navigation.navigate("Meds")}
            style={styles.metricsCell}
          >
            <View style={styles.metricsCountRow}>
              <View style={[styles.metricsDisc, { backgroundColor: m3.primary }]}>
                <FlareLucideIcon
                  icon={FLARE_FEATURE_LUCIDE.meds}
                  size={TRACK_TILES.iconSize}
                  color={m3.onPrimary}
                  strokeWidth={FLARE_LUCIDE_STROKE}
                />
              </View>
              <View style={styles.metricsValueRow}>
                <Text style={[styles.metricsValue, { color: m3.onSurface, fontFamily: TYPOGRAPHY.fontFamily.display }]}>
                  {medsTaken}
                </Text>
                <Text style={[styles.metricsTotal, { color: m3.goal, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                  /{medsTotal}
                </Text>
              </View>
            </View>
            <Text style={[styles.metricsLabel, { color: m3.onSurface }]}>Meds</Text>
            <Text
              style={[
                styles.metricsCaption,
                {
                  color: m3.onSurfaceVariant,
                  letterSpacing: smallTextTracking(colors.isDark, type.meta.fontSize),
                },
              ]}
            >
              taken today
            </Text>
          </Pressable>
          <View pointerEvents="none" style={[styles.metricsDivider, { backgroundColor: m3.outlineVariant }]} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Water, ${hydration} of ${hydrationTarget}, cups today`}
            onPress={() => navigation.navigate("Hydration")}
            style={styles.metricsCell}
          >
            <View style={styles.metricsCountRow}>
              <View style={[styles.metricsDisc, { backgroundColor: m3.primary }]}>
                <FlareLucideIcon
                  icon={FLARE_FEATURE_LUCIDE.hydration}
                  size={TRACK_TILES.iconSize}
                  color={m3.onPrimary}
                  strokeWidth={FLARE_LUCIDE_STROKE}
                />
              </View>
              <View style={styles.metricsValueRow}>
                <Text style={[styles.metricsValue, { color: m3.onSurface, fontFamily: TYPOGRAPHY.fontFamily.display }]}>
                  {hydration}
                </Text>
                <Text style={[styles.metricsTotal, { color: m3.goal, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                  /{hydrationTarget}
                </Text>
              </View>
            </View>
            <Text style={[styles.metricsLabel, { color: m3.onSurface }]}>Water</Text>
            <Text
              style={[
                styles.metricsCaption,
                {
                  color: m3.onSurfaceVariant,
                  letterSpacing: smallTextTracking(colors.isDark, type.meta.fontSize),
                },
              ]}
            >
              cups today
            </Text>
          </Pressable>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  menuRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: SPACING.sm,
  },
  hiName: {
    flexShrink: 1,
    paddingRight: SPACING.sm,
  },
  greetingGlow: {
    position: "absolute",
    left: SPACING.md,
    right: SPACING.md,
    top: SPACING.lg,
    bottom: SPACING.xs,
  },
  greetingCard: {
    justifyContent: "flex-start",
    overflow: "visible",
    zIndex: 1,
  },
  headerBlock: {
    gap: SPACING.xs,
  },
  greetingTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    minHeight: 24,
  },
  greetingDate: {
    flexShrink: 1,
  },
  greetingTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    height: type.greeting.lineHeight,
  },
  greetingTitle: {},
  greetingWeather: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    gap: SPACING.xs,
    height: TODAY_M3_LAYOUT.weatherChipHeight,
    paddingHorizontal: TODAY_M3_LAYOUT.weatherChipPadH,
    borderRadius: TODAY_M3_LAYOUT.weatherChipRadius,
    backgroundColor: "transparent",
  },
  greetingTemp: {},
  greetingMascot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 80,
    height: 92,
    opacity: PLAIN_GREETING_CARD.mascotOpacity,
  },
  greetingEncourage: {},
  stillCard: {
    marginTop: TODAY_M3_LAYOUT.greetingToStillCard,
    borderRadius: TODAY_M3_LAYOUT.nextRadius,
    padding: TODAY_M3_LAYOUT.cardPad,
  },
  stillHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: TODAY_M3_LAYOUT.stillHeadingToCard,
    gap: SPACING.sm,
  },
  nextWhenRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs + 2,
  },
  nextTime: {
    marginTop: TODAY_M3_LAYOUT.textGap,
  },
  quietList: {
    marginTop: TODAY_M3_LAYOUT.cardToQuietRow,
    gap: TODAY_M3_LAYOUT.rowGap,
  },
  quietRow: {},
  stillEmptyCard: {
    marginTop: TODAY_M3_LAYOUT.greetingToStillCard,
    marginBottom: 0,
    gap: 10,
    backgroundColor: "transparent",
  },
  timelineWhen: {
    marginBottom: TODAY_M3_LAYOUT.whenGap,
  },
  timelineTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroBand: {
    borderRadius: RADIUS.taskRow,
    marginHorizontal: SPACING.screen - TODAY_M3_LAYOUT.cardPad,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  heroTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.heroTitle,
    fontSize: 22,
    lineHeight: 30,
  },
  timelineLabel: {
    flex: 1,
    minWidth: 0,
  },
  timelineValue: {
    marginLeft: SPACING.md,
    flexShrink: 1,
    fontVariant: ["tabular-nums"],
  },
  metricsBar: {
    flexDirection: "row",
    alignItems: "stretch",
    marginTop: TODAY_M3_LAYOUT.stillCardToMetrics,
    borderRadius: TODAY_M3_LAYOUT.metricsRadius,
    overflow: "hidden",
  },
  metricsHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  metricsCell: {
    flex: 1,
    padding: TODAY_M3_LAYOUT.cardPad,
    gap: TODAY_M3_LAYOUT.textGap,
  },
  metricsCountRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  metricsDisc: {
    width: TODAY_M3_LAYOUT.disc,
    height: TODAY_M3_LAYOUT.disc,
    borderRadius: TODAY_M3_LAYOUT.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  metricsValueRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginLeft: TODAY_M3_LAYOUT.discGap,
  },
  metricsValue: {
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: 0,
    includeFontPadding: false,
    fontVariant: ["tabular-nums"],
  },
  metricsTotal: {
    fontSize: 18,
    lineHeight: 22,
    marginLeft: 1,
    marginTop: 26,
    includeFontPadding: false,
    fontVariant: ["tabular-nums"],
  },
  metricsLabel: {
    marginTop: TODAY_M3_LAYOUT.rowGap - TODAY_M3_LAYOUT.textGap,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: type.row.fontSize,
    lineHeight: type.row.lineHeight,
  },
  metricsCaption: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: type.meta.fontSize,
    lineHeight: type.meta.lineHeight,
  },
  metricsDivider: {
    width: 1,
    marginVertical: TODAY_M3_LAYOUT.cardPad,
  },
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    overflow: "visible",
  },
  scrollContent: {
    paddingTop: 0,
    overflow: "visible",
  },
  headerBand: {
    position: "relative",
  },
  headerBandContent: {
    paddingHorizontal: SPACING.screen,
  },
  pageBody: {
    paddingHorizontal: SPACING.screen,
  },
});
