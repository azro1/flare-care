import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { AuroraBackground } from "../components/AuroraBackground";
import {
  SLATE_SAGE_ACCENT_TEXT,
  SLATE_SAGE_LIGHT,
  SLATE_SAGE_OVERDUE_STRIPE,
  SLATE_SAGE_OVERDUE_STRIPE_LIGHT,
  SLATE_SAGE_STRIPE,
  SLATE_SAGE_STRIPE_LIGHT,
} from "../lib/slateSage";
import { SPACING, DIMENSIONS, TYPOGRAPHY, smallTextTracking } from "../designTokens";
import { type } from "../theme/typography";
import { FillStatTile, MEDS_CREST_STROKE } from "../components/MidnightLagoonWeekHeatTile";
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
  tough: require("../assets/mascot/flame-thin-tough-blink.webp"),
  mixed: require("../assets/mascot/flame-thin-mixed-blink.webp"),
  good: require("../assets/mascot/flame-thin-good-blink.webp"),
  new: require("../assets/mascot/flame-thin-new-blink.webp"),
};
import {
  FLARE_FONT_FAMILY,
  GREETING_SCENE,
  PLAIN_GREETING_CARD,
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

function visitValue(row: TodayStillVisit): string {
  const when = nearTermAppointmentWhen({ date: row.date, time: row.time } as AppointmentRow);
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return time && time !== "Not set" ? `${when} · ${time}` : when;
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
  const timelineLine = colors.isDark ? SLATE_SAGE_STRIPE : SLATE_SAGE_STRIPE_LIGHT;
  const overdueMark = colors.isDark ? SLATE_SAGE_OVERDUE_STRIPE : SLATE_SAGE_OVERDUE_STRIPE_LIGHT;
  const stillItems: {
    key: string;
    label: string;
    value?: string;
    valueColor: string;
    valueFontFamily: string;
    marker: string;
    onPress: () => void;
  }[] = [];
  if (stillMed?.kind === "medicine") {
    stillItems.push({
      key: `med-${stillMed.id}`,
      label: `Take ${stillMed.name}`,
      value: medicationClockLabel(stillMed.timeOfDay) ?? undefined,
      valueColor: colors.textSecondary,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
      marker: timelineLine,
      onPress: () => navigation.navigate("MedicationDetail", { medicationId: stillMed.id }),
    });
  } else if (stillMed?.kind === "count") {
    stillItems.push({
      key: "med-count",
      label: stillMed.count === 1 ? "1 med not taken" : `${stillMed.count} meds not taken`,
      valueColor: colors.textSecondary,
      valueFontFamily: TYPOGRAPHY.fontFamily.regular,
      marker: timelineLine,
      onPress: () => navigation.navigate("Meds"),
    });
  }
  if (stillSupply) {
    const overdue = stillSupply.status === "overdue";
    stillItems.push({
      key: `supply-${stillSupply.kitId}`,
      label: stillSupply.name,
      value: stillSupply.label,
      valueColor: overdue ? colors.overdue : colors.textSecondary,
      valueFontFamily: overdue || colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
      marker: overdue ? overdueMark : timelineLine,
      onPress: () =>
        navigation.navigate("MedicalSupplyOrder", {
          kitId: stillSupply.kitId,
          orderName: stillSupply.name,
        }),
    });
  }
  if (stillVisit) {
    stillItems.push({
      key: `visit-${stillVisit.id}`,
      label: stillVisit.type?.trim() || "Appointment",
      value: visitValue(stillVisit),
      valueColor: colors.textSecondary,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
      marker: timelineLine,
      onPress: () => navigation.navigate("AppointmentDetail", { id: String(stillVisit.id) }),
    });
  }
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
                borderRadius: 0,
                borderWidth: PLAIN_GREETING_CARD.borderWidth,
                borderColor: colors.cardBorder,
                backgroundColor: "transparent",
                paddingTop: PLAIN_GREETING_CARD.paddingTop,
                paddingHorizontal: 0,
                paddingBottom: 0,
              },
            ]}
          >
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
                    fontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
                    fontSize: TYPOGRAPHY.type.date.fontSize,
                    lineHeight: TYPOGRAPHY.type.date.lineHeight,
                    letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.date.fontSize),
                  },
                ]}
                numberOfLines={1}
              >
                {formatUkCheckInDate()}
              </Text>
            </View>
            <Text
              style={[
                styles.greetingTitle,
                type.greeting,
                {
                  color: colors.text,
                  marginBottom: PLAIN_GREETING_CARD.greetingMarginBottom,
                  maxWidth: "82%",
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {greetingName ? `${greetingPeriodTitle(period)}, ${greetingName}` : greetingPeriodTitle(period)}
            </Text>
            <Text
              style={[
                styles.greetingEncourage,
                {
                  color: colors.textSecondary,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                  fontSize: type.body.fontSize,
                  lineHeight: type.body.lineHeight,
                  maxWidth: "80%",
                  minHeight: type.body.lineHeight,
                },
              ]}
            >
              {encourageLine}
            </Text>
            <Image
              pointerEvents="none"
              source={MASCOT_BY_TONE[greetingToneForLine(encourageLine)]}
              accessibilityElementsHidden
              importantForAccessibility="no"
              contentFit="contain"
              autoplay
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
            {(() => {
              const stillLeft =
                (stillMed ? 1 : 0) + (stillSupply ? 1 : 0) + (stillVisit ? 1 : 0);
              // Done/total from existing meds counts already on this screen.
              const stillProgressRatio = medsTotal > 0 ? medsTaken / medsTotal : null;
              return (
                <>
                  <View style={styles.stillHeaderRow}>
                    <Text
                      style={{
                        flex: 1,
                        color: colors.text,
                        fontFamily: TYPOGRAPHY.fontFamily.bold,
                        fontSize: 18,
                        lineHeight: 24,
                      }}
                    >
                      Still to do
                    </Text>
                    <Text
                      style={{
                        color: colors.isDark ? SLATE_SAGE_ACCENT_TEXT : colors.accent,
                        fontFamily: TYPOGRAPHY.fontFamily.medium,
                        fontSize: TYPOGRAPHY.type.meta.fontSize,
                        lineHeight: TYPOGRAPHY.type.meta.lineHeight,
                        letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.meta.fontSize),
                      }}
                    >
                      {stillLeft} left today
                    </Text>
                  </View>
                  {stillProgressRatio != null ? (
                    <View
                      style={[
                        styles.stillProgressTrack,
                        { backgroundColor: colors.isDark ? colors.progressTrack : SLATE_SAGE_LIGHT.stillTrack },
                      ]}
                    >
                      <View
                        style={{
                          height: "100%",
                          width: `${Math.min(100, Math.max(0, stillProgressRatio * 100))}%`,
                          backgroundColor: colors.progressFill,
                          borderRadius: DIMENSIONS.stillProgressRadius,
                        }}
                      />
                    </View>
                  ) : null}
                </>
              );
            })()}

            <View style={styles.stillList}>
              {stillItems.map((item, index) => (
                <Pressable
                  key={item.key}
                  onPress={item.onPress}
                  style={({ pressed }) => [styles.timelineRow, { opacity: pressed ? 0.7 : 1 }]}
                  accessibilityRole="button"
                >
                  <View style={styles.timelineRail}>
                    {index > 0 ? (
                      <View style={[styles.timelineLineTop, { backgroundColor: timelineLine }]} />
                    ) : null}
                    {index < stillItems.length - 1 ? (
                      <View style={[styles.timelineLineBottom, { backgroundColor: timelineLine }]} />
                    ) : null}
                    <View
                      style={[
                        styles.timelineDot,
                        { borderColor: item.marker, backgroundColor: colors.screenSolid },
                      ]}
                    />
                  </View>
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
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.caughtUp}>
            <Image
              pointerEvents="none"
              source={MASCOT_BY_TONE.good}
              accessibilityElementsHidden
              importantForAccessibility="no"
              contentFit="contain"
              autoplay
              style={styles.caughtUpMascot}
            />
            <Text style={[type.body, styles.caughtUpLine, { color: colors.textSecondary }]}>
              All caught up.
            </Text>
          </View>
        )}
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
    minHeight: 24,
  },
  greetingDate: {
    flexShrink: 1,
  },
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
    marginBottom: SPACING.md,
    gap: SPACING.sm,
    paddingHorizontal: 0,
  },
  stillProgressTrack: {
    height: DIMENSIONS.stillProgressHeight,
    width: "100%",
    alignSelf: "stretch",
    borderRadius: DIMENSIONS.stillProgressRadius,
    overflow: "hidden",
    marginBottom: SPACING.lg,
  },
  stillList: {
    marginBottom: SPACING.card,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
  },
  timelineRail: {
    width: 16,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  timelineLineTop: {
    position: "absolute",
    width: 2,
    left: "50%",
    marginLeft: -1,
    top: 0,
    height: "50%",
  },
  timelineLineBottom: {
    position: "absolute",
    width: 2,
    left: "50%",
    marginLeft: -1,
    bottom: 0,
    height: "50%",
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    zIndex: 1,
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
  caughtUpMascot: {
    width: PLAIN_GREETING_CARD.mascotSize * 2,
    height: PLAIN_GREETING_CARD.mascotHeight * 2,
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
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
    overflow: "visible",
  },
});
