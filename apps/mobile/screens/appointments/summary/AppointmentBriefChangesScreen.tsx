import { useRoute } from "@react-navigation/native";
import React, { useMemo } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { ScrollView } from "../../../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppointmentBriefScrollScreen } from "../../../components/AppointmentBriefScrollScreen";
import { Card } from "../../../components/MidnightLagoonCard";
import { SectionLabel } from "../../../components/MidnightLagoonSectionLabel";
import { flareFieldErrorStyle } from "../../../components/FlareInput";
import { SPACING, TYPOGRAPHY } from "../../../designTokens";
import type { AppointmentBriefRouteParams } from "../../../lib/appointmentBriefShared";
import { useAppointmentBrief } from "../../../lib/useAppointmentBrief";
import { useFlareColors } from "../../../theme";
import { type as textRoles } from "../../../theme/typography";
import { Brown_separator } from "../../../lib/brown_separator";

type SessionUser = { id: string };

export function AppointmentBriefChangesScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const route = useRoute<any>();
  const params = route.params as AppointmentBriefRouteParams;
  const { brief, loading, error } = useAppointmentBrief(user.id, params);
  const bottomPad = Math.max(insets.bottom, 16) + 24;

  const talkingPointItems = useMemo(
    () =>
      brief?.talkingPoints.map((point, index) => ({
        id: `point-${index}`,
        title: point,
        accessibilityLabel: point,
      })) ?? [],
    [brief?.talkingPoints],
  );

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <View style={styles.centered}>
          <ActivityIndicator color={c.primary} />
        </View>
      </View>
    );
  }

  if (error || !brief) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}
        >
          <Text style={errTextStyle}>{error || "Summary not available."}</Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <AppointmentBriefScrollScreen paddingTop={SPACING.xl}>
      <Card noPadding style={styles.detailsCard}>
        <SectionLabel style={styles.groupLabel}>Notable Changes</SectionLabel>
        {talkingPointItems.length === 0 ? (
          <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            No notable changes in this period.
          </Text>
        ) : (
          talkingPointItems.map((item, index) => (
            <View key={item.id}>
              {index > 0 ? <Brown_separator /> : null}
              <View style={styles.pointRow}>
                <Text style={[textRoles.row, { color: c.text }]}>{item.title}</Text>
              </View>
            </View>
          ))
        )}
      </Card>
    </AppointmentBriefScrollScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsCard: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
    marginBottom: 0,
  },
  groupLabel: {
    marginTop: SPACING.md,
    marginBottom: 0,
    marginHorizontal: SPACING.card,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    paddingHorizontal: SPACING.card,
    paddingBottom: SPACING.md,
  },
  pointRow: {
    paddingVertical: 11,
    paddingHorizontal: SPACING.card,
  },
});
