import React, { useLayoutEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, View, Text, StyleSheet, type LayoutChangeEvent } from "react-native";
import Svg, { Defs, G, LinearGradient, Path, Stop } from "react-native-svg";
import { useFlareColors } from "../theme";
import { SlateCardGradient } from "./SlateCardGradient";
import { SPACING, TYPOGRAPHY, DIMENSIONS, RADIUS } from "../designTokens";
import { SLATE_SAGE } from "../lib/slateSage";

/** Kept so Today can still import it. The water has no crest line. */
export const MEDS_CREST_STROKE = 3;

const STAT_TILE_RADIUS = RADIUS.tile;
const WAVE_BOX = { w: 480, h: 160 };
const WAVE_MS = 3200;
const BOB_MS = 5600;
/** Crest of HYDRATION_WAVE sits at this viewBox y. Rise must stay under it or the clip slices the waves flat. */
const CREST_Y = 18;
const WAVE_DROP = 12;
const WAVE_RISE = Math.max(2, Math.round((CREST_Y / WAVE_BOX.h) * DIMENSIONS.statWaveHeight) - 3);
/** Shortest column that still shows the crest while it bobs. */
const WAVE_LEVEL_MIN = Math.ceil((34 / WAVE_BOX.h) * DIMENSIONS.statWaveHeight) + WAVE_DROP;
const LEVEL_MS = 640;

/** 0 at the top of the rise, 1 at the bottom. Linear so the turn does not sit. */
function hydrationBob(phase: number): number {
  const t = phase - Math.floor(phase);
  const down = t < 0.5 ? t * 2 : 2 - t * 2;
  return -WAVE_RISE + down * (WAVE_RISE + WAVE_DROP);
}

/** Cups / target, as a water height. Empty stays empty. Any cup keeps the crest in frame. */
function waterLevelPx(ratio: number, tileH: number): number {
  if (tileH <= 0) return 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  if (clamped <= 0) return 0;
  return Math.min(tileH, Math.max(WAVE_LEVEL_MIN, Math.round(clamped * tileH)));
}
const MEDS_WAVE = "M0,26 C70,6 130,38 190,20 C260,0 310,34 370,16 C420,4 455,24 480,12 L480,160 L0,160 Z";
/** Same hydration shape, closed so the slide meets itself. */
const HYDRATION_WAVE = "M0,18 C60,36 120,8 180,26 C240,44 300,10 360,28 C420,42 455,22 480,18 L480,160 L0,160 Z";

function WaveFade({
  label,
  width,
  height,
  path,
  top,
  bottom,
  opacity,
  doubled,
}: {
  label: string;
  width: number;
  height: number;
  path: string;
  top: string;
  bottom: string;
  opacity: number;
  doubled?: boolean;
}) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${doubled ? WAVE_BOX.w * 2 : WAVE_BOX.w} ${WAVE_BOX.h}`}
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id={`tileWave-${label}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={top} />
          <Stop offset="1" stopColor={bottom} />
        </LinearGradient>
      </Defs>
      <G opacity={opacity}>
        <Path d={path} fill={`url(#tileWave-${label})`} />
        {doubled ? <Path d={path} fill={`url(#tileWave-${label})`} translateX={WAVE_BOX.w} /> : null}
      </G>
    </Svg>
  );
}

type FillStatTileProps = {
  label: string;
  value: string;
  total: string;
  caption: string;
  /** Hydration only: glasses / target. 0 is empty, 1 fills the tile. */
  ratio: number;
  fill: string;
  fillTop?: string;
  fillBottom?: string;
  crest?: string;
  crestWidth?: number;
  animateWave?: boolean;
  onPress?: () => void;
};

export function FillStatTile({
  label,
  value,
  total,
  caption,
  ratio,
  fill,
  fillTop,
  fillBottom,
  animateWave = false,
  onPress,
}: FillStatTileProps) {
  const colors = useFlareColors();
  const [tileWidth, setTileWidth] = useState(0);
  const [tileHeight, setTileHeight] = useState(0);
  const [waveReady, setWaveReady] = useState(false);
  const waveShift = useRef(new Animated.Value(0)).current;
  const waveBob = useRef(new Animated.Value(0)).current;
  const bobPhase = useRef(new Animated.Value(0)).current;
  const levelHeight = useRef(new Animated.Value(0)).current;
  const levelSeeded = useRef(false);
  const liquidTop = fillTop ?? fill;
  const liquidBottom = fillBottom ?? fill;
  const waveHeight = DIMENSIONS.statWaveHeight;
  const waveOpacity = colors.isDark ? SLATE_SAGE.waveOpacity : 1;
  const decorPath = label === "Meds" ? MEDS_WAVE : HYDRATION_WAVE;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setTileWidth((prev) => (prev === width ? prev : width));
    setTileHeight((prev) => (prev === height ? prev : height));
  };

  useLayoutEffect(() => {
    if (!animateWave || tileHeight <= 0) return;
    const next = waterLevelPx(ratio, tileHeight);
    if (!levelSeeded.current) {
      levelHeight.setValue(next);
      levelSeeded.current = true;
      return;
    }
    const rise = Animated.timing(levelHeight, {
      toValue: next,
      duration: LEVEL_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    rise.start();
    return () => rise.stop();
  }, [animateWave, levelHeight, ratio, tileHeight]);

  useLayoutEffect(() => {
    if (!animateWave || tileWidth <= 0) return;
    const at = Date.now();
    const bobStart = (at % BOB_MS) / BOB_MS;
    bobPhase.setValue(bobStart);
    waveBob.setValue(hydrationBob(bobStart));
    const bobListener = bobPhase.addListener(({ value }) => {
      waveBob.setValue(hydrationBob(value));
    });
    waveShift.setValue(-((at % WAVE_MS) / WAVE_MS) * tileWidth);
    setWaveReady(true);
    let loop: Animated.CompositeAnimation | null = null;
    let bobLoop: Animated.CompositeAnimation | null = null;
    const bobLead = Animated.timing(bobPhase, {
      toValue: 1,
      duration: Math.max(16, (1 - bobStart) * BOB_MS),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    bobLead.start(({ finished }) => {
      if (!finished) return;
      bobPhase.setValue(0);
      bobLoop = Animated.loop(
        Animated.timing(bobPhase, {
          toValue: 1,
          duration: BOB_MS,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      );
      bobLoop.start();
    });
    const lead = Animated.timing(waveShift, {
      toValue: -tileWidth,
      duration: Math.max(16, WAVE_MS - (at % WAVE_MS)),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    lead.start(({ finished }) => {
      if (!finished) return;
      waveShift.setValue(0);
      loop = Animated.loop(
        Animated.timing(waveShift, {
          toValue: -tileWidth,
          duration: WAVE_MS,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      );
      loop.start();
    });
    return () => {
      lead.stop();
      loop?.stop();
      bobLead.stop();
      bobLoop?.stop();
      bobPhase.removeListener(bobListener);
    };
  }, [animateWave, bobPhase, tileWidth, waveBob, waveShift]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? `${label}, ${value} of ${total}, ${caption}` : undefined}
      style={[
        styles.shadow,
        {
          shadowColor: colors.cardShadow.shadowColor,
          shadowOpacity: colors.cardShadow.shadowOpacity,
          shadowRadius: colors.cardShadow.shadowRadius,
          shadowOffset: colors.cardShadow.shadowOffset,
          elevation: colors.cardShadow.elevation,
        },
      ]}
    >
      <View
        onLayout={onLayout}
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderColor: colors.cardBorder,
            borderRadius: STAT_TILE_RADIUS,
          },
        ]}
      >
        <SlateCardGradient radius={STAT_TILE_RADIUS} idKey={label} />
        {tileWidth > 0 && (!animateWave || waveReady) ? (
          animateWave ? (
            <Animated.View pointerEvents="none" style={[styles.wave, { height: levelHeight, overflow: "hidden" }]}>
              <Animated.View
                style={{
                  width: tileWidth * 2,
                  transform: [{ translateX: waveShift }, { translateY: waveBob }],
                }}
              >
                <WaveFade
                  label={label}
                  width={tileWidth * 2}
                  height={waveHeight}
                  path={HYDRATION_WAVE}
                  top={liquidTop}
                  bottom={liquidBottom}
                  opacity={waveOpacity}
                  doubled
                />
                <View
                  style={{
                    height: Math.max(0, tileHeight - waveHeight) + WAVE_RISE + WAVE_DROP + 4,
                    backgroundColor: liquidBottom,
                    opacity: waveOpacity,
                  }}
                />
              </Animated.View>
            </Animated.View>
          ) : (
            <View pointerEvents="none" style={[styles.wave, { height: waveHeight }]}>
              <WaveFade
                label={label}
                width={tileWidth}
                height={waveHeight}
                path={decorPath}
                top={liquidTop}
                bottom={liquidBottom}
                opacity={waveOpacity}
              />
            </View>
          )
        ) : null}
        <Text
          style={[
            styles.label,
            {
              color: colors.tileLabel,
              fontFamily: TYPOGRAPHY.fontFamily.medium,
              fontSize: TYPOGRAPHY.type.label.fontSize,
              lineHeight: TYPOGRAPHY.type.label.lineHeight,
              letterSpacing: TYPOGRAPHY.type.label.letterSpacing,
            },
          ]}
        >
          {label}
        </Text>
        <Text style={styles.valueRow}>
          <Text
            style={[
              styles.value,
              {
                color: colors.text,
                fontFamily: TYPOGRAPHY.fontFamily.display,
                fontSize: TYPOGRAPHY.type.display.fontSize,
                lineHeight: TYPOGRAPHY.type.display.lineHeight,
                letterSpacing: TYPOGRAPHY.type.display.letterSpacing,
              },
            ]}
          >
            {value}
          </Text>
          <Text
            style={[
              styles.total,
              {
                color: colors.denom,
                fontFamily: TYPOGRAPHY.fontFamily.medium,
                fontSize: TYPOGRAPHY.type.denom.fontSize,
                lineHeight: TYPOGRAPHY.type.denom.lineHeight,
                letterSpacing: TYPOGRAPHY.type.denom.letterSpacing,
              },
            ]}
          >
            /{total}
          </Text>
        </Text>
        <Text
          style={[
            styles.caption,
            {
              color: colors.isDark ? colors.text : colors.textMuted,
              opacity: colors.isDark ? SLATE_SAGE.captionOpacity : 1,
              fontFamily: TYPOGRAPHY.fontFamily.regular,
              fontSize: TYPOGRAPHY.type.caption.fontSize,
              lineHeight: TYPOGRAPHY.type.caption.lineHeight,
              letterSpacing: TYPOGRAPHY.type.caption.letterSpacing,
            },
          ]}
        >
          {caption}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    flex: 1,
    height: DIMENSIONS.statTileHeight,
  },
  container: {
    flex: 1,
    borderWidth: 1,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.card,
    overflow: "hidden",
  },
  wave: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  label: {
    marginBottom: 6,
  },
  valueRow: {},
  value: {},
  total: {},
  caption: {
    position: "absolute",
    left: SPACING.card,
    bottom: SPACING.md,
  },
});
