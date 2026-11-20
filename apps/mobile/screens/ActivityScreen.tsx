import React, { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView } from "../lib/scrollViews";
import { Card } from "../components/MidnightLagoonCard";
import {
  ActivityLogLegend,
  TrendsLoggingGraph,
  type ActivityLogSummary,
} from "../components/TrendsLoggingGraph";
import { SPACING } from "../designTokens";
import { SLATE_SAGE } from "../lib/slateSage";
import { bottomTabBarScrollInset, HISTORY_ACTIVITY_CARD_PAD } from "../lib/layoutConstants";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

export function ActivityScreen({ user }: { user: SessionUser }) {
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();
  const [focused, setFocused] = useState(true);
  const [summary, setSummary] = useState<ActivityLogSummary | null>(null);
  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : colors.card,
      shadowOpacity: 0,
      elevation: 0,
    },
  ];

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={[styles.scroll, { marginBottom: bottomTabBarScrollInset(insets.bottom) }]}
        contentContainerStyle={styles.scrollContent}
      >
        <Card style={cardStyle}>
          <TrendsLoggingGraph
            userId={user.id}
            active={focused}
            variant="history"
            onSummary={setSummary}
          />
        </Card>
        {summary ? (
          <Card style={cardStyle}>
            <ActivityLogLegend summary={summary} />
          </Card>
        ) : null}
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
  card: {
    padding: HISTORY_ACTIVITY_CARD_PAD,
  },
});
