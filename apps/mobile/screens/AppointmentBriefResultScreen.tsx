import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Share, StyleSheet, Text, View } from "react-native";
import { BriefMetricCard } from "../components/BriefMetricCard";
import { AppointmentBriefScrollScreen } from "../components/AppointmentBriefScrollScreen";
import { flareFieldErrorStyle } from "../components/FlareInput";
import {
  formatAppointmentBriefText,
  formatBriefPeriodChoiceLabel,
  type AppointmentBriefRouteParams,
} from "../lib/appointmentBriefShared";
import { formatUkDate } from "../lib/formatUkDate";
import { withAppLockExternalUi } from "../lib/biometricLock";
import { useAppointmentBrief } from "../lib/useAppointmentBrief";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { FlareLucideIcon, FLARE_CHROME_LUCIDE, FLARE_TAB_LUCIDE } from "../lib/flareLucideIcons";
import { APPOINTMENT_DETAIL, SUMMARY_BRIEF } from "../lib/layoutConstants";
import { useFlareColors } from "../theme";
import { AppointmentBriefEmailSheet } from "./AppointmentBriefEmailSheet";

type SessionUser = { id: string };

export function AppointmentBriefResultScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const route = useRoute<any>();
  const params = route.params as AppointmentBriefRouteParams;
  const { brief, weeks, loading, error } = useAppointmentBrief(user.id, params);
  const [emailOpen, setEmailOpen] = useState(false);

  const briefText = useMemo(() => (brief ? formatAppointmentBriefText(brief, weeks) : ""), [brief, weeks]);

  const handleShare = async () => {
    if (!briefText) return;
    try {
      await withAppLockExternalUi(() =>
        Share.share({ message: briefText, title: `Appointment Summary (${weeks} weeks)` }),
      );
    } catch {
      // user cancelled
    }
  };

  const periodChoiceLabel = formatBriefPeriodChoiceLabel(params);
  const customDateRange =
    params.mode === "custom" && brief
      ? `${formatUkDate(brief.period.start)} – ${formatUkDate(brief.period.end)}`
      : null;

  const nextSubtitle = brief?.nextAppointment
    ? [formatUkDate(brief.nextAppointment.date), brief.nextAppointment.type?.trim()].filter(Boolean).join(" · ")
    : "No upcoming appointment";

  const onPressNavItem = useCallback(
    (id: string) => {
      if (id === "health") navigation.navigate("AppointmentBriefHealth", params);
      else if (id === "next") navigation.navigate("AppointmentBriefNext", params);
      else if (id === "changes") navigation.navigate("AppointmentBriefChanges", params);
    },
    [navigation, params],
  );

  return (
    <>
      <AppointmentBriefScrollScreen paddingTop={SPACING.xl}>
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={c.primary} />
            <Text style={[styles.muted, { color: c.textMuted, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Building summary…</Text>
          </View>
        ) : error ? (
          <Text style={errTextStyle}>{error}</Text>
        ) : brief ? (
          <>
            <BriefMetricCard
              label={periodChoiceLabel}
              note={customDateRange}
              rows={[
                {
                  id: "health",
                  icon: FLARE_TAB_LUCIDE.care,
                  label: "Health Overview",
                  value: "Symptoms, bowel, weight, medications",
                  accessibilityLabel: "Health Overview",
                  onPress: () => onPressNavItem("health"),
                },
                {
                  id: "next",
                  icon: FLARE_CHROME_LUCIDE.calendar,
                  label: "Next Appointment",
                  value: nextSubtitle,
                  accessibilityLabel: "Next Appointment",
                  onPress: () => onPressNavItem("next"),
                },
                {
                  id: "changes",
                  icon: FLARE_CHROME_LUCIDE.message,
                  label: "What Changed",
                  value: `${brief.talkingPoints.length} talking point${brief.talkingPoints.length === 1 ? "" : "s"}`,
                  accessibilityLabel: "What Changed",
                  onPress: () => onPressNavItem("changes"),
                },
              ]}
            />

            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Share"
                onPress={handleShare}
                style={[styles.actionButton, { backgroundColor: c.cta }]}
              >
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.shareUp} size={SUMMARY_BRIEF.buttonIcon} color={c.onCta} />
                <Text style={[styles.actionLabel, { color: c.onCta, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Share</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Email"
                onPress={() => setEmailOpen(true)}
                style={[styles.actionButton, styles.emailButton, { backgroundColor: c.card, borderColor: c.cardBorder }]}
              >
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.mail} size={SUMMARY_BRIEF.buttonIcon} color={c.text} />
                <Text style={[styles.actionLabel, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Email</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </AppointmentBriefScrollScreen>

      <AppointmentBriefEmailSheet visible={emailOpen} brief={brief} briefText={briefText} onClose={() => setEmailOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
    gap: SPACING.md,
  },
  muted: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  actionRow: {
    flexDirection: "row",
    gap: SUMMARY_BRIEF.buttonGap,
    marginTop: APPOINTMENT_DETAIL.heroPadding,
  },
  actionButton: {
    flex: 1,
    minWidth: 0,
    height: SUMMARY_BRIEF.buttonHeight,
    borderRadius: RADIUS.button,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
  emailButton: {
    borderWidth: 1,
  },
  actionLabel: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
  },
});
