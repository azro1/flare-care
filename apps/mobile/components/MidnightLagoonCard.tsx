import React from "react";
import { View, ViewStyle, StyleSheet } from "react-native";
import { SLATE_SAGE } from "../lib/slateSage";
import { useFlareColors, type FlareColors } from "../theme";
import { SPACING, RADIUS } from "../designTokens";

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
  /** Kept so existing screens still compile. The wash is off on every card. */
  flat?: boolean;
};

type CardSurfaceOptions = {
  /** Pass null to keep the caller's own padding. Default is the Settings card padding. */
  padding?: number | null;
};

/**
 * Settings card chrome. One place for fill, radius, border, shadow, and padding.
 * Dark fill is the tray row. Light fill is the white card.
 */
export function cardSurfaceStyle(colors: FlareColors, options?: CardSurfaceOptions): ViewStyle {
  const padding = options?.padding === null ? undefined : (options?.padding ?? SPACING.lg);
  return {
    backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : colors.card,
    borderWidth: 0,
    borderRadius: RADIUS.card,
    ...(padding === undefined ? null : { padding }),
    shadowColor: colors.cardShadow.shadowColor,
    shadowOpacity: colors.isDark ? 0.2 : colors.cardShadow.shadowOpacity,
    shadowRadius: colors.cardShadow.shadowRadius,
    shadowOffset: colors.cardShadow.shadowOffset,
    elevation: colors.cardShadow.elevation,
    overflow: "hidden",
  };
}

export function Card({ children, style, noPadding }: CardProps) {
  const colors = useFlareColors();

  return (
    <View style={[cardSurfaceStyle(colors, { padding: noPadding ? null : undefined }), styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.card,
  },
});
