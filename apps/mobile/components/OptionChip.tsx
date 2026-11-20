import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { FLARE_BUTTON_DIALOG_MIN_HEIGHT } from "./FlareButton";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { useFlareColors } from "../theme";

export function OptionChip({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  const c = useFlareColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      disabled={disabled}
      hitSlop={{ top: 4, bottom: 4 }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? c.cta : c.inputBg,
          borderColor: selected ? c.cta : c.inputBorder,
        },
        pressed && !disabled && { opacity: 0.8 },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: selected ? c.onCta : c.text,
            fontFamily: selected ? TYPOGRAPHY.fontFamily.semibold : TYPOGRAPHY.fontFamily.regular,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: FLARE_BUTTON_DIALOG_MIN_HEIGHT,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.button,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
    includeFontPadding: false,
  },
});
