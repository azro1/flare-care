import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { STILL_TO_DO_CARD, TODAY_M3_LAYOUT, todayMaterial3 } from "../lib/todayMaterial3";
import { RADIUS, SPACING, TYPOGRAPHY, smallTextTracking } from "../designTokens";
import { SUPPLIES_SETUP_STEP_INTRO } from "./MedicalSuppliesSetupScreen";
import { type } from "../theme/typography";
import { FLARE_BUTTON_FONT_SIZE, PrimaryButton } from "../components/FlareButton";
import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE, FlareLucideIcon, owmIconIdToLucide } from "../lib/flareLucideIcons";
import { supabase, TABLES } from "../lib/supabase";
import { todayYmd } from "../lib/bowelMovementShared";
import {
  countTakenDoses,
  fetchMedicationsForUser,
  fetchTodayDoses,
  formatMedicationReminderTime,
  getTodayDosesCache,
  STILL_TO_DO_TICK_MS,
  medicationClockLabel,
  medicationDoseReminders,
  medicationTimePassed,
  stillToDoDose,
  type MedicationRow,
  type TakenDoses,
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
import { HAIRLINE } from "../lib/brown_separator";
import { VerticalGradientFill } from "../components/VerticalGradientFill";
import { formatUkDayMonth } from "../lib/formatUkDate";
import { fetchWeatherMeta, getCachedWeather, storeWeatherOnSnapshot, type WeatherMeta } from "../lib/weatherShared";
import {
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  CARE_NEXT_CARD,
  GREETING_SCENE,
  HEADER_OVERFLOW_DOTS_INSET,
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

function medFromLive(meds: MedicationRow[], taken: TakenDoses): TodayStillMed | null {
  const still = stillToDoDose(meds, taken);
  if (!still) return null;
  if (still.kind === "count") return still;
  return {
    kind: "medicine",
    id: still.med.id,
    name: still.med.name,
    timeOfDay: still.time,
    hasReminder: Boolean(still.med.reminders_enabled && still.time && medicationDoseReminders(still.med)[still.index]),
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
    // A snapshot from another day is stale, and so are the caches behind it. Wait for the fresh fetch.
    if (saved.day !== today) return null;
    return saved.med || saved.supply || saved.visit ? saved : null;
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
  const [weather, setWeather] = useState<WeatherMeta | null>(() => getCachedWeather(user.id));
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
      let liveMeds: MedicationRow[] | null = null;
      const publish = () => {
        if (cancelled) return;
        const next: TodayStillSnapshot = { userId: user.id, day: today, med, supply, visit };
        setStill(next.med || next.supply || next.visit ? next : null);
        void saveTodayStillSnapshot(next);
      };

      void (async () => {
        try {
          const [medsListRes, hydrationRes] = await Promise.all([
            fetchMedicationsForUser(user.id),
            supabase
              .from(TABLES.DAILY_HYDRATION)
              .select("glasses")
              .eq("user_id", user.id)
              .eq("date", today)
              .maybeSingle(),
          ]);
          if (cancelled) return;
          if (hydrationRes.error) throw hydrationRes.error;
          const doses = await fetchTodayDoses(user.id, medsListRes);
          if (cancelled) return;
          const { taken: nextMedsTaken, total: nextMedsTotal } = countTakenDoses(medsListRes, doses.taken);
          const nextHydration = hydrationRes.data?.glasses ?? 0;
          storeTodayCounts(user.id, {
            medsTaken: nextMedsTaken,
            medsTotal: nextMedsTotal,
            hydration: nextHydration,
          });
          setMedsTotal(nextMedsTotal);
          setMedsTaken(nextMedsTaken);
          setHydration(nextHydration);
          med = medFromLive(medsListRes, doses.taken);
          publish();
          liveMeds = medsListRes;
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

      // Doses go from upcoming to missed while Today stays open, so re-pick the medicine as the clock moves.
      const tick = setInterval(() => {
        const taken = getTodayDosesCache(user.id)?.taken;
        if (!liveMeds || !taken || todayYmd() !== today) return;
        const nextMed = medFromLive(liveMeds, taken);
        if (JSON.stringify(nextMed) === JSON.stringify(med)) return;
        med = nextMed;
        publish();
      }, STILL_TO_DO_TICK_MS);

      return () => {
        cancelled = true;
        clearInterval(tick);
      };
    }, [user.id]),
  );


  const stillMed = still?.med ?? null;
  const stillSupply = still?.supply ?? null;
  const stillVisit = still?.visit ?? null;
  const visitToday = Boolean(stillVisit?.date && stillVisit.date.slice(0, 10) === todayYmd());
  const stillItems: {
    key: string;
    isMedicine?: boolean;
    label: string;
    when: string;
    value?: string;
    valueColor: string;
    valueFontFamily: string;
    showBell?: boolean;
    isVisit?: boolean;
  }[] = [];
  if (stillMed?.kind === "medicine") {
    const clock = medicationClockLabel(stillMed.timeOfDay);
    const passed = clock != null && medicationTimePassed(stillMed.timeOfDay);
    stillItems.push({
      key: `med-${stillMed.id}`,
      isMedicine: true,
      when: "Today",
      label: stillMed.name,
      showBell: stillMed.hasReminder === true,
      value: clock ? (passed ? `${clock} · missed` : clock) : undefined,
      valueColor: passed ? m3.onPrimaryError : m3.onSlab,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
    });
  } else if (stillMed?.kind === "count") {
    stillItems.push({
      key: "med-count",
      isMedicine: true,
      when: "Today",
      label: stillMed.count === 1 ? "1 dose not taken" : `${stillMed.count} doses not taken`,
      valueColor: m3.onSlab,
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
      valueColor: overdue ? m3.onPrimaryError : m3.onSlab,
      valueFontFamily: overdue || colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
    });
  }
  if (stillVisit) {
    stillItems.push({
      key: `visit-${stillVisit.id}`,
      isVisit: true,
      when: visitToday ? "Today" : "Tomorrow",
      label: stillVisit.type?.trim() || "Appointment",
      value: visitTime(stillVisit),
      valueColor: m3.onSlab,
      valueFontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
    });
  }
  const nextItem = stillItems[0];
  const quietItems = stillItems.slice(1);
  const bandInk = colors.isDark ? STILL_TO_DO_CARD.bandTextDark : m3.onSlab;
  const cardInk = m3.onSlab;
  const pillFill = colors.isDark ? STILL_TO_DO_CARD.pillDark : STILL_TO_DO_CARD.pillLight;
  const dividerFill = colors.isDark ? STILL_TO_DO_CARD.dividerDark : STILL_TO_DO_CARD.dividerLight;
  const badgeFill = colors.isDark ? STILL_TO_DO_CARD.badgeDark : STILL_TO_DO_CARD.badgeLight;
  const hiddenToday = quietItems.filter((item) => item.when !== "Tomorrow");
  const tomorrowItem = quietItems.find((item) => item.when === "Tomorrow") ?? (nextItem?.when === "Tomorrow" ? null : null);
  const bandItems = nextItem
    ? [nextItem, ...(stillOpen ? hiddenToday : [])].filter((item) => item.when !== "Tomorrow" || item === nextItem)
    : [];
  const showTomorrowBelow = Boolean(stillOpen && tomorrowItem && nextItem?.when !== "Tomorrow");
  const showMoreBadge = quietItems.length > 0 && !stillOpen;
  const moreLabel = quietItems.length === 1 ? "One more" : quietItems.length === 2 ? "Two more" : `${quietItems.length} more`;

  const stillKicker = (item: (typeof stillItems)[number]) => {
    if (item.isMedicine) return "Take";
    if (item.isVisit) return item.when;
    return item.value ?? item.when;
  };

  const renderStillRow = (item: (typeof stillItems)[number], lead: boolean, ink: string) => {
    const kicker = stillKicker(item);
    const kickerColor = !item.isMedicine && !item.isVisit ? item.valueColor : ink;
    const showPill = Boolean(item.isMedicine && item.value);
    const showPlainTime = Boolean(item.isVisit && item.value);
    return (
      <View
        key={item.key}
        accessible
        accessibilityLabel={[kicker, item.label, item.isMedicine || item.isVisit ? item.value : null].filter(Boolean).join(", ")}
        style={styles.stillStack}
      >
        <Text
          style={{
            color: item.isMedicine && !colors.isDark ? STILL_TO_DO_CARD.lightKicker : kickerColor,
            opacity: item.isMedicine && !colors.isDark ? 1 : kickerColor === ink ? STILL_TO_DO_CARD.labelOpacity : 1,
            fontFamily: TYPOGRAPHY.fontFamily.semibold,
            fontSize: lead ? STILL_TO_DO_CARD.kickerSize : STILL_TO_DO_CARD.quietKickerSize,
            lineHeight: lead ? STILL_TO_DO_CARD.kickerLine : STILL_TO_DO_CARD.quietKickerLine,
          }}
        >
          {kicker}
        </Text>
        <View style={styles.stillTitleRow}>
          <Text
            style={[
              styles.stillTitle,
              {
                color: ink,
                fontSize: lead ? TODAY_M3_LAYOUT.bandTitleSize : STILL_TO_DO_CARD.quietNameSize,
                lineHeight: lead ? TODAY_M3_LAYOUT.bandTitleLineHeight : STILL_TO_DO_CARD.quietNameLine,
              },
            ]}
          >
            {item.label}
          </Text>
          {showPill ? (
            <View style={[styles.stillTimePill, { backgroundColor: pillFill }]}>
              <Text
                style={{
                  color: item.valueColor === m3.onPrimaryError ? item.valueColor : ink,
                  fontFamily: TYPOGRAPHY.fontFamily.buttonBold,
                  fontSize: STILL_TO_DO_CARD.pillTextSize,
                  lineHeight: STILL_TO_DO_CARD.pillTextLine,
                }}
              >
                {item.value}
              </Text>
            </View>
          ) : null}
          {showPlainTime ? (
            <Text
              style={{
                color: ink,
                opacity: STILL_TO_DO_CARD.belowTimeOpacity,
                fontFamily: TYPOGRAPHY.fontFamily.semibold,
                fontSize: STILL_TO_DO_CARD.belowTimeSize,
                lineHeight: STILL_TO_DO_CARD.belowTimeLine,
              }}
            >
              {item.value}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: m3.surface }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <View style={styles.pageBody}>
        <View style={styles.headerBlock}>
        <View style={styles.greetingTopRow}>
          <Text
            style={[
              styles.greetingDate,
              {
                color: m3.onSurface,
                fontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
                fontSize: TYPOGRAPHY.type.label.fontSize,
                lineHeight: TYPOGRAPHY.type.label.lineHeight,
                letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.label.fontSize),
              },
            ]}
            numberOfLines={1}
          >
            {formatUkDayMonth()}
          </Text>
          {weather?.temp != null ? (
            <View style={styles.greetingWeather}>
              <FlareLucideIcon
                icon={owmIconIdToLucide(weather.icon)}
                size={TYPOGRAPHY.type.label.lineHeight}
                color={m3.onSurface}
              />
              <Text
                style={[
                  styles.greetingTemp,
                  {
                    color: m3.onSurface,
                    fontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
                    fontSize: TYPOGRAPHY.type.label.fontSize,
                    lineHeight: TYPOGRAPHY.type.label.lineHeight,
                    letterSpacing: smallTextTracking(colors.isDark, TYPOGRAPHY.type.label.fontSize),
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
          <View style={[styles.stillCard, { backgroundColor: colors.isDark ? (m3.slabGradient ? "transparent" : m3.slab) : "transparent" }]}>
            {colors.isDark ? (
              m3.slabGradient ? (
                <VerticalGradientFill colors={m3.slabGradient} radius={TODAY_M3_LAYOUT.nextRadius} idKey="today-still" />
              ) : null
            ) : (
              <VerticalGradientFill colors={STILL_TO_DO_CARD.lightCardGradient} radius={TODAY_M3_LAYOUT.nextRadius} idKey="today-still" />
            )}
            <Text
              style={{
                color: cardInk,
                fontFamily: TYPOGRAPHY.fontFamily.heroTitle,
                fontSize: STILL_TO_DO_CARD.titleSize,
                lineHeight: STILL_TO_DO_CARD.titleLine,
                marginLeft: STILL_TO_DO_CARD.titleInset,
                marginBottom: STILL_TO_DO_CARD.titleToBand,
              }}
            >
              Still to do
            </Text>

            {bandItems.length > 0 ? (
              <View
                style={[
                  styles.stillBand,
                  {
                    backgroundColor: colors.isDark ? STILL_TO_DO_CARD.bandDark : "transparent",
                    overflow: colors.isDark ? undefined : "hidden",
                  },
                ]}
              >
                {colors.isDark ? null : (
                  <VerticalGradientFill
                    colors={STILL_TO_DO_CARD.lightBandGradient}
                    radius={STILL_TO_DO_CARD.bandRadius}
                    idKey="today-still-band"
                  />
                )}
                {bandItems.map((item, index) => (
                  <View key={item.key} style={index > 0 ? { marginTop: STILL_TO_DO_CARD.rowGap } : null}>
                    {renderStillRow(item, index === 0, bandInk)}
                  </View>
                ))}
              </View>
            ) : null}

            {showTomorrowBelow || showMoreBadge ? (
              <View style={[styles.stillDivider, { backgroundColor: dividerFill }]} />
            ) : null}

            {showTomorrowBelow && tomorrowItem ? (
              <View style={styles.stillBelow}>{renderStillRow(tomorrowItem, false, cardInk)}</View>
            ) : null}

            {showMoreBadge ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={moreLabel}
                accessibilityState={{ expanded: false }}
                onPress={() => setStillOpen(true)}
                style={styles.stillMoreHit}
              >
                <View style={[styles.stillMoreBadge, { backgroundColor: badgeFill }]}>
                  <Text
                    style={{
                      color: cardInk,
                      fontFamily: TYPOGRAPHY.fontFamily.buttonBold,
                      fontSize: STILL_TO_DO_CARD.badgeTextSize,
                      lineHeight: STILL_TO_DO_CARD.badgeTextLine,
                    }}
                  >
                    {moreLabel}
                  </Text>
                </View>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={[styles.stillEmptyCard, { backgroundColor: m3.slabGradient ? "transparent" : m3.slab }]}>
            {m3.slabGradient ? (
              <VerticalGradientFill colors={m3.slabGradient} radius={CARE_NEXT_CARD.radius} idKey="today-empty" />
            ) : null}
            <View style={[styles.stillEmptyBand, { backgroundColor: m3.heroBand }]}>
              <Text style={[styles.stillEmptyTitle, { color: m3.onSlab }]}>All good</Text>
              <Text style={[styles.stillEmptyBody, { color: m3.onSlab }]}>
                There are no due medications, supplies, or upcoming appointments right now.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add a supply"
              hitSlop={{ top: CARE_NEXT_CARD.buttonHitSlop, bottom: CARE_NEXT_CARD.buttonHitSlop }}
              onPress={() => {
                const cached = getMedicalSupplyKitListCache(user.id);
                if (cached == null || needsMedicalSuppliesSetup(cached.length)) {
                  navigation.navigate("MedicalSuppliesSetup", { startStep: SUPPLIES_SETUP_STEP_INTRO });
                  return;
                }
                navigation.navigate("MedicalSupplies");
              }}
              style={[styles.stillEmptyButton, { backgroundColor: m3.slabButton }]}
            >
              {({ pressed }) => (
                <>
                  {pressed ? (
                    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: m3.slabButtonPressed }]} />
                  ) : null}
                  <View accessible={false} importantForAccessibility="no-hide-descendants">
                    <FlareLucideIcon
                      icon={FLARE_CHROME_LUCIDE.add}
                      size={CARE_NEXT_CARD.buttonIconSize}
                      color={m3.onSlabButton}
                      strokeWidth={CARE_NEXT_CARD.buttonIconStroke}
                    />
                  </View>
                  <Text style={[styles.stillEmptyButtonLabel, { color: m3.onSlabButton }]}>Add a supply</Text>
                </>
              )}
            </Pressable>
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
          <View pointerEvents="none" style={[styles.metricsDivider, { backgroundColor: colors.isDark ? HAIRLINE.colorDark : HAIRLINE.colorLight }]} />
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
    paddingRight: HEADER_OVERFLOW_DOTS_INSET,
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
    overflow: "hidden",
    paddingTop: STILL_TO_DO_CARD.cardPadTop,
    paddingBottom: STILL_TO_DO_CARD.cardPadBottom,
    paddingHorizontal: STILL_TO_DO_CARD.cardPadH,
  },
  stillBand: {
    borderRadius: STILL_TO_DO_CARD.bandRadius,
    paddingTop: STILL_TO_DO_CARD.bandPadTop,
    paddingBottom: STILL_TO_DO_CARD.bandPadBottom,
    paddingHorizontal: STILL_TO_DO_CARD.bandPadH,
  },
  stillStack: {},
  stillTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  stillTitle: {
    flex: 1,
    minWidth: 0,
    fontFamily: TYPOGRAPHY.fontFamily.heroTitle,
  },
  stillTimePill: {
    borderRadius: STILL_TO_DO_CARD.pillRadius,
    paddingHorizontal: STILL_TO_DO_CARD.pillPadH,
    paddingVertical: STILL_TO_DO_CARD.pillPadV,
    justifyContent: "center",
  },
  stillDivider: {
    height: 1,
    marginTop: STILL_TO_DO_CARD.bandToDivider,
  },
  stillBelow: {
    marginTop: STILL_TO_DO_CARD.dividerToBelow,
    paddingHorizontal: STILL_TO_DO_CARD.bandPadH,
  },
  stillMoreHit: {
    minHeight: MIN_TAP_TARGET,
    minWidth: MIN_TAP_TARGET,
    marginTop: STILL_TO_DO_CARD.dividerToBelow,
    marginLeft: STILL_TO_DO_CARD.bandPadH,
    alignSelf: "flex-start",
    justifyContent: "center",
  },
  stillMoreBadge: {
    alignSelf: "flex-start",
    borderRadius: STILL_TO_DO_CARD.badgeRadius,
    paddingHorizontal: STILL_TO_DO_CARD.badgePadH,
    paddingVertical: STILL_TO_DO_CARD.badgePadV,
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
    // Halved so the line between rows sits centred without widening the row spacing.
    gap: TODAY_M3_LAYOUT.rowGap / 2,
  },
  quietRow: {},
  // Same treatment as the Care Next appointment card when nothing is booked.
  stillEmptyCard: {
    marginTop: TODAY_M3_LAYOUT.greetingToStillCard,
    borderRadius: CARE_NEXT_CARD.radius,
    overflow: "hidden",
    padding: SPACING.card,
  },
  stillEmptyBand: {
    minHeight: CARE_NEXT_CARD.bandHeight,
    borderRadius: CARE_NEXT_CARD.bandRadius,
    marginHorizontal: 0,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  stillEmptyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: CARE_NEXT_CARD.emptyTitleSize,
    lineHeight: CARE_NEXT_CARD.whenLine,
    marginBottom: CARE_NEXT_CARD.whenToWhere,
  },
  stillEmptyBody: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: CARE_NEXT_CARD.whereSize,
    lineHeight: CARE_NEXT_CARD.whereLine,
  },
  stillEmptyButton: {
    marginTop: 10,
    marginHorizontal: 0,
    minHeight: CARE_NEXT_CARD.buttonHeight,
    borderRadius: CARE_NEXT_CARD.buttonRadius,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: CARE_NEXT_CARD.buttonGap,
  },
  stillEmptyButtonLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: CARE_NEXT_CARD.buttonLabelSize,
    lineHeight: CARE_NEXT_CARD.buttonLabelLine,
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
    fontSize: TODAY_M3_LAYOUT.bandTitleSize,
    lineHeight: TODAY_M3_LAYOUT.bandTitleLineHeight,
  },
  timelineLabel: {
    flex: 1,
    minWidth: 0,
  },
  visitName: {
    flexShrink: 1,
  },
  visitTimeLink: {
    flexGrow: 1,
    flexShrink: 1,
    height: HAIRLINE.weight,
    marginLeft: SPACING.sm,
    alignSelf: "center",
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
    width: HAIRLINE.weight,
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
