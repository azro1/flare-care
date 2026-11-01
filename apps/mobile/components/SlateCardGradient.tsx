import React, { useState } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { useFlareTheme } from "../theme";

/** Dark option C (deep slate): vertical card gradient #24262B -> #1F2125 + faint top highlight. Dark mode only. */
export const SHOW_SLATE_CARD_GRADIENT = true;

export function SlateCardGradient({ radius, idKey }: { radius: number; idKey: string }) {
  const isDark = useFlareTheme().appearancePreference === "dark";
  const [size, setSize] = useState({ w: 0, h: 0 });
  if (!SHOW_SLATE_CARD_GRADIENT || !isDark) return null;
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, overflow: "hidden" }}
    >
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id={`slate-${idKey}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#24262B" />
              <Stop offset="1" stopColor="#1F2125" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.w} height={size.h} fill={`url(#slate-${idKey})`} />
          <Rect x={radius / 2} y={0} width={Math.max(0, size.w - radius)} height={1} fill="rgba(255,255,255,0.045)" />
        </Svg>
      ) : null}
    </View>
  );
}