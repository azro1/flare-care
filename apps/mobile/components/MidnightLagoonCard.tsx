import React from "react";
import { View, ViewStyle, StyleSheet } from "react-native";
import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, RADIUS } from "../designTokens";

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
  /** Kept so existing screens still compile. The wash is off on every card. */
  flat?: boolean;
};

export function Card({ children, style, noPadding }: CardProps) {
  const colors = useFlareColors();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.isDark ? SLATE_SAGE.trayCard : SLATE_SAGE_LIGHT.group,
          borderColor: colors.cardBorder,
          padding: noPadding ? 0 : SPACING.lg,
          shadowColor: colors.cardShadow.shadowColor,
          shadowOpacity: colors.isDark ? 0.2 : colors.cardShadow.shadowOpacity,
          shadowRadius: colors.cardShadow.shadowRadius,
          shadowOffset: colors.cardShadow.shadowOffset,
          elevation: colors.cardShadow.elevation,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.card,
    borderWidth: 0,
    marginBottom: SPACING.card,
    overflow: "hidden",
  },
});
