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
import { bottomTabBarScrollInset } from "../lib/layoutConstants";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

export function ActivityScreen({ user }: { user: SessionUser }) {
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();
  const [focused, setFocused] = useState(true);
  const [summary, setSummary] = useState<ActivityLogSummary | null>(null);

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
        <Card>
          <TrendsLoggingGraph
            userId={user.id}
            active={focused}
            variant="history"
            onSummary={setSummary}
          />
        </Card>
        {summary ? (
          <Card>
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
});
