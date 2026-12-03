import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { PAGE_EDGE_WASH } from "../lib/slateSage";

/** Edge wash rising from the bottom of Today and Care, behind the nav. */
export function PageFooterWash({ isDark, height, washId }: { isDark: boolean; height: number; washId: string }) {
  const edge = isDark ? PAGE_EDGE_WASH.darkBottom : PAGE_EDGE_WASH.lightBottom;
  return (
    <View pointerEvents="none" style={[styles.wash, { height }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={washId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={edge} stopOpacity={0} />
            <Stop offset="1" stopColor={edge} stopOpacity={1} />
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
