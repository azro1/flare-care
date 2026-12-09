import React, { useState } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

/** Top-to-bottom fill behind a card's content. Stretches with the card, clipped to its radius. */
export function VerticalGradientFill({
  colors,
  radius,
  idKey,
}: {
  colors: readonly [string, string];
  radius: number;
  idKey: string;
}) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Android keeps a gradient by id, so the id must change with the colours or a mode switch shows stale stops.
  const gradientId = `vfill-${idKey}-${colors.join("-").replace(/#/g, "")}`;
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, overflow: "hidden" }}
    >
      {size.w > 0 ? (
        // Rounded up so a fractional layout never leaves a hairline of the card's edge showing.
        <Svg key={gradientId} width={Math.ceil(size.w)} height={Math.ceil(size.h)}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors[0]} />
              <Stop offset="1" stopColor={colors[1]} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={Math.ceil(size.w)} height={Math.ceil(size.h)} fill={`url(#${gradientId})`} />
        </Svg>
      ) : null}
    </View>
  );
}
