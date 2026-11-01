import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, View, Text, StyleSheet, type LayoutChangeEvent } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useFlareColors } from "../theme";
import { SlateCardGradient } from "./SlateCardGradient";
import { SPACING, TYPOGRAPHY, DIMENSIONS } from "../designTokens";

const WAVE_AMP = SPACING.sm;
/** Same solid crest on My meds and My hydration. */
export const MEDS_CREST_STROKE = 3;
const CREST_PAD = MEDS_CREST_STROKE / 2;
const WAVE_BOX = WAVE_AMP + MEDS_CREST_STROKE;
/** s1 stat-tile corner radius (mockup .stat-tile). */
const STAT_TILE_RADIUS = 24;

function crestY(tileWidth: number, amp: number, x: number): number {
  return CREST_PAD + amp / 2 - Math.sin((x / tileWidth) * Math.PI * 2) * (amp / 2);
}

/** One repeat per tile width, drawn twice so a sideways loop has no seam. */
function surfaceWavePath(tileWidth: number, amp: number): string {
  const span = tileWidth * 2;
  const steps = 32;
  const bottom = WAVE_BOX;
  let d = "";
  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * span;
    const y = crestY(tileWidth, amp, x);
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += ` L ${span} ${bottom} L 0 ${bottom} Z`;
  return d;
}

/** Open crest path matching the top of surfaceWavePath (no fill close). */
function surfaceCrestPath(tileWidth: number, amp: number): string {
  const span = tileWidth * 2;
  const steps = 32;
  let d = "";
  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * span;
    const y = crestY(tileWidth, amp, x);
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

type FillStatTileProps = {
  label: string;
  value: string;
  total: string;
  caption: string;
  /** 0 empty through 1 full. The fill rises from the bottom. */
  ratio: number;
  /** Opaque mix of the accent into the card colour. */
  fill: string;
  /** Wave crest stroke colour (s1 meds-crest / hydro-crest). */
  crest?: string;
  /** Crest thickness. Both tiles use 3. */
  crestWidth?: number;
  onPress?: () => void;
};

export function FillStatTile({
  label,
  value,
  total,
  caption,
  ratio,
  fill,
  crest,
  crestWidth = MEDS_CREST_STROKE,
  onPress,
}: FillStatTileProps) {
  const colors = useFlareColors();
  const level = Math.min(1, Math.max(0, ratio));
  const fillHeight = useRef(new Animated.Value(0)).current;
  const waveShift = useRef(new Animated.Value(0)).current;
  const [tileWidth, setTileWidth] = useState(0);
  const wavePath = useMemo(() => (tileWidth > 0 ? surfaceWavePath(tileWidth, WAVE_AMP) : ""), [tileWidth]);
  const crestPath = useMemo(() => (tileWidth > 0 ? surfaceCrestPath(tileWidth, WAVE_AMP) : ""), [tileWidth]);
  const crestColor = crest ?? colors.medsCrest;

  const onLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    setTileWidth((prev) => (prev === width ? prev : width));
  };

  useEffect(() => {
    Animated.timing(fillHeight, {
      toValue: level * DIMENSIONS.statTileHeight,
      duration: 400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [fillHeight, level]);

  useEffect(() => {
    if (tileWidth <= 0 || level <= 0 || level >= 1) return;
    waveShift.setValue(0);
    const loop = Animated.loop(
      Animated.timing(waveShift, {
        toValue: -tileWidth,
        duration: 3200,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [level, tileWidth, waveShift]);

  return (
    <Pressable
      onLayout={onLayout}
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? `${label}, ${value} of ${total}, ${caption}` : undefined}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          borderRadius: STAT_TILE_RADIUS,
          shadowColor: colors.cardShadow.shadowColor,
          shadowOpacity: colors.cardShadow.shadowOpacity,
          shadowRadius: colors.cardShadow.shadowRadius,
          shadowOffset: colors.cardShadow.shadowOffset,
          elevation: colors.cardShadow.elevation,
        },
      ]}
    >
      <SlateCardGradient radius={STAT_TILE_RADIUS} idKey={label} />
      <Animated.View pointerEvents="none" style={[styles.fill, { height: fillHeight, backgroundColor: fill }]} />
      {tileWidth > 0 && level > 0 && level < 1 ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.waveClip, { bottom: Animated.subtract(fillHeight, CREST_PAD), width: tileWidth }]}
        >
          <Animated.View style={{ width: tileWidth * 2, height: WAVE_BOX, transform: [{ translateX: waveShift }] }}>
            <Svg width={tileWidth * 2} height={WAVE_BOX}>
              <Path d={wavePath} fill={fill} />
              <Path
                d={crestPath}
                fill="none"
                stroke={crestColor}
                strokeWidth={crestWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        </Animated.View>
      ) : null}
      <Text style={[styles.label, { color: colors.tileLabel, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
        {label}
      </Text>
      <Text style={styles.valueRow}>
        <Text style={[styles.value, { color: colors.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>{value}</Text>
        <Text style={[styles.total, { color: colors.denom, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>
          /{total}
        </Text>
      </Text>
      <Text style={[styles.caption, { color: colors.tileLabel, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
        {caption}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: DIMENSIONS.statTileHeight,
    borderWidth: 1,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.card,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  waveClip: {
    position: "absolute",
    left: 0,
    height: WAVE_BOX,
    overflow: "hidden",
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  valueRow: {
    marginTop: SPACING.xs,
  },
  value: {
    fontSize: TYPOGRAPHY.fontSize.tileValue,
    lineHeight: TYPOGRAPHY.fontSize.tileValue,
  },
  total: {
    fontSize: TYPOGRAPHY.fontSize.stat,
  },
  caption: {
    marginTop: "auto",
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
});