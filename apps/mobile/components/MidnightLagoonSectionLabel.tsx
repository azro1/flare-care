import React from "react";
import { Text, StyleSheet, TextStyle } from "react-native";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";

type SectionLabelProps = {
  children?: string;
  /** Same as children. Some screens pass the words this way. */
  text?: string;
  style?: TextStyle;
};

export function SectionLabel({ children, text, style }: SectionLabelProps) {
  const colors = useFlareColors();
  const label = children ?? text ?? "";

  return (
    <Text
      style={[
        styles.label,
        {
          color: colors.textSecondary,
          fontFamily: TYPOGRAPHY.fontFamily.semibold,
        },
        style,
      ]}
    >
      {label.toUpperCase()}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    letterSpacing: TYPOGRAPHY.letterSpacing.section,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    marginHorizontal: 2,
  },
});
