import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Text, Image } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { AuroraBackground } from "../components/AuroraBackground";
import { SlateCardGradient } from "../components/SlateCardGradient";
import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "../lib/slateSage";
import { SPACING, DIMENSIONS, TYPOGRAPHY, RADIUS } from "../designTokens";
import { FillStatTile, MEDS_CREST_STROKE } from "../components/MidnightLagoonWeekHeatTile";
import { TrayRow } from "../components/MidnightLagoonTray";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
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
import { findNearTermAppointment, nearTermAppointmentWhen } from "../lib/todayPriorities";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import { formatUkCheckInDate } from "../lib/formatUkDate";
import { getGreetingLine, greetingToneForLine, peekGreetingLine, type GreetingTone } from "../lib/greetingLine";

const MASCOT_BY_TONE: Record<GreetingTone, number> = {
  tough: require("../assets/mascot/flame-thin-tough.png"),
  mixed: require("../assets/mascot/flame-thin-mixed.png"),
  good: require("../assets/mascot/flame-thin-good.png"),
  new: require("../assets/mascot/flame-thin-new.png"),
};
import { fetchWeatherMeta, getCachedWeather, storeWeatherOnSnapshot, type WeatherMeta } from "../lib/weatherShared";
import { FlareLucideIcon, FLARE_FEATURE_LUCIDE, owmIconIdToLucide } from "../lib/flareLucideIcons";
import {
  FLARE_FONT_FAMILY,
  GREETING_SCENE,
  PLAIN_GREETING_CARD,
  greetingPeriodForHour,
  type GreetingScenePeriod,
} from "../lib/layoutConstants";

const SHOW_GREETING_TEMP = true;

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
    label: supplyDueListLabel(entry.kit, entry.itemCount),
    status: entry.status,
  };
}

function visitFromRow(row: AppointmentRow | null): TodayStillVisit | null {
  if (!row) return null;
  return { id: row.id, type: row.type, date: row.date, time: row.time };
}

function visitValue(row: TodayStillVisit): string {
  const when = nearTermAppointmentWhen({ date: row.date, time: row.time } as AppointmentRow);
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return time && time !== "Not set" ? `${when} · ${time}` : when;
}

function greetingPeriodTitle(period: GreetingScenePeriod): string {
  if (period === "morning") return "Good morning";
  if (period === "afternoon") return "Good afternoon";
  if (period === "evening") return "Good evening";
  return "Good night";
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
  const insets = useSafeAreaInsets();

  const userName = (user.displayName ?? "").trim().split(/\s+/)[0] || "there";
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
  const medsRatio = medsTotal > 0 ? medsTaken / medsTotal : 0;
  const stillRowStyle = {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderRadius: RADIUS.taskRow,
    overflow: "hidden",
    borderWidth: 1,
    marginVertical: 0,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: colors.cardShadow.shadowColor,
    shadowOpacity: colors.isDark ? 0.2 : colors.cardShadow.shadowOpacity,
    shadowRadius: colors.cardShadow.shadowRadius,
    shadowOffset: colors.cardShadow.shadowOffset,
    elevation: colors.cardShadow.elevation,
  } as const;
  const hydrationRatio = hydrationTarget > 0 ? hydration / hydrationTarget : 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.screenSolid }]}>
      <AuroraBackground light={!colors.isDark} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 100 },
        ]}
      >
        <View style={styles.menuRow}>
          <HeaderOverflowMenu navigation={navigation} routeName="Today" edgePadding={0} compact />
        </View>

        <View
          style={[
            styles.greetingWrap,
            {
              paddingTop: PLAIN_GREETING_CARD.wrapPaddingTop,
              marginBottom: PLAIN_GREETING_CARD.marginBottom,
            },
          ]}
        >
          {colors.isDark ? (
            <View
              pointerEvents="none"
              style={[
                styles.greetingGlow,
                {
                  borderRadius: PLAIN_GREETING_CARD.borderRadius,
                  backgroundColor: colors.greetingGlow,
                },
              ]}
            />
          ) : null}
          <View
            style={[
              styles.greetingCard,
              {
                borderRadius: PLAIN_GREETING_CARD.borderRadius,
                borderWidth: PLAIN_GREETING_CARD.borderWidth,
                borderColor: colors.cardBorder,
                backgroundColor: colors.card,
                paddingTop: PLAIN_GREETING_CARD.paddingTop,
                paddingHorizontal: PLAIN_GREETING_CARD.paddingHorizontal,
                paddingBottom: PLAIN_GREETING_CARD.paddingBottom,
                shadowColor: colors.cardShadow.shadowColor,
                shadowOpacity: colors.cardShadow.shadowOpacity,
                shadowRadius: colors.cardShadow.shadowRadius,
                shadowOffset: colors.cardShadow.shadowOffset,
                elevation: colors.cardShadow.elevation,
              },
            ]}
          >
            <SlateCardGradient radius={PLAIN_GREETING_CARD.borderRadius} idKey="greeting" variant="greeting" />
            <View
              style={[
                styles.greetingTopRow,
                { marginBottom: PLAIN_GREETING_CARD.dateMarginBottom },
              ]}
            >
              <Text
                style={[
                  styles.greetingDate,
                  {
                    color: colors.textSecondary,
                    fontFamily: TYPOGRAPHY.fontFamily.medium,
                    fontSize: TYPOGRAPHY.type.date.fontSize,
                    lineHeight: TYPOGRAPHY.type.date.lineHeight,
                    letterSpacing: TYPOGRAPHY.type.date.letterSpacing,
                  },
                ]}
                numberOfLines={1}
              >
                {formatUkCheckInDate()}
              </Text>
              {SHOW_GREETING_TEMP && weather?.temp != null ? (
                <View
                  style={[
                    styles.greetingWeather,
                    {
                      backgroundColor: colors.isDark ? SLATE_SAGE.weatherBg : SLATE_SAGE_LIGHT.weatherBg,
                      borderColor: colors.isDark ? SLATE_SAGE.weatherBorder : SLATE_SAGE_LIGHT.weatherBorder,
                    },
                  ]}
                >
                  <FlareLucideIcon
                    icon={owmIconIdToLucide(weather.icon)}
                    size={PLAIN_GREETING_CARD.weatherIconSize}
                    color={colors.accent}
                    strokeWidth={1.8}
                  />
                  <Text
                    style={[
                      styles.greetingTemp,
                      {
                        color: colors.accent,
                        fontFamily: TYPOGRAPHY.fontFamily.medium,
                        fontSize: TYPOGRAPHY.type.weather.fontSize,
                        lineHeight: TYPOGRAPHY.type.weather.lineHeight,
                        letterSpacing: TYPOGRAPHY.type.weather.letterSpacing,
                      },
                    ]}
                  >
                    {`${Math.round(weather.temp)}\u00B0`}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text
              style={[
                styles.greetingTitle,
                {
                  color: colors.text,
                  fontFamily: TYPOGRAPHY.fontFamily.greeting,
                  fontSize: TYPOGRAPHY.type.h1.fontSize,
                  lineHeight: TYPOGRAPHY.type.h1.lineHeight,
                  letterSpacing: TYPOGRAPHY.type.h1.letterSpacing,
                  marginBottom: PLAIN_GREETING_CARD.greetingMarginBottom,
                  maxWidth: "82%",
                },
              ]}
              numberOfLines={2}
            >
              {greetingName ? `${greetingPeriodTitle(period)}, ${greetingName}` : greetingPeriodTitle(period)}
            </Text>
            <Text
              style={[
                styles.greetingEncourage,
                {
                  color: colors.textSecondary,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                  fontSize: TYPOGRAPHY.type.body.fontSize,
                  lineHeight: TYPOGRAPHY.type.body.lineHeight,
                  letterSpacing: TYPOGRAPHY.type.body.letterSpacing,
                  maxWidth: "72%",
                  minHeight: TYPOGRAPHY.type.body.lineHeight * 2,
                },
              ]}
              numberOfLines={2}
            >
              {encourageLine}
            </Text>
            <Image
              pointerEvents="none"
              source={MASCOT_BY_TONE[greetingToneForLine(encourageLine)]}
              accessibilityElementsHidden
              importantForAccessibility="no"
              resizeMode="contain"
              style={{
                position: "absolute",
                width: PLAIN_GREETING_CARD.mascotSize,
                height: PLAIN_GREETING_CARD.mascotHeight,
                right: PLAIN_GREETING_CARD.mascotRight,
                bottom: PLAIN_GREETING_CARD.mascotBottom,
                opacity: PLAIN_GREETING_CARD.mascotOpacity,
                zIndex: 5,
              }}
            />
          </View>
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
            label="Hydration"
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
            {(() => {
              const stillLeft =
                (stillMed ? 1 : 0) + (stillSupply ? 1 : 0) + (stillVisit ? 1 : 0);
              // Done/total from existing meds counts already on this screen.
              const stillProgressRatio = medsTotal > 0 ? medsTaken / medsTotal : null;
              return (
                <>
                  <View style={styles.stillHeaderRow}>
                    <SectionLabel style={{ marginTop: 0, marginBottom: 0, flex: 1 }}>Still to do</SectionLabel>
                    <Text
                      style={{
                        color: colors.accent,
                        fontFamily: TYPOGRAPHY.fontFamily.medium,
                        fontSize: TYPOGRAPHY.type.meta.fontSize,
                        lineHeight: TYPOGRAPHY.type.meta.lineHeight,
                        letterSpacing: TYPOGRAPHY.type.meta.letterSpacing,
                      }}
                    >
                      {stillLeft} left today
                    </Text>
                  </View>
                  {stillProgressRatio != null ? (
                    <View
                      style={[
                        styles.stillProgressTrack,
                        {
                          backgroundColor: colors.progressTrack,
                          borderColor: colors.cardBorder,
                        },
                      ]}
                    >
                      <View
                        style={{
                          height: "100%",
                          width: `${Math.min(100, Math.max(0, stillProgressRatio * 100))}%`,
                          backgroundColor: colors.progressFill,
                          borderRadius: RADIUS.pill,
                        }}
                      />
                    </View>
                  ) : null}
                </>
              );
            })()}

            <View style={styles.stillList}>
              {stillMed?.kind === "medicine" ? (
                <TrayRow
                  plain
                  slate
                  slateRadius={RADIUS.taskRow}
                  railColor={colors.accent}
                  labelFontFamily={TYPOGRAPHY.fontFamily.regular}
                  valueFontFamily={TYPOGRAPHY.fontFamily.medium}
                  valueFontSize={TYPOGRAPHY.type.time.fontSize}
                  label={`Take ${stillMed.name}`}
                  value={medicationClockLabel(stillMed.timeOfDay) ?? undefined}
                  valueColor={colors.textMuted}
                  onPress={() => navigation.navigate("MedicationDetail", { medicationId: stillMed.id })}
                  style={stillRowStyle}
                />
              ) : null}
              {stillMed?.kind === "count" ? (
                <TrayRow
                  plain
                  slate
                  slateRadius={RADIUS.taskRow}
                  railColor={colors.accent}
                  labelFontFamily={TYPOGRAPHY.fontFamily.regular}
                  valueFontFamily={TYPOGRAPHY.fontFamily.medium}
                  valueFontSize={TYPOGRAPHY.type.time.fontSize}
                  label={stillMed.count === 1 ? "1 med not taken" : `${stillMed.count} meds not taken`}
                  onPress={() => navigation.navigate("Meds")}
                  style={stillRowStyle}
                />
              ) : null}
              {stillSupply ? (
                <TrayRow
                  plain
                  slate
                  slateRadius={RADIUS.taskRow}
                  railColor={colors.accent}
                  labelFontFamily={TYPOGRAPHY.fontFamily.regular}
                  valueFontFamily={TYPOGRAPHY.fontFamily.medium}
                  valueFontSize={TYPOGRAPHY.type.time.fontSize}
                  label={stillSupply.name}
                  value={stillSupply.label}
                  valueColor={stillSupply.status === "overdue" ? colors.overdue : colors.textMuted}
                  onPress={() =>
                    navigation.navigate("MedicalSupplyOrder", {
                      kitId: stillSupply.kitId,
                      orderName: stillSupply.name,
                    })
                  }
                  style={stillRowStyle}
                />
              ) : null}
              {stillVisit ? (
                <TrayRow
                  plain
                  slate
                  slateRadius={RADIUS.taskRow}
                  railColor={colors.accent}
                  labelFontFamily={TYPOGRAPHY.fontFamily.regular}
                  valueFontFamily={TYPOGRAPHY.fontFamily.medium}
                  valueFontSize={TYPOGRAPHY.type.time.fontSize}
                  label={stillVisit.type?.trim() || "Appointment"}
                  value={visitValue(stillVisit)}
                  valueColor={colors.textMuted}
                  onPress={() => navigation.navigate("AppointmentDetail", { id: String(stillVisit.id) })}
                  style={stillRowStyle}
                />
              ) : null}
            </View>
          </>
        ) : null}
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
  greetingWrap: {
    position: "relative",
    overflow: "visible",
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
  greetingTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  greetingDate: {
    flexShrink: 1,
  },
  greetingWeather: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  greetingTemp: {},
  greetingTitle: {},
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
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
    paddingHorizontal: 2,
  },
  stillProgressTrack: {
    height: DIMENSIONS.stillProgressHeight,
    borderRadius: RADIUS.pill,
    overflow: "hidden",
    marginBottom: 10,
    borderWidth: 1,
  },
  stillList: {
    gap: SPACING.sm,
    marginBottom: SPACING.card,
  },
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    overflow: "visible",
  },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
    overflow: "visible",
  },
});
