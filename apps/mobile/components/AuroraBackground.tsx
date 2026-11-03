import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "../lib/slateSage";

/** Flat vertical wash. No radial glows. */
export function AuroraBackground({ light = false }: { light?: boolean }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const top = light ? SLATE_SAGE_LIGHT.screen : SLATE_SAGE.bg;
  const mid = light ? SLATE_SAGE_LIGHT.screenMid : SLATE_SAGE.bgMid;
  const bottom = light ? SLATE_SAGE_LIGHT.screenBottom : SLATE_SAGE.bgDeep;
  const id = light ? "slateSageBgLight" : "slateSageBg";
  return (
    <View
      pointerEvents="none"
      style={styles.fill}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={top} />
              <Stop offset="0.5" stopColor={mid} />
              <Stop offset="1" stopColor={bottom} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.w} height={size.h} fill={`url(#${id})`} />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject },
});
