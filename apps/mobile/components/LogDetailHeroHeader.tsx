import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { HeroCard } from "./MidnightLagoonHeroCard";
import { APPOINTMENT_DETAIL, LOG_DETAIL_HEADER } from "../lib/layoutConstants";
import { SLATE_SAGE, TILE_CHIP } from "../lib/slateSage";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { useFlareColors } from "../theme";

export function LogDetailHeroHeader({
  title,
  whenLine,
  statusLabel,
}: {
  title: string;
  whenLine?: string;
  statusLabel?: string;
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const fill = c.isDark ? SLATE_SAGE.trayRow : LOG_DETAIL_HEADER.lightFill;
  const titleColor = c.isDark ? c.mossCardText : LOG_DETAIL_HEADER.lightTitle;
  const whenColor = c.isDark ? c.mossCardText : LOG_DETAIL_HEADER.lightWhen;

  return (
    <HeroCard
      fillStart={fill}
      fillEnd={fill}
      style={[
        styles.hero,
        {
          borderColor: c.mossCardBorder,
          shadowColor: c.cardShadow.shadowColor,
          shadowOpacity: c.isDark ? 0.2 : c.cardShadow.shadowOpacity,
          shadowRadius: c.cardShadow.shadowRadius,
          shadowOffset: c.cardShadow.shadowOffset,
          elevation: c.cardShadow.elevation,
        },
      ]}
    >
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: titleColor, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>{title}</Text>
        {statusLabel ? (
          <View style={[styles.pill, { backgroundColor: chip.circle }]}>
            <Text style={[styles.pillText, { color: chip.icon, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              {statusLabel}
            </Text>
          </View>
        ) : null}
      </View>
      {whenLine ? (
        <Text style={[styles.when, { color: whenColor, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{whenLine}</Text>
      ) : null}
    </HeroCard>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 0,
    paddingTop: SPACING.xl,
    paddingBottom: APPOINTMENT_DETAIL.heroPadding,
    paddingHorizontal: APPOINTMENT_DETAIL.heroPadding,
    borderWidth: 0,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
    marginBottom: SPACING.xxs,
  },
  title: {
    flex: 1,
    minWidth: 0,
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
  },
  pill: {
    flexShrink: 0,
    borderRadius: RADIUS.pill,
    paddingVertical: APPOINTMENT_DETAIL.pillPadY,
    paddingHorizontal: APPOINTMENT_DETAIL.pillPadX,
  },
  pillText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.04,
    textTransform: "uppercase",
  },
  when: {
    fontSize: TYPOGRAPHY.fontSize.button,
  },
});
