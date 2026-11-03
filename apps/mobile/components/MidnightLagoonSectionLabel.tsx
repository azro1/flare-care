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
          color: colors.textMuted,
          fontFamily: TYPOGRAPHY.fontFamily.medium,
          fontSize: TYPOGRAPHY.type.overline.fontSize,
          lineHeight: TYPOGRAPHY.type.overline.lineHeight,
          letterSpacing: TYPOGRAPHY.type.overline.letterSpacing,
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
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    marginHorizontal: 2,
  },
});
