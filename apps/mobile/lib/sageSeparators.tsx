import React, { useState } from "react";
import { Image, StyleSheet, View, type ViewStyle } from "react-native";
import { SPACING } from "../designTokens";
import { useFlareColors } from "../theme";

/** 1080×1. Light line #A9998E, dark line #514840. */
const HAIRLINE_LIGHT = require("../assets/hairline/hareline-light.png");
const HAIRLINE_DARK = require("../assets/hairline/hareline-dark.png");

/** Outline variant. Light #CCC5C2, dark #4A4644. Hairline only. */
export const SAGE_SEPARATOR_LIGHT = "#CCC5C2";
export const SAGE_SEPARATOR_DARK = "#4A4644";

/** Same inset on both sides. Legal rows use 18 for the icon plus the 12 gap. */
export const SAGE_SEPARATOR_INSET = 18 + SPACING.md;

export function sageSeparatorColor(isDark: boolean): string {
  return isDark ? SAGE_SEPARATOR_DARK : SAGE_SEPARATOR_LIGHT;
}

/** Host spans the positioning parent. The line is placed from the measured width. */
export const sageDivider: ViewStyle = {
  position: "absolute",
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
  overflow: "hidden",
};

export const sageCardSeparator = sageDivider;
export const sagePageSeparator = sageDivider;

/** Drawn from the hairline assets. Length is `SAGE_SEPARATOR_INSET` in from each side. */
export function SageDivider(_props: { color?: string }) {
  const { isDark } = useFlareColors();
  const [width, setWidth] = useState(0);
  const lineWidth = width > SAGE_SEPARATOR_INSET * 2 ? width - SAGE_SEPARATOR_INSET * 2 : 0;
  const left = (width - lineWidth) / 2;

  return (
    <View
      pointerEvents="none"
      collapsable={false}
      style={sageDivider}
      onLayout={(event) => {
        const next = event.nativeEvent.layout.width;
        setWidth((current) => (current === next ? current : next));
      }}
    >
      {lineWidth > 0 ? (
        <Image
          source={isDark ? HAIRLINE_DARK : HAIRLINE_LIGHT}
          resizeMode="stretch"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={{
            position: "absolute",
            left,
            width: lineWidth,
            height: StyleSheet.hairlineWidth,
            top: 0,
          }}
        />
      ) : null}
    </View>
  );
}
