import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView } from "../lib/scrollViews";
import { Card } from "../components/MidnightLagoonCard";
import { SPACING } from "../designTokens";
import { type } from "../theme/typography";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { bottomTabBarScrollInset, TRACK_TILES, UNDER_CARD_LINK } from "../lib/layoutConstants";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

type HistoryCounts = {
  symptom: number | null;
  medication: number | null;
  wellbeing: number | null;
};

/** "No entries" / "1 entry" / "12 entries" — matches the Logs browse rows in the old app. */
function entryCountLabel(count: number | null): string {
  if (count === null) return "";
  if (count === 0) return "No entries";
  if (count === 1) return "1 entry";
  return `${count} entries`;
}

async function countRows(table: string, userId: string): Promise<number | null> {
  const { count, error } = await supabase
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  return error ? null : count ?? 0;
}

const ROW_HEIGHT = 56;
const ROW_CHEVRON = 18;

export function HistoryScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const m3 = todayMaterial3(colors.isDark);
  const insets = useSafeAreaInsets();
  const [counts, setCounts] = useState<HistoryCounts>({ symptom: null, medication: null, wellbeing: null });

  const load = useCallback(async () => {
    const [symptom, medication, wellbeing] = await Promise.all([
      countRows(TABLES.LOG_SYMPTOMS, user.id),
      countRows(TABLES.LOG_MEDICATIONS, user.id),
      countRows(TABLES.DAILY_WELLBEING, user.id),
    ]);
    setCounts({ symptom, medication, wellbeing });
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const rows = [
    {
      id: "symptom",
      label: "Symptoms",
      icon: FLARE_FEATURE_LUCIDE.symptoms,
      route: "SymptomHistory",
      count: counts.symptom,
    },
    {
      id: "medication",
      label: "Medications",
      icon: FLARE_FEATURE_LUCIDE.meds,
      route: "MedicationTrackingHistory",
      count: counts.medication,
    },
    {
      id: "wellbeing",
      label: "Wellbeing",
      icon: FLARE_FEATURE_LUCIDE.wellbeing,
      route: "Wellbeing",
      count: counts.wellbeing,
    },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: m3.surface }]}>
      <ScrollView
        style={[styles.scroll, { backgroundColor: m3.surface }]}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomTabBarScrollInset(insets.bottom) },
        ]}
      >
        <Card noPadding style={[styles.listCard, { marginBottom: 0 }]}>
          {rows.map((row) => {
            const value = entryCountLabel(row.count);
            return (
              <Pressable
                key={row.id}
                accessibilityRole="button"
                accessibilityLabel={value ? `${row.label}, ${value}` : row.label}
                onPress={() => navigation.navigate(row.route)}
                style={({ pressed }) => [
                  styles.row,
                  { backgroundColor: m3.surfaceContainerHighest },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={[styles.disc, { backgroundColor: m3.primary }]}>
                  <FlareLucideIcon
                    icon={row.icon}
                    size={TRACK_TILES.iconSize}
                    color={m3.onPrimary}
                    strokeWidth={FLARE_LUCIDE_STROKE}
                  />
                </View>
                <Text style={[styles.rowName, type.row, { color: m3.onSurface }]} numberOfLines={1}>
                  {row.label}
                </Text>
                <Text
                  style={[styles.rowCount, type.meta, { color: m3.onSurfaceVariant, fontVariant: ["tabular-nums"] }]}
                  numberOfLines={1}
                >
                  {value}
                </Text>
                <FlareLucideIcon
                  icon={FLARE_CHROME_LUCIDE.forward}
                  size={ROW_CHEVRON}
                  color={m3.onSurfaceVariant}
                  strokeWidth={FLARE_LUCIDE_STROKE}
                />
              </Pressable>
            );
          })}
        </Card>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Your activity"
          onPress={() => navigation.navigate("Activity")}
          style={styles.activityLink}
        >
          <Text
            style={[
              type.button,
              {
                color: colors.isDark ? UNDER_CARD_LINK.colorDark : UNDER_CARD_LINK.colorLight,
                fontSize: UNDER_CARD_LINK.fontSize,
              },
            ]}
          >
            Your activity
          </Text>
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
  },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  listCard: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    height: ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
  },
  rowName: {
    flex: 1,
    minWidth: 0,
    marginLeft: SPACING.md,
  },
  rowCount: {
    marginLeft: SPACING.md,
    marginRight: SPACING.sm,
  },
  activityLink: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: UNDER_CARD_LINK.gapFromCard,
    minHeight: TRACK_TILES.historyMinHeight,
  },
});
