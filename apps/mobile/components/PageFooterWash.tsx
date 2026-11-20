import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { SLATE_SAGE, SLATE_SAGE_LIGHT, SLATE_SAGE_STRIPE } from "../lib/slateSage";

/** Brown rising from the bottom of Today, behind the nav. */
export function PageFooterWash({ isDark, height, washId }: { isDark: boolean; height: number; washId: string }) {
  const edge = isDark ? SLATE_SAGE.trayCard : SLATE_SAGE_STRIPE;
  const page = isDark ? SLATE_SAGE.screen : SLATE_SAGE_LIGHT.screen;
  return (
    <View pointerEvents="none" style={[styles.wash, { height }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={washId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={page} />
            <Stop offset="1" stopColor={edge} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${washId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wash: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
