import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  StyleSheet,
  Text,
  View,
  type AppStateStatus,
  type LayoutChangeEvent,
} from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { useFlareColors, type GreetingScenePeriodPalette } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import {
  FLARE_LINE_HEIGHT,
  GREETING_SCENE,
  greetingPeriodForHour,
  type GreetingScenePeriod,
} from "../lib/layoutConstants";
import { formatUkCheckInDate } from "../lib/formatUkDate";
import { FlareLucideIcon, FLARE_LUCIDE_STROKE, owmIconIdToLucide } from "../lib/flareLucideIcons";
import { getGreetingLine } from "../lib/greetingLine";
import type { WeatherMeta } from "../lib/weatherShared";

type GreetingSceneCardProps = {
  userId: string;
  userName: string;
  weather: WeatherMeta | null;
};

type BlobLayout = {
  width: number;
  height: number;
  leftRatio: number;
  topRatio: number;
  focusX: number;
  focusY: number;
  coreOpacity: number;
  midOpacity: number;
  ampX: number;
  ampY: number;
  scaleAmp: number;
  phase: number;
};

type OrbLayout = {
  anchor: "top" | "bottom";
  right: number;
  edge: number;
  wrapWidth: number;
  wrapHeight: number;
  coreSize: number;
  coreBottomOffset: number;
  glowWidth: number;
  glowHeight: number;
  ringSize: number;
  riseAmp: number;
  sink: boolean;
  pulseAmp: number;
  glowPulseAmp: number;
  glowOpacityMin: number;
  glowOpacityMax: number;
  ringRotateDeg: number;
  showFlare: boolean;
  flareWidth: number;
  flareOpacityMin: number;
  flareOpacityMax: number;
  showCrescent: boolean;
  crescentSize: number;
  crescentOffsetRight: number;
  crescentOffsetTop: number;
};

const FALLBACK_PALETTE: GreetingScenePeriodPalette = {
  base: "#15181C",
  washStart: "#1A2228",
  washMid: "#151A1F",
  washEnd: "#12161A",
  washAccentPrimary: "#FFA078",
  washAccentSecondary: "#5AB4C8",
  washAccentTertiary: "#FFBE96",
  blobA: "#FFAA82",
  blobB: "#FF785A",
  blobC: "#64BED2",
  blobD: "#8CC8D2",
  orbHighlight: "#FFE8D0",
  orbMid: "#FFC4A0",
  orbCore: "#FF9A78",
  orbDeep: "#E87050",
  orbGlow: "#FF9670",
  orbRing: "#FFBE96",
  orbFlare: "#FFC8A0",
  particle: "#FFD2B4",
  particleSoft: "#A0D2DC",
  star: "#F0E8FF",
  sheen: "#FFFFFF",
  vignette: "#000000",
  edgeStroke: "rgba(255,255,255,0.05)",
  crescentShadow: "#0E111C",
};

function greetingTitle(period: GreetingScenePeriod, userName: string): string {
  const label =
    period === "morning"
      ? "Good morning"
      : period === "afternoon"
        ? "Good afternoon"
        : "Good evening";
  return `${label}, ${userName}`;
}

function paletteForPeriod(
  colors: ReturnType<typeof useFlareColors>,
  period: GreetingScenePeriod,
): GreetingScenePeriodPalette {
  const scenes = colors?.greetingScene;
  if (scenes != null && typeof scenes === "object" && scenes[period]) return scenes[period];
  if (scenes?.morning) return scenes.morning;
  return FALLBACK_PALETTE;
}

function blobsForPeriod(period: GreetingScenePeriod): readonly BlobLayout[] {
  const blobs = GREETING_SCENE?.blobs;
  if (blobs == null || typeof blobs !== "object") return [];
  const list = blobs[period] ?? blobs.morning;
  return Array.isArray(list) ? list : [];
}

function orbForPeriod(period: GreetingScenePeriod): OrbLayout | null {
  const orbs = GREETING_SCENE?.orb;
  if (orbs == null || typeof orbs !== "object") return null;
  return orbs[period] ?? orbs.afternoon ?? orbs.morning ?? null;
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function SceneBackdrop({
  width,
  height,
  palette,
  uid,
}: {
  width: number;
  height: number;
  palette: GreetingScenePeriodPalette;
  uid: string;
}) {
  const g = GREETING_SCENE;
  const washPrimary = g?.washAccentPrimary;
  const washSecondary = g?.washAccentSecondary;
  const washTertiary = g?.washAccentTertiary;
  if (!washPrimary || !washSecondary || !washTertiary) {
    return <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.base }]} />;
  }

  const washId = `${uid}-wash`;
  const aId = `${uid}-wa`;
  const bId = `${uid}-wb`;
  const cId = `${uid}-wc`;

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id={washId} x1="0" y1="0" x2="0.35" y2="1">
          <Stop offset="0" stopColor={palette.washStart} />
          <Stop offset="0.45" stopColor={palette.washMid} />
          <Stop offset="1" stopColor={palette.washEnd} />
        </LinearGradient>
        <RadialGradient
          id={aId}
          cx={`${washPrimary.cx * 100}%`}
          cy={`${washPrimary.cy * 100}%`}
          rx={`${washPrimary.rx * 100}%`}
          ry={`${washPrimary.ry * 100}%`}
          fx={`${washPrimary.cx * 100}%`}
          fy={`${washPrimary.cy * 100}%`}
        >
          <Stop offset="0" stopColor={palette.washAccentPrimary} stopOpacity={washPrimary.opacity} />
          <Stop offset="0.55" stopColor={palette.washAccentPrimary} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id={bId}
          cx={`${washSecondary.cx * 100}%`}
          cy={`${washSecondary.cy * 100}%`}
          rx={`${washSecondary.rx * 100}%`}
          ry={`${washSecondary.ry * 100}%`}
          fx={`${washSecondary.cx * 100}%`}
          fy={`${washSecondary.cy * 100}%`}
        >
          <Stop offset="0" stopColor={palette.washAccentSecondary} stopOpacity={washSecondary.opacity} />
          <Stop offset="0.55" stopColor={palette.washAccentSecondary} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id={cId}
          cx={`${washTertiary.cx * 100}%`}
          cy={`${washTertiary.cy * 100}%`}
          rx={`${washTertiary.rx * 100}%`}
          ry={`${washTertiary.ry * 100}%`}
          fx={`${washTertiary.cx * 100}%`}
          fy={`${washTertiary.cy * 100}%`}
        >
          <Stop offset="0" stopColor={palette.washAccentTertiary} stopOpacity={washTertiary.opacity} />
          <Stop offset="0.6" stopColor={palette.washAccentTertiary} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${washId})`} />
      <Rect width={width} height={height} fill={`url(#${aId})`} />
      <Rect width={width} height={height} fill={`url(#${bId})`} />
      <Rect width={width} height={height} fill={`url(#${cId})`} />
    </Svg>
  );
}

function SoftBlob({
  layout,
  color,
  uid,
  index,
  progress,
  reduceMotion,
  cardWidth,
  cardHeight,
}: {
  layout: BlobLayout;
  color: string;
  uid: string;
  index: number;
  progress: Animated.Value;
  reduceMotion: boolean;
  cardWidth: number;
  cardHeight: number;
}) {
  const g = GREETING_SCENE;
  const gradId = `${uid}-blob-${index}`;
  const { width, height, ampX, ampY, scaleAmp, phase } = layout;
  const left = layout.leftRatio * cardWidth;
  const top = layout.topRatio * cardHeight;

  const translateX = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [
      Math.sin(phase) * ampX,
      Math.sin(phase + Math.PI * 0.5) * ampX,
      Math.sin(phase + Math.PI) * ampX,
      Math.sin(phase + Math.PI * 1.5) * ampX,
      Math.sin(phase + Math.PI * 2) * ampX,
    ],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [
      Math.cos(phase * 0.9) * ampY,
      Math.cos(phase * 0.9 + Math.PI * 0.5) * ampY,
      Math.cos(phase * 0.9 + Math.PI) * ampY,
      Math.cos(phase * 0.9 + Math.PI * 1.5) * ampY,
      Math.cos(phase * 0.9 + Math.PI * 2) * ampY,
    ],
  });
  const scale = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [
      1 + Math.sin(phase) * scaleAmp,
      1 + Math.sin(phase + Math.PI * 0.5) * scaleAmp,
      1 + Math.sin(phase + Math.PI) * scaleAmp,
      1 + Math.sin(phase + Math.PI * 1.5) * scaleAmp,
      1 + Math.sin(phase + Math.PI * 2) * scaleAmp,
    ],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        opacity: g.blobOpacity ?? 0.95,
        transform: reduceMotion ? [] : [{ translateX }, { translateY }, { scale }],
      }}
    >
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient
            id={gradId}
            cx={`${layout.focusX * 100}%`}
            cy={`${layout.focusY * 100}%`}
            rx="50%"
            ry="50%"
            fx={`${layout.focusX * 100}%`}
            fy={`${layout.focusY * 100}%`}
          >
            <Stop offset="0" stopColor={color} stopOpacity={layout.coreOpacity} />
            <Stop offset="0.42" stopColor={color} stopOpacity={layout.midOpacity} />
            <Stop offset="0.72" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width / 2} cy={height / 2} rx={width / 2} ry={height / 2} fill={`url(#${gradId})`} />
      </Svg>
    </Animated.View>
  );
}

function GlowingOrb({
  period,
  orb,
  palette,
  uid,
  progress,
  reduceMotion,
  cardWidth,
  cardHeight,
}: {
  period: GreetingScenePeriod;
  orb: OrbLayout;
  palette: GreetingScenePeriodPalette;
  uid: string;
  progress: Animated.Value;
  reduceMotion: boolean;
  cardWidth: number;
  cardHeight: number;
}) {
  const g = GREETING_SCENE;
  const glowId = `${uid}-orb-glow`;
  const coreId = `${uid}-orb-core`;
  const wrapW = orb.wrapWidth;
  const wrapH = orb.wrapHeight;
  const left = cardWidth - orb.right - wrapW;
  const top = orb.anchor === "bottom" ? cardHeight - orb.edge - wrapH : orb.edge;
  const riseSign = orb.sink ? 1 : -1;

  const translateY = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, riseSign * orb.riseAmp * 0.7, riseSign * orb.riseAmp, riseSign * orb.riseAmp * 0.7, 0],
  });
  const coreScale = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 1 + orb.pulseAmp * 0.5, 1 + orb.pulseAmp, 1 + orb.pulseAmp * 0.5, 1],
  });
  const glowScale = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 1 + orb.glowPulseAmp * 0.5, 1 + orb.glowPulseAmp, 1 + orb.glowPulseAmp * 0.5, 1],
  });
  const glowOpacity = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [orb.glowOpacityMin, orb.glowOpacityMax, orb.glowOpacityMin],
  });
  const ringRotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${orb.ringRotateDeg}deg`],
  });

  const coreCx = wrapW / 2;
  const coreCy =
    orb.anchor === "bottom" ? wrapH - orb.coreBottomOffset - orb.coreSize / 2 : wrapH / 2;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left,
        top,
        width: wrapW,
        height: wrapH,
        transform: reduceMotion ? [] : [{ translateY }],
      }}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            alignItems: "center",
            justifyContent: orb.anchor === "bottom" ? "flex-end" : "center",
            opacity: reduceMotion ? orb.glowOpacityMin : glowOpacity,
            transform: reduceMotion ? [] : [{ scale: glowScale }],
          },
        ]}
      >
        <Svg width={orb.glowWidth} height={orb.glowHeight}>
          <Defs>
            <RadialGradient id={glowId} cx="50%" cy="50%" rx="50%" ry="50%" fx="50%" fy="50%">
              <Stop offset="0" stopColor={palette.orbGlow} stopOpacity={0.55} />
              <Stop offset="0.38" stopColor={palette.orbGlow} stopOpacity={0.22} />
              <Stop offset="0.72" stopColor={palette.orbGlow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse
            cx={orb.glowWidth / 2}
            cy={orb.glowHeight / 2}
            rx={orb.glowWidth / 2}
            ry={orb.glowHeight / 2}
            fill={`url(#${glowId})`}
          />
        </Svg>
      </Animated.View>


      <Animated.View
        style={{
          position: "absolute",
          left: coreCx - orb.coreSize / 2,
          top: coreCy - orb.coreSize / 2,
          width: orb.coreSize,
          height: orb.coreSize,
          transform: reduceMotion ? [] : [{ scale: coreScale }],
        }}
      >
        <Svg width={orb.coreSize} height={orb.coreSize}>
          <Defs>
            <RadialGradient
              id={coreId}
              cx={`${(g.orbCoreHighlightX ?? 0.35) * 100}%`}
              cy={`${(g.orbCoreHighlightY ?? 0.32) * 100}%`}
              rx="65%"
              ry="65%"
              fx={`${(g.orbCoreHighlightX ?? 0.35) * 100}%`}
              fy={`${(g.orbCoreHighlightY ?? 0.32) * 100}%`}
            >
              <Stop offset="0" stopColor={palette.orbHighlight} />
              <Stop offset="0.28" stopColor={palette.orbMid} />
              <Stop offset="0.58" stopColor={palette.orbCore} />
              <Stop offset="1" stopColor={palette.orbDeep} />
            </RadialGradient>
          </Defs>
          <Circle
            cx={orb.coreSize / 2}
            cy={orb.coreSize / 2}
            r={orb.coreSize / 2}
            fill={`url(#${coreId})`}
          />
        </Svg>
        {period === "night" && orb.showCrescent ? (
          <View
            style={{
              position: "absolute",
              width: orb.crescentSize,
              height: orb.crescentSize,
              borderRadius: orb.crescentSize / 2,
              right: orb.crescentOffsetRight,
              top: orb.crescentOffsetTop,
              backgroundColor: palette.crescentShadow,
              opacity: g.crescentOpacity ?? 0.55,
            }}
          />
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

function TwinklingStars({
  period,
  palette,
  progress,
  reduceMotion,
  cardWidth,
  cardHeight,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  progress: Animated.Value;
  reduceMotion: boolean;
  cardWidth: number;
  cardHeight: number;
}) {
  const starCfg = GREETING_SCENE?.stars;
  if (!starCfg) return null;
  const positions =
    period === "night" ? starCfg.night : period === "evening" ? starCfg.evening : null;
  if (!positions) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {positions.map((pos, i) => {
        const size = i % starCfg.largeEvery === 0 ? starCfg.largeSize : starCfg.size;
        const phase = hash01(i * 17 + 3) * Math.PI * 2;
        const base = starCfg.baseOpacityMin + hash01(i * 9 + 1) * starCfg.baseOpacitySpan;
        const opacity = progress.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: [
            base * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(phase))),
            base * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(phase + Math.PI * 0.5))),
            base * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(phase + Math.PI))),
            base * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(phase + Math.PI * 1.5))),
            base * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(phase + Math.PI * 2))),
          ],
        });
        return (
          <Animated.View
            key={`star-${i}`}
            style={{
              position: "absolute",
              left: pos[0] * cardWidth,
              top: pos[1] * cardHeight,
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: palette.star,
              opacity: reduceMotion ? base : opacity,
            }}
          />
        );
      })}
    </View>
  );
}

function AnimatedScene({
  period,
  palette,
  reduceMotion,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  reduceMotion: boolean;
}) {
  const g = GREETING_SCENE;
  const uid = useId().replace(/:/g, "");
  const [size, setSize] = useState({ width: 0, height: 0 });
  const progress = useRef(new Animated.Value(0)).current;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
  };

  useEffect(() => {
    progress.setValue(0);
    if (reduceMotion) return;
    const duration = g?.loopDurationMs ?? 9000;
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [reduceMotion, progress, g?.loopDurationMs, period]);

  const blobs = blobsForPeriod(period);
  const blobColors = [palette.blobA, palette.blobB, palette.blobC, palette.blobD];
  const orb = orbForPeriod(period);

  return (
    <View
      onLayout={onLayout}
      style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.base }]}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no"
    >
      {size.width > 0 && size.height > 0 ? (
        <>
          <SceneBackdrop width={size.width} height={size.height} palette={palette} uid={uid} />
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {blobs.map((layout, index) => (
              <SoftBlob
                key={`blob-${period}-${index}`}
                layout={layout}
                color={blobColors[index] ?? palette.blobA}
                uid={uid}
                index={index}
                progress={progress}
                reduceMotion={reduceMotion}
                cardWidth={size.width}
                cardHeight={size.height}
              />
            ))}
          </View>
          <TwinklingStars
            period={period}
            palette={palette}
            progress={progress}
            reduceMotion={reduceMotion}
            cardWidth={size.width}
            cardHeight={size.height}
          />
          {orb ? (
            <GlowingOrb
              period={period}
              orb={orb}
              palette={palette}
              uid={uid}
              progress={progress}
              reduceMotion={reduceMotion}
              cardWidth={size.width}
              cardHeight={size.height}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );
}

export function GreetingSceneCard({ userId, userName, weather }: GreetingSceneCardProps) {
  const colors = useFlareColors();
  const g = GREETING_SCENE;
  const [period, setPeriod] = useState<GreetingScenePeriod>(() =>
    greetingPeriodForHour(new Date().getHours()),
  );
  const [line, setLine] = useState<string>("");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) setReduceMotion(Boolean(enabled));
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled: boolean) => {
      setReduceMotion(Boolean(enabled));
    });
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    const refreshPeriod = () => {
      const next = greetingPeriodForHour(new Date().getHours());
      setPeriod((prev) => (prev === next ? prev : next));
    };
    const intervalMs = g?.periodCheckIntervalMs ?? 30000;
    const intervalId = setInterval(refreshPeriod, intervalMs);
    const onAppState = (state: AppStateStatus) => {
      if (state === "active") refreshPeriod();
    };
    const appSub = AppState.addEventListener("change", onAppState);
    return () => {
      clearInterval(intervalId);
      appSub.remove();
    };
  }, [g?.periodCheckIntervalMs]);

  useEffect(() => {
    let cancelled = false;
    void getGreetingLine(userId, period).then((next) => {
      if (!cancelled) setLine(next);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, period]);

  const palette = useMemo(() => paletteForPeriod(colors, period), [colors, period]);
  const textShadow = {
    textShadowColor: colors.greetingSceneTextShadow,
    textShadowOffset: { width: g.textShadowOffsetX, height: g.textShadowOffsetY },
    textShadowRadius: g.textShadowRadius,
  } as const;

  return (
    <View
      style={[
        styles.card,
        {
          height: g.height,
          borderRadius: g.borderRadius,
          marginBottom: g.marginBottom,
          backgroundColor: palette.base,
        },
      ]}
    >
      <AnimatedScene period={period} palette={palette} reduceMotion={reduceMotion} />

      <View style={[styles.content, { padding: g.padding }]}>
        <View style={styles.topRow}>
          <Text
            style={[
              styles.date,
              {
                color: colors.white,
                fontFamily: TYPOGRAPHY.fontFamily.semibold,
                opacity: g.metaOpacity,
              },
              textShadow,
            ]}
            numberOfLines={1}
          >
            {formatUkCheckInDate()}
          </Text>
          {weather?.temp != null ? (
            <View style={[styles.weather, { opacity: g.metaOpacity }]}>
              <FlareLucideIcon
                icon={owmIconIdToLucide(weather.icon)}
                size={TYPOGRAPHY.fontSize.md}
                color={colors.white}
                fill={colors.white}
                strokeWidth={FLARE_LUCIDE_STROKE}
              />
              <Text
                style={[
                  styles.temp,
                  {
                    color: colors.white,
                    fontFamily: TYPOGRAPHY.fontFamily.medium,
                  },
                  textShadow,
                ]}
              >
                {`${Math.round(weather.temp)}\u00B0`}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.copy, { maxWidth: `${Math.round(g.lineMaxWidthRatio * 100)}%` }]}>
          <Text
            style={[
              styles.greeting,
              {
                color: colors.white,
                fontFamily: TYPOGRAPHY.fontFamily.bold,
                fontSize: g.greetingFontSize,
                lineHeight: g.greetingLineHeight,
                letterSpacing: g.greetingFontSize * g.greetingLetterSpacingRatio,
                marginBottom: g.greetingToLineGap,
              },
              textShadow,
            ]}
            numberOfLines={1}
          >
            {greetingTitle(period, userName)}
          </Text>
          {line ? (
            <Text
              style={[
                styles.line,
                {
                  color: colors.white,
                  fontFamily: TYPOGRAPHY.fontFamily.medium,
                  fontSize: g.lineFontSize,
                  lineHeight: g.lineLineHeight,
                  opacity: g.lineOpacity,
                },
                textShadow,
              ]}
              numberOfLines={2}
            >
              {line}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 0,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    zIndex: 5,
  },
  topRow: {
    height: FLARE_LINE_HEIGHT.caption,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  date: {
    flexShrink: 1,
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.08,
    textTransform: "uppercase",
  },
  weather: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  temp: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  copy: {
    alignSelf: "flex-start",
  },
  greeting: {},
  line: {},
});
