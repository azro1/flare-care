import React from "react";
import { View, ViewStyle, StyleSheet, type StyleProp } from "react-native";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { useFlareColors, type FlareColors } from "../theme";
import { SPACING, RADIUS } from "../designTokens";

type CardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
  /** Kept so existing screens still compile. The wash is off on every card. */
  flat?: boolean;
};

type CardSurfaceOptions = {
  /** Pass null to keep the caller's own padding. Default is the Settings card padding. */
  padding?: number | null;
};

/**
 * Shared card chrome. Fill is the Today Meds and Water surface.
 * No shadow: elevation plus overflow hidden paints a black frame on Android.
 */
export function cardSurfaceStyle(colors: FlareColors, options?: CardSurfaceOptions): ViewStyle {
  const m3 = todayMaterial3(colors.isDark);
  const padding = options?.padding === null ? undefined : (options?.padding ?? SPACING.lg);
  return {
    backgroundColor: m3.surfaceContainerHighest,
    borderWidth: 0,
    borderRadius: RADIUS.card,
    ...(padding === undefined ? null : { padding }),
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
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
