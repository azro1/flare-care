import React from "react";
import { StyleSheet, View } from "react-native";
import { SPACING } from "../designTokens";
import { useFlareColors } from "../theme";
import { todayMaterial3 } from "./todayMaterial3";

/**
 * The profile screen divider. One definition for every hairline.
 * Weight is a device hairline. Inset is 30 on each side (18 + 12).
 * Colour is the palette divider, set once as `outlineVariant` in todayMaterial3.
 */
export const HAIRLINE = {
  weight: StyleSheet.hairlineWidth,
  inset: 18 + SPACING.md,
  colorLight: todayMaterial3(false).outlineVariant,
  colorDark: todayMaterial3(true).outlineVariant,
} as const;

/** Profile divider. Inset, colour, and weight all come from this one line. */
export function Brown_separator() {
  const { isDark } = useFlareColors();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        alignSelf: "stretch",
        width: "100%",
        height: HAIRLINE.weight,
        marginTop: -(HAIRLINE.weight / 2),
        marginBottom: -(HAIRLINE.weight / 2),
      }}
    >
      <View
        style={{
          height: HAIRLINE.weight,
          marginHorizontal: HAIRLINE.inset,
          backgroundColor: isDark ? HAIRLINE.colorDark : HAIRLINE.colorLight,
        }}
      />
    </View>
  );
}
