import { useRoute } from "@react-navigation/native";
import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { ScrollView } from "../../../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppointmentBriefScrollScreen } from "../../../components/AppointmentBriefScrollScreen";
import { BriefMetricCard } from "../../../components/BriefMetricCard";
import { flareFieldErrorStyle } from "../../../components/FlareInput";
import { SPACING, TYPOGRAPHY } from "../../../designTokens";
import { FLARE_CHROME_LUCIDE } from "../../../lib/flareLucideIcons";
import type { AppointmentBriefRouteParams } from "../../../lib/appointmentBriefShared";
import { reminderLabelFromMinutes } from "../../../lib/appointmentShared";
import { formatUkDate } from "../../../lib/formatUkDate";
import { formatTime12hFromHm } from "../../../lib/formatTime12h";
import { useAppointmentBrief } from "../../../lib/useAppointmentBrief";
import { useFlareColors } from "../../../theme";

type SessionUser = { id: string };

function clockTime(value: string | null | undefined): string {
  return formatTime12hFromHm(value) || value?.trim() || "Not set";
}

export function AppointmentBriefNextScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const route = useRoute<any>();
  const params = route.params as AppointmentBriefRouteParams;
  const { brief, loading, error } = useAppointmentBrief(user.id, params);
  const bottomPad = Math.max(insets.bottom, 16) + 24;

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

  const apt = brief.nextAppointment;

  return (
    <AppointmentBriefScrollScreen paddingTop={SPACING.xl}>
      {apt ? (
        <BriefMetricCard
          rows={[
            { id: "date", icon: FLARE_CHROME_LUCIDE.calendar, label: "Date", value: formatUkDate(apt.date) || "Not set" },
            { id: "time", icon: FLARE_CHROME_LUCIDE.time, label: "Time", value: clockTime(apt.time) },
            { id: "type", icon: FLARE_CHROME_LUCIDE.stethoscope, label: "Type", value: apt.type?.trim() || "Not set" },
            {
              id: "clinician",
              icon: FLARE_CHROME_LUCIDE.person,
              label: "Clinician",
              value: apt.clinician_name?.trim() || "Not set",
            },
            {
              id: "location",
              icon: FLARE_CHROME_LUCIDE.mapPin,
              label: "Location",
              value: apt.location?.trim() || "Not set",
            },
            {
              id: "reminder",
              icon: FLARE_CHROME_LUCIDE.bell,
              label: "Reminder",
              value: reminderLabelFromMinutes(apt.reminder_minutes_before),
            },
          ]}
        />
      ) : (
        <Text style={[styles.noDataText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
          No upcoming appointment found.
        </Text>
      )}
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
  noDataText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
});
