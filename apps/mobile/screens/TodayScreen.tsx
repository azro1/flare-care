import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Text, Image, Pressable } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors, useFlareTheme } from "../theme";
import Svg, { Defs, RadialGradient, Stop, Rect } from "react-native-svg";
import { SlateCardGradient } from "../components/SlateCardGradient";
import { SPACING, DIMENSIONS, TYPOGRAPHY } from "../designTokens";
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
import { getGreetingLine, greetingToneForLine, type GreetingTone } from "../lib/greetingLine";

const MASCOT_BY_TONE: Record<GreetingTone, number> = {
  tough: require("../assets/mascot/flame-thin-tough.png"),
  mixed: require("../assets/mascot/flame-thin-mixed.png"),
  good: require("../assets/mascot/flame-thin-good.png"),
  new: require("../assets/mascot/flame-thin-new.png"),
};

/** TEMP preview: tap the mascot to cycle tough/mixed/good/new. Set MASCOT_TAP_PREVIEW = false to remove. */
const MASCOT_TAP_PREVIEW = true;
const MASCOT_TONES: GreetingTone[] = ["tough", "mixed", "good", "new"];
function MascotTapPreview({ tone }: { tone: GreetingTone }) {
  const [idx, setIdx] = useState<number | null>(null);
  const shown = idx === null ? tone : MASCOT_TONES[idx];
  const box = {
    position: "absolute" as const,
    zIndex: 50,
    elevation: 50,
    width: PLAIN_GREETING_CARD.mascotSize,
    height: PLAIN_GREETING_CARD.mascotSize,
    top: PLAIN_GREETING_CARD.mascotTop,
    right: PLAIN_GREETING_CARD.mascotRight,
  };
  const img = (
    <Image
      source={MASCOT_BY_TONE[shown]}
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ width: "100%", height: "100%" }}
      resizeMode="contain"
    />
  );
  if (!MASCOT_TAP_PREVIEW) return <View style={[box, { pointerEvents: "none" }]}>{img}</View>;
  return (
    <Pressable
      style={box}
      onPress={() => setIdx((i) => ((i === null ? MASCOT_TONES.indexOf(tone) : i) + 1) % MASCOT_TONES.length)}
    >
      {img}
    </Pressable>
  );
}
/** Temporarily hide greeting-card temperature while mascot perches on the corner. */
const SHOW_GREETING_TEMP = false;
/** Dark mode: soft ember glow behind the mascot on the greeting card (option B). */
const SHOW_EMBER_GLOW = false;
/** Dark-mode ember glow; measures its own size so it fills the whole card. */
function EmberGlow({ radius }: { radius: number }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, overflow: "hidden" }}
    >
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <RadialGradient
              id="emberGlow"
              gradientUnits="userSpaceOnUse"
              cx={size.w * 0.78}
              cy={size.h * 0.6}
              rx={size.w * 0.7}
              ry={size.h * 1.0}
            >
              <Stop offset="0" stopColor="#FF7A1A" stopOpacity={0.16} />
              <Stop offset="0.5" stopColor="#FF7A1A" stopOpacity={0.06} />
              <Stop offset="1" stopColor="#FF7A1A" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={size.w} height={size.h} fill="url(#emberGlow)" />
        </Svg>
      ) : null}
    </View>
  );
}import { fetchWeatherMeta, getCachedWeather, storeWeatherOnSnapshot, type WeatherMeta } from "../lib/weatherShared";
import { FlareLucideIcon, FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE, owmIconIdToLucide } from "../lib/flareLucideIcons";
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
  const isDarkMode = useFlareTheme().appearancePreference === "dark";
  const insets = useSafeAreaInsets();

  const userName = (user.displayName ?? "").trim().split(/\s+/)[0] || "there";
  const greetingName = (user.displayName ?? "").trim().split(/\s+/)[0] ?? "";
  const [medsTaken, setMedsTaken] = useState(0);
  const [medsTotal, setMedsTotal] = useState(0);
  const [hydration, setHydration] = useState(0);
  const [hydrationTarget, setHydrationTarget] = useState(() => getHydrationTargetSnapshot(user.id));
  const [still, setStill] = useState<TodayStillSnapshot | null>(() => seedStill(user.id));
  const [period, setPeriod] = useState<GreetingScenePeriod>(() =>
    greetingPeriodForHour(new Date().getHours()),
  );
  const [encourageLine, setEncourageLine] = useState("");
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
          setMedsTotal(activeMeds.length);
          setMedsTaken(activeMeds.filter((item) => takenSet.has(String(item.id))).length);
          setHydration(hydrationRes.data?.glasses ?? 0);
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
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    marginVertical: 0,
    minHeight: 54,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: colors.cardShadow.shadowColor,
    shadowOpacity: colors.cardShadow.shadowOpacity,
    shadowRadius: colors.cardShadow.shadowRadius,
    shadowOffset: colors.cardShadow.shadowOffset,
    elevation: colors.cardShadow.elevation,
  } as const;
  const hydrationRatio = hydrationTarget > 0 ? hydration / hydrationTarget : 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 },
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
            {SHOW_EMBER_GLOW && isDarkMode ? <EmberGlow radius={PLAIN_GREETING_CARD.borderRadius} /> : null}
            {isDarkMode ? (
              <SlateCardGradient radius={PLAIN_GREETING_CARD.borderRadius} idKey="greeting" />
            ) : null}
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
                    color: colors.textMuted,
                    fontFamily: TYPOGRAPHY.fontFamily.regular,
                    fontSize: TYPOGRAPHY.fontSize.sm,
                  },
                ]}
                numberOfLines={1}
              >
                {formatUkCheckInDate()}
              </Text>
              {SHOW_GREETING_TEMP && weather?.temp != null ? (
                <View style={styles.greetingWeather}>
                  <FlareLucideIcon
                    icon={owmIconIdToLucide(weather.icon)}
                    size={TYPOGRAPHY.fontSize.md}
                    color={colors.textMuted}
                    strokeWidth={FLARE_LUCIDE_STROKE}
                  />
                  <Text
                    style={[
                      styles.greetingTemp,
                      {
                        color: colors.text,
                        fontFamily: TYPOGRAPHY.fontFamily.medium,
                        fontSize: TYPOGRAPHY.fontSize.sm,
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
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: PLAIN_GREETING_CARD.greetingFontSize,
                  lineHeight: PLAIN_GREETING_CARD.greetingLineHeight,
                  letterSpacing:
                    PLAIN_GREETING_CARD.greetingFontSize * PLAIN_GREETING_CARD.greetingLetterSpacingRatio,
                  marginBottom: PLAIN_GREETING_CARD.greetingMarginBottom,
                  paddingRight: 0,
                },
              ]}
              numberOfLines={2}
            >
              {greetingName ? `${greetingPeriodTitle(period)}, ${greetingName}` : greetingPeriodTitle(period)}
            </Text>
            {encourageLine ? (
              <Text
                style={[
                  styles.greetingEncourage,
                  {
                    color: colors.textSecondary,
                    fontFamily: TYPOGRAPHY.fontFamily.regular,
                    fontSize: PLAIN_GREETING_CARD.lineFontSize,
                    lineHeight: PLAIN_GREETING_CARD.lineLineHeight,
                    paddingRight: PLAIN_GREETING_CARD.mascotSize - 10,
                  },
                ]}
                numberOfLines={3}
              >
                {encourageLine}
              </Text>
            ) : null}
          </View>
          <MascotTapPreview tone={greetingToneForLine(encourageLine)} />
        </View>

        <View style={styles.statRings}>
          <FillStatTile
            label="Meds"
            value={String(medsTaken)}
            total={String(medsTotal)}
            caption="taken today"
            ratio={medsRatio}
            fill={colors.medsFill}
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
            crest={colors.hydrationCrest}
            crestWidth={MEDS_CREST_STROKE}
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
                        color: colors.accentTodo,
                        fontFamily: TYPOGRAPHY.fontFamily.semibold,
                        fontSize: TYPOGRAPHY.fontSize.sm,
                      }}
                    >
                      {stillLeft} left today
                    </Text>
                  </View>
                  {stillProgressRatio != null ? (
                    <View
                      style={[
                        styles.stillProgressTrack,
                        { backgroundColor: colors.progressTrack },
                      ]}
                    >
                      <View
                        style={{
                          height: "100%",
                          width: `${Math.min(100, Math.max(0, stillProgressRatio * 100))}%`,
                          backgroundColor: colors.progressFill,
                          borderRadius: 999,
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
                  slateRadius={18}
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
                  slateRadius={18}
                  label={stillMed.count === 1 ? "1 med not taken" : `${stillMed.count} meds not taken`}
                  onPress={() => navigation.navigate("Meds")}
                  style={stillRowStyle}
                />
              ) : null}
              {stillSupply ? (
                <TrayRow
                  plain
                  slate
                  slateRadius={18}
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
                  slateRadius={18}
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
  greetingMascot: { pointerEvents: "none",
    position: "absolute",
    zIndex: 5,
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
  },
  greetingTemp: {},
  greetingTitle: {},
  greetingEncourage: {},
  statRings: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: DIMENSIONS.statTileGap,
    marginBottom: SPACING.screen,
  },
  stillHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  stillProgressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: SPACING.lg,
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
