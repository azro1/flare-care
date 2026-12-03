import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Image } from "expo-image";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import {
  CARE_EMPHASIS,
  PAGE_EDGE_WASH,
  SLATE_SAGE,
  SLATE_SAGE_LIGHT,
  SLATE_SAGE_OVERDUE_STRIPE,
  SLATE_SAGE_OVERDUE_STRIPE_LIGHT,
} from "../lib/slateSage";
import { SPACING, DIMENSIONS, RADIUS, TYPOGRAPHY, smallTextTracking } from "../designTokens";
import { SUPPLIES_SETUP_STEP_INTRO } from "./MedicalSuppliesSetupScreen";
import { type } from "../theme/typography";
import { PrimaryButton } from "../components/FlareButton";
import { cardSurfaceStyle } from "../components/MidnightLagoonCard";
import { FillStatTile, MEDS_CREST_STROKE } from "../components/MidnightLagoonWeekHeatTile";
import { PageFooterWash } from "../components/PageFooterWash";
import { supabase, TABLES } from "../lib/supabase";
import { todayYmd } from "../lib/bowelMovementShared";
import {
  fetchMedicationsForUser,
  formatMedicationReminderTime,
  medicationClockLabel,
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
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import { formatUkCheckInDate } from "../lib/formatUkDate";
import { getGreetingLine, peekGreetingLine } from "../lib/greetingLine";
import { fetchWeatherMeta, getCachedWeather, storeWeatherOnSnapshot, type WeatherMeta } from "../lib/weatherShared";
import { FlareLucideIcon, owmIconIdToLucide } from "../lib/flareLucideIcons";

/** Same pulse mark as the landing. The file is the wave. */
const PULSE_LOGO = require("../assets/putty logo/pulse.png");
const PULSE_FILE = { width: 436, height: 237 } as const;
const PULSE_WAVE_DP = 80;
const PULSE_WAVE_SCALE = PULSE_WAVE_DP / PULSE_FILE.height;
import {
  FLARE_FONT_FAMILY,
  GREETING_SCENE,
  PLAIN_GREETING_CARD,
  TAB_BAR,
  bottomTabBarHeight,
  greetingPeriodForHour,
  type GreetingScenePeriod,
} from "../lib/layoutConstants";

type TodayScreenProps = {
  user: SessionUser;
};

function medFromLive(meds: Parameters<typeof stillToDoMedication>[0], taken: Set<string>): TodayStillMed | null {
  const still = stillToDoMedication(meds, taken);
  if (!still) return null;
  if (still.kind === "count") return still;
  return { kind: "medicine", id: still.med.id, name: still.med.name, timeOfDay: still.med.time_of_day };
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

function HeaderWash({ isDark }: { isDark: boolean }) {
  const top = isDark ? PAGE_EDGE_WASH.darkTop : PAGE_EDGE_WASH.lightTop;
  const id = isDark ? "todayHeaderWashDark" : "todayHeaderWashLight";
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

export function TodayScreen({ user }: TodayScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();

  const greetingName = (user.displayName ?? "").trim().split(/\s+/)[0] ?? "";
  const cachedCounts = peekTodayCounts(user.id);
  const [medsTaken, setMedsTaken] = useState(cachedCounts?.medsTaken ?? 0);
  const [medsTotal, setMedsTotal] = useState(cachedCounts?.medsTotal ?? 0);
  const [hydration, setHydration] = useState(cachedCounts?.hydration ?? 0);
  const [hydrationTarget, setHydrationTarget] = useState(() => getHydrationTargetSnapshot(user.id));
  const [still, setStill] = useState<TodayStillSnapshot | null>(() => seedStill(user.id));
  const [period, setPeriod] = useState<GreetingScenePeriod>(() =>
    greetingPeriodForHour(new Date().getHours()),
  );
  const [encourageLine, setEncourageLine] = useState(() => peekGreetingLine(user.id) ?? "");
  const [weather, setWeather] = useState<WeatherMeta | null>(() => getCachedWeather(user.id));

  useEffect(() => {
    const refreshPeriod = () => {
      const next = greetingPeriodForHour(new Date().getHours());
      setPeriod((prev) => (prev === next ? prev : next));
    };
    const intervalId = setInterval(refreshPeriod, GREETING_SCENE.periodCheckIntervalMs);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getGreetingLine(user.id, period).then((next) => {
      if (!cancelled) setEncourageLine(next);
    });
    return () => {
      cancelled = true;
    };
  }, [user.id, period]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void fetchWeatherMeta().then((meta) => {
        if (cancelled || !meta) return;
        setWeather(meta);
        storeWeatherOnSnapshot(user.id, meta);
      });
      return () => {
        cancelled = true;
      };
    }, [user.id]),
  );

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
  const todayLeft = (stillMed ? 1 : 0) + (stillSupply ? 1 : 0) + (visitToday ? 1 : 0);
  const medsRatio = medsTotal > 0 ? medsTaken / medsTotal : 0;
  const timelineTrack = colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.stillTrack;
  const timelineMark = colors.progressFill;
  const railColor = (fromWhen: string, toWhen: string) =>
    fromWhen === "Today" && toWhen === "Today" ? timelineMark : timelineTrack;
  const overdueMark = colors.isDark ? SLATE_SAGE_OVERDUE_STRIPE : SLATE_SAGE_OVERDUE_STRIPE_LIGHT;
  const stillItems: {
    key: string;
    label: string;
    when: string;
    value?: string;
    valueColor: string;
    valueFontFamily: string;
    marker: string;
  }[] = [];
  if (stillMed?.kind === "medicine") {
    stillItems.push({
      key: `med-${stillMed.id}`,
      when: "Today",
      label: `Take ${stillMed.name}`,
      value: medicationClockLabel(stillMed.timeOfDay) ?? undefined,
      valueColor: colors.textSecondary,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
      marker: timelineMark,
    });
  } else if (stillMed?.kind === "count") {
    stillItems.push({
      key: "med-count",
      when: "Today",
      label: stillMed.count === 1 ? "1 med not taken" : `${stillMed.count} meds not taken`,
      valueColor: colors.textSecondary,
      valueFontFamily: TYPOGRAPHY.fontFamily.regular,
      marker: timelineMark,
    });
  }
  if (stillSupply) {
    const overdue = stillSupply.status === "overdue";
    stillItems.push({
      key: `supply-${stillSupply.kitId}`,
      when: "Today",
      label: stillSupply.name,
      value: stillSupply.label,
      valueColor: overdue ? colors.overdue : colors.textSecondary,
      valueFontFamily: overdue || colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
      marker: overdue ? overdueMark : timelineMark,
    });
  }
  if (stillVisit) {
    stillItems.push({
      key: `visit-${stillVisit.id}`,
      when: visitToday ? "Today" : "Tomorrow",
      label: stillVisit.type?.trim() || "Appointment",
      value: visitTime(stillVisit),
      valueColor: colors.textSecondary,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
      marker: visitToday ? timelineMark : timelineTrack,
    });
  }
  const hydrationRatio = hydrationTarget > 0 ? hydration / hydrationTarget : 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.screenSolid }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <View style={styles.headerBand}>
          <HeaderWash isDark={colors.isDark} />
          <View style={[styles.headerBandContent, { paddingTop: insets.top + 6 }]}>
        <View style={styles.menuRow}>
          <HeaderOverflowMenu navigation={navigation} routeName="Today" edgePadding={0} compact />
        </View>
          </View>
        </View>

        <View style={styles.pageBody}>
        <View style={styles.headerBlock}>
        <View style={styles.greetingTopRow}>
          <Text
            style={[
              styles.greetingDate,
              {
                color: colors.textSecondary,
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
          {weather?.temp != null ? (
            <View style={styles.greetingWeather}>
              <FlareLucideIcon
                icon={owmIconIdToLucide(weather.icon)}
                size={PLAIN_GREETING_CARD.weatherIconSize}
                color={colors.isDark ? SLATE_SAGE.text : SLATE_SAGE_LIGHT.text}
              />
              <Text
                style={[
                  styles.greetingTemp,
                  {
                    color: colors.isDark ? SLATE_SAGE.text : SLATE_SAGE_LIGHT.text,
                    fontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
                    fontSize: TYPOGRAPHY.type.weather.fontSize,
                    lineHeight: TYPOGRAPHY.type.weather.lineHeight,
                    letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.weather.fontSize),
                  },
                ]}
              >
                {`${Math.round(weather.temp)}\u00B0`}
              </Text>
            </View>
          ) : null}
        </View>
          <View style={styles.greetingTitleRow}>
              <Text
                style={[
                  styles.greetingTitle,
                  type.greeting,
                  { color: colors.text, flex: 1 },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {greetingName ? `${greetingPeriodTitle(period)}, ${greetingName}` : greetingPeriodTitle(period)}
              </Text>
            </View>
            <Text
              style={[
                styles.greetingEncourage,
                {
                  color: colors.textSecondary,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                  fontSize: type.sectionHeading.fontSize,
                  lineHeight: type.body.lineHeight,
                  minHeight: type.body.lineHeight,
                },
              ]}
            >
              {encourageLine}
            </Text>
        </View>
        <View style={styles.statRings}>
          <FillStatTile
            label="Meds"
            value={String(medsTaken)}
            total={String(medsTotal)}
            caption="taken today"
            ratio={medsRatio}
            fill={colors.medsFill}
            fillTop={colors.medsFillTop}
            fillBottom={colors.medsFillBottom}
            crest={colors.medsCrest}
            crestWidth={MEDS_CREST_STROKE}
            onPress={() => navigation.navigate("Meds")}
          />
          <FillStatTile
            label="Water"
            value={String(hydration)}
            total={String(hydrationTarget)}
            caption="cups today"
            ratio={hydrationRatio}
            fill={colors.hydrationFill}
            fillTop={colors.hydrationFillTop}
            fillBottom={colors.hydrationFillBottom}
            crest={colors.hydrationCrest}
            crestWidth={MEDS_CREST_STROKE}
            animateWave
            onPress={() => navigation.navigate("Hydration")}
          />
        </View>

        {stillMed || stillSupply || stillVisit ? (
          <>
            <View style={styles.stillHeaderRow}>
              <Text
                style={{
                  flex: 1,
                  color: colors.text,
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: TYPOGRAPHY.fontSize.stat,
                  lineHeight: 26,
                }}
              >
                Still to do
              </Text>
              {todayLeft > 0 ? (
                <Text
                  style={{
                    color: colors.progressFill,
                    fontFamily: TYPOGRAPHY.fontFamily.medium,
                    fontSize: TYPOGRAPHY.type.meta.fontSize,
                    lineHeight: TYPOGRAPHY.type.meta.lineHeight,
                    letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.meta.fontSize),
                  }}
                >
                  {todayLeft} left today
                </Text>
              ) : null}
            </View>

            <View style={styles.stillList}>
              {stillItems.map((item, index) => (
                <View key={item.key} style={styles.timelineRow}>
                  <View style={styles.timelineRail}>
                    {index > 0 ? (
                      <View
                        style={[
                          styles.timelineLineTop,
                          { backgroundColor: railColor(stillItems[index - 1].when, item.when) },
                        ]}
                      />
                    ) : null}
                    {index < stillItems.length - 1 ? (
                      <View
                        style={[
                          styles.timelineLineBottom,
                          {
                            backgroundColor: railColor(item.when, stillItems[index + 1].when),
                          },
                        ]}
                      />
                    ) : null}
                    <View style={[styles.timelineDot, { backgroundColor: item.marker }]} />
                  </View>
                  <View style={styles.timelineCopy}>
                    <Text
                      style={[
                        styles.timelineWhen,
                        {
                          color: colors.textSecondary,
                          fontFamily: TYPOGRAPHY.fontFamily.regular,
                          fontSize: TYPOGRAPHY.type.caption.fontSize,
                          lineHeight: TYPOGRAPHY.type.caption.lineHeight,
                        },
                      ]}
                    >
                      {item.when}
                    </Text>
                    <View style={styles.timelineTitleRow}>
                      <Text style={[type.row, styles.timelineLabel, { color: colors.text }]} numberOfLines={1}>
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
                </View>
              ))}
            </View>
          </>
        ) : medsTotal === 0 ? (
          <View style={[cardSurfaceStyle(colors, { padding: SPACING.lg + 2 }), styles.stillEmptyCard]}>
            <Text
              style={[
                type.sectionHeading,
                {
                  color: colors.isDark ? CARE_EMPHASIS.title : colors.text,
                  fontSize: TYPOGRAPHY.fontSize.stat,
                  lineHeight: 26,
                },
              ]}
            >
              Nothing to do
            </Text>
            <Text style={[type.body, { color: colors.textSecondary }]}>
              Due meds, supplies, and upcoming appointments show up here.
            </Text>
            <PrimaryButton
              title="Add a supply"
              fitContent
              noTopMargin
              evenPadding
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
        ) : (
          <View style={styles.caughtUp}>
            <View style={styles.caughtUpPulse}>
              <Image
                pointerEvents="none"
                source={PULSE_LOGO}
                accessibilityElementsHidden
                importantForAccessibility="no"
                contentFit="fill"
                transition={0}
                priority="high"
                cachePolicy="memory-disk"
                style={styles.caughtUpPulseImage}
              />
            </View>
            <Text style={[type.body, styles.caughtUpLine, { color: colors.textSecondary }]}>
              All caught up.
            </Text>
          </View>
        )}
        </View>
      </ScrollView>
      <PageFooterWash
        isDark={colors.isDark}
        height={bottomTabBarHeight(insets.bottom) + TAB_BAR.height}
        washId={colors.isDark ? "todayFooterWashDark" : "todayFooterWashLight"}
      />
    </View>
  );
}

const TIMELINE_DOT = 16;
const TIMELINE_DOT_TOP =
  TYPOGRAPHY.type.caption.lineHeight + SPACING.xxs + (type.row.lineHeight - TIMELINE_DOT) / 2;
const TIMELINE_DOT_CENTER = TIMELINE_DOT_TOP + TIMELINE_DOT / 2;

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
    alignItems: "flex-end",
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
    alignItems: "flex-end",
    flexShrink: 0,
    gap: SPACING.xs,
    height: 32,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.pill,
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
  statRings: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: DIMENSIONS.statTileGap,
    marginTop: DIMENSIONS.todayMetricsGap,
    marginBottom: DIMENSIONS.todayStillGap,
  },
  stillHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
    gap: SPACING.sm,
    paddingHorizontal: 0,
  },
  stillList: {
    marginBottom: SPACING.card,
  },
  stillEmptyCard: {
    marginBottom: SPACING.xl,
    gap: 10,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  timelineRail: {
    width: 16,
    alignSelf: "stretch",
    alignItems: "center",
    marginRight: SPACING.md,
  },
  timelineLineTop: {
    position: "absolute",
    width: 2,
    left: "50%",
    marginLeft: -1,
    top: 0,
    height: TIMELINE_DOT_CENTER,
  },
  timelineLineBottom: {
    position: "absolute",
    width: 2,
    left: "50%",
    marginLeft: -1,
    top: TIMELINE_DOT_CENTER,
    bottom: 0,
  },
  timelineDot: {
    position: "absolute",
    top: TIMELINE_DOT_TOP,
    width: 16,
    height: 16,
    borderRadius: 8,
    zIndex: 1,
  },
  timelineCopy: {
    flex: 1,
    minWidth: 0,
    paddingBottom: SPACING.md,
  },
  timelineWhen: {
    marginBottom: SPACING.xxs,
  },
  timelineTitleRow: {
    flexDirection: "row",
    alignItems: "center",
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
  caughtUp: {
    alignItems: "center",
    paddingTop: SPACING.sm,
    gap: SPACING.md,
  },
  caughtUpPulse: {
    width: PULSE_FILE.width * PULSE_WAVE_SCALE,
    height: PULSE_WAVE_DP,
    overflow: "hidden",
  },
  caughtUpPulseImage: {
    width: "100%",
    height: "100%",
  },
  caughtUpLine: {
    textAlign: "center",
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
  headerWash: {
    ...StyleSheet.absoluteFillObject,
  },
  pageBody: {
    paddingHorizontal: SPACING.screen,
  },
});
