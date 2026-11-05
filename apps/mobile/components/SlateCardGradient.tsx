import React, { useState } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { useFlareTheme } from "../theme";
import { SLATE_SAGE } from "../lib/slateSage";

/** Slate Sage cards. Dark mode only. Hero is 160°, other cards are 180°. */
export const SHOW_SLATE_CARD_GRADIENT = true;

export function SlateCardGradient({
  radius,
  idKey,
  variant = "card",
}: {
  radius: number;
  idKey: string;
  variant?: "card" | "greeting";
}) {
  const isDark = useFlareTheme().appearancePreference === "dark";
  const [size, setSize] = useState({ w: 0, h: 0 });
  if (!SHOW_SLATE_CARD_GRADIENT || !isDark) return null;
  const greeting = variant === "greeting";
  const glassTop = greeting ? SLATE_SAGE.greetingGlassTop : SLATE_SAGE.cardGlassTop;
  const glassBottom = greeting ? SLATE_SAGE.greetingGlassBottom : SLATE_SAGE.cardGlassBottom;
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: "absolute", zIndex: 0, top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, overflow: "hidden" }}
    >
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient
              id={`slate-${idKey}`}
              x1="0"
              y1="0"
              x2={greeting ? "0.34" : "0"}
              y2="1"
            >
              <Stop offset="0" stopColor={glassTop} />
              <Stop offset="1" stopColor={glassBottom} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.w} height={size.h} fill={`url(#slate-${idKey})`} />
          <Rect x={0} y={0} width={size.w} height={1} fill={SLATE_SAGE.insetHairline} />
        </Svg>
      ) : null}
    </View>
  );
}
