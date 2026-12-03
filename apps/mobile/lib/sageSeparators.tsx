import React, { useState } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { SPACING } from "../designTokens";

/** Sage #5C7D68. Light 60%, dark 30%. Hairline only — no fill. */
export const SAGE_SEPARATOR_LIGHT = "rgba(92, 125, 104, 0.60)";
export const SAGE_SEPARATOR_DARK = "rgba(92, 125, 104, 0.30)";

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
};

export const sageCardSeparator = sageDivider;
export const sagePageSeparator = sageDivider;

export function SageDivider({ color }: { color: string }) {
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
        <View
          style={{
            position: "absolute",
            left,
            width: lineWidth,
            height: StyleSheet.hairlineWidth,
            top: "50%",
            marginTop: -StyleSheet.hairlineWidth / 2,
            backgroundColor: color,
          }}
        />
      ) : null}
    </View>
  );
}
