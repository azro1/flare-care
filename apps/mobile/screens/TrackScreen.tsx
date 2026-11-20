import React, { useCallback, useState } from "react";
import { View, StyleSheet, Pressable, Text, useWindowDimensions } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { SLATE_SAGE, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { AuroraBackground } from "../components/AuroraBackground";
import { SPACING } from "../designTokens";
import { type } from "../theme/typography";
import { FlareLucideIcon, FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE } from "../lib/flareLucideIcons";
import { bottomTabBarScrollInset, TRACK_TILES } from "../lib/layoutConstants";
import { supabase, TABLES } from "../lib/supabase";
import { todayYmd } from "../lib/bowelMovementShared";
import { dashboardSnapshotByUserId } from "../lib/dashboardSnapshotCache";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import type { LucideIcon } from "../lib/flareLucideIcons";

type SessionUser = { id: string };

type TrackScreenProps = {
  user: SessionUser;
};

type TrackLoggedKey = "symptoms" | "wellbeing" | "medications" | "hydration" | "bowel" | "weight" | "output" | "intake";

type TrackLogged = Record<TrackLoggedKey, boolean>;

const EMPTY_LOGGED: TrackLogged = {
  symptoms: false,
  wellbeing: false,
  medications: false,
  hydration: false,
  bowel: false,
  weight: false,
  output: false,
  intake: false,
};

function loggedFromSnapshot(userId: string): TrackLogged {
  const summary = dashboardSnapshotByUserId[userId]?.todaySummary;
  if (!summary) return EMPTY_LOGGED;
  return {
    ...EMPTY_LOGGED,
    symptoms: summary.symptoms > 0,
    wellbeing: summary.wellbeingLogged,
    medications: summary.medicationTrackingLogged,
    hydration: summary.hydration > 0,
  };
}

function localDayRange(ymd: string): { start: string; end: string } {
  const match = ymd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const start = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

export function TrackScreen({ user }: TrackScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [logged, setLogged] = useState<TrackLogged>(() => loggedFromSnapshot(user.id));

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const today = todayYmd();
      const day = localDayRange(today);
      void (async () => {
        try {
          const [symptomsRes, wellbeingRes, medsRes, hydrationRes, bowelRes, weightRes, outputRes, intakeRes] =
            await Promise.all([
              supabase
                .from(TABLES.LOG_SYMPTOMS)
                .select("id")
                .eq("user_id", user.id)
                .gte("created_at", `${today}T00:00:00`)
                .limit(1),
              supabase.from(TABLES.DAILY_WELLBEING).select("id").eq("user_id", user.id).eq("date", today).maybeSingle(),
              supabase
                .from(TABLES.LOG_MEDICATIONS)
                .select("id")
                .eq("user_id", user.id)
                .gte("created_at", `${today}T00:00:00`)
                .limit(1),
              supabase.from(TABLES.DAILY_HYDRATION).select("glasses").eq("user_id", user.id).eq("date", today).maybeSingle(),
              supabase
                .from(TABLES.BOWEL_MOVEMENTS)
                .select("id")
                .eq("user_id", user.id)
                .gte("occurred_at", day.start)
                .lt("occurred_at", day.end)
                .limit(1),
              supabase.from(TABLES.TRACK_WEIGHT).select("id").eq("user_id", user.id).eq("date", today).limit(1),
              supabase
                .from(TABLES.TRACK_OUTPUT)
                .select("id")
                .eq("user_id", user.id)
                .gte("occurred_at", day.start)
                .lt("occurred_at", day.end)
                .limit(1),
              supabase
                .from(TABLES.TRACK_INTAKE)
                .select("id")
                .eq("user_id", user.id)
                .gte("occurred_at", day.start)
                .lt("occurred_at", day.end)
                .limit(1),
            ]);
          if (cancelled) return;
          setLogged({
            symptoms: (symptomsRes.data?.length ?? 0) > 0,
            wellbeing: Boolean(wellbeingRes.data?.id),
            medications: (medsRes.data?.length ?? 0) > 0,
            hydration: (hydrationRes.data?.glasses ?? 0) > 0,
            bowel: (bowelRes.data?.length ?? 0) > 0,
            weight: (weightRes.data?.length ?? 0) > 0,
            output: (outputRes.data?.length ?? 0) > 0,
            intake: (intakeRes.data?.length ?? 0) > 0,
          });
        } catch (error) {
          console.error("TrackScreen logged-today fetch failed:", error);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [user.id]),
  );

  const logTiles: Array<{ key: TrackLoggedKey; icon: LucideIcon; label: string; onPress: () => void }> = [
    { key: "symptoms", icon: FLARE_FEATURE_LUCIDE.symptoms, label: "Symptoms", onPress: () => navigation.navigate("SymptomLogWizard") },
    { key: "wellbeing", icon: FLARE_FEATURE_LUCIDE.wellbeing, label: "Wellbeing", onPress: () => navigation.navigate("WellbeingWizard") },
    { key: "medications", icon: FLARE_FEATURE_LUCIDE.meds, label: "Medications", onPress: () => navigation.navigate("MedicationTrackingWizard") },
    { key: "hydration", icon: FLARE_FEATURE_LUCIDE.hydration, label: "Fluid in", onPress: () => navigation.navigate("Hydration") },
    { key: "intake", icon: FLARE_FEATURE_LUCIDE.intake, label: "Food & drink", onPress: () => navigation.navigate("Intake") },
    { key: "weight", icon: FLARE_FEATURE_LUCIDE.weight, label: "Weight", onPress: () => navigation.navigate("Weight") },
    { key: "output", icon: FLARE_FEATURE_LUCIDE.output, label: "Fluid out", onPress: () => navigation.navigate("Output") },
    { key: "bowel", icon: FLARE_FEATURE_LUCIDE.bowel, label: "Bowel", onPress: () => navigation.navigate("Bowel") },
  ];

  const tileWidth = (windowWidth - SPACING.screen * 2 - TRACK_TILES.gap) / 2;
  const chip = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const renderTiles = (tiles: typeof logTiles) => (
    <View style={styles.grid}>
      {Array.from({ length: Math.ceil(tiles.length / 2) }, (_, rowIndex) => {
        const row = tiles.slice(rowIndex * 2, rowIndex * 2 + 2);
        return (
          <View key={row[0].key} style={styles.row}>
            {row.map((tile) => {
              const loggedToday = logged[tile.key];
              return (
              <Pressable
                key={tile.key}
                accessibilityRole="button"
                accessibilityLabel={loggedToday ? `${tile.label}, logged today` : tile.label}
                onPress={tile.onPress}
                style={[
                  styles.tile,
                  { width: tileWidth, backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : colors.card },
                ]}
              >
                <View style={[styles.disc, { backgroundColor: chip.circle }]}>
                  <FlareLucideIcon
                    icon={tile.icon}
                    size={TRACK_TILES.iconSize}
                    color={chip.icon}
                    strokeWidth={FLARE_LUCIDE_STROKE}
                  />
                </View>
                <View style={styles.labelRow}>
                  <Text numberOfLines={1} style={[styles.tileLabel, type.row, { color: colors.text }]}>
                    {tile.label}
                  </Text>
                  {loggedToday ? <View style={[styles.dot, { backgroundColor: colors.progressFill }]} /> : null}
                </View>
              </Pressable>
              );
            })}
          </View>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.screenSolid }]}>
      <AuroraBackground light={!colors.isDark} />
      <ScrollView
        style={[styles.scroll, { backgroundColor: "transparent" }]}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 6, paddingBottom: bottomTabBarScrollInset(insets.bottom) },
        ]}
      >
        <View style={styles.menuRow}>
          <HeaderOverflowMenu navigation={navigation} routeName="Track" edgePadding={0} compact />
        </View>

        <Text style={[styles.sectionTitle, type.sectionHeading, { color: colors.text }]}>Check-ins</Text>
        {renderTiles(logTiles.slice(0, 3))}

        <Text style={[styles.sectionTitle, styles.sectionFollow, type.sectionHeading, { color: colors.text }]}>
          Daily logs
        </Text>
        {renderTiles(logTiles.slice(3))}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="History"
          onPress={() => navigation.navigate("History")}
          style={styles.historyButton}
        >
          <Text style={[type.button, { color: colors.accent }]}>History</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    overflow: "visible",
    backgroundColor: "transparent",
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
  sectionTitle: {
    marginBottom: TRACK_TILES.titleGap,
  },
  sectionFollow: {
    marginTop: TRACK_TILES.sectionGap,
  },
  historyButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: TRACK_TILES.historyGap,
    minHeight: TRACK_TILES.historyMinHeight,
  },
  grid: {
    gap: TRACK_TILES.gap,
  },
  row: {
    flexDirection: "row",
    gap: TRACK_TILES.gap,
  },
  tile: {
    flex: 0,
    minWidth: 0,
    height: TRACK_TILES.height,
    paddingLeft: TRACK_TILES.discInset,
    paddingRight: SPACING.lg,
    borderRadius: TRACK_TILES.radius,
    borderWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: TRACK_TILES.iconGap,
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  labelRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  tileLabel: {
    flexShrink: 1,
  },
  dot: {
    width: TRACK_TILES.dot,
    height: TRACK_TILES.dot,
    borderRadius: TRACK_TILES.dot / 2,
  },
});
