import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Pressable,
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
  Line,
  LinearGradient,
  Path,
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
import { getGreetingLine } from "../lib/greetingLine";
import type { WeatherMeta } from "../lib/weatherShared";

/** DEV-only: tap card to preview each scene; null = follow clock. */
const DEV_GREETING_PERIOD_CYCLE = [
  "morning",
  "afternoon",
  "evening",
  "night",
  null,
] as const;
type GreetingSceneCardProps = {
  userId: string;
  userName: string;
  weather: WeatherMeta | null;
};

type CloudShapeId = keyof typeof GREETING_SCENE.cloudShapes;

type CloudDriftConfig = {
  shape: CloudShapeId;
  scale: number;
  opacity: number;
  durationMs: number;
  startDelayMs: number;
  bobAmpY: number;
  bobDurationMs: number;
  y: number;
  staticT: number;
};

const FALLBACK_PALETTE: GreetingScenePeriodPalette = {
  base: "#A0C6E6",
  skyWashStart: "#8BB8E0",
  skyWashMid: "#B0D2F0",
  skyWashEnd: "#F2D4C0",
  skyWashMidOffset: 0.4,
  skyAccent0: "#FFFFFF",
  skyAccent1: "#FFC8A0",
  skyAccent2: "#FFC8A0",
  skyAccent0Opacity: 0.16,
  skyAccent1Opacity: 0.28,
  skyAccent2Opacity: 0,
  textFade: "#FFF8F0",
  textFadeOpacity0: 0.55,
  textFadeOpacity1: 0.4,
  textFadeOpacity2: 0.12,
  glow0: "#FFE4A0",
  glow1: "#FFB860",
  glow2: "#FF9A40",
  glow3: "#FF8A3D",
  glowOpacity0: 0.45,
  glowOpacity1: 0.18,
  glowOpacity2: 0.05,
  glowOpacity3: 0,
  glowInnerOpacity: 0.6,
  body0: "#FFF8E0",
  body1: "#FFE8A0",
  body2: "#FFC858",
  body3: "#FFA030",
  body4: "#F07818",
  spec0: "#FFFFFF",
  spec1: "#FFFFFF",
  sparkle: "#FFFFFF",
  sparkOpacity: 0.6,
  cloudTop0: "#FFFFFF",
  cloudTop1: "#F4F8FC",
  cloudTop2: "#E0EAF4",
  cloudBot0: "#D2DEEA",
  cloudBot1: "#B0C0D0",
  cloudPeak: "#FFFFFF",
  cloudSoftA: "#F0F6FA",
  cloudSoftB: "#E8F0F6",
  cloudRimA: "#FFD0A0",
  cloudRimB: "#FFC090",
  dawnBand: "#FF9A60",
  sunUnderside: "#E07018",
  moonCrater: "#A8B4C8",
  moonCraterOpacities: [0, 0, 0, 0, 0] as const,
  star: "#FFFFFF",
  starWarm: "#FFE8C0",
  starCool: "#E8F0FF",
  sheen: "#FFFFFF",
  sheenOpacity: 0.05,
  edgeStroke: "rgba(21,34,56,0.06)",
  dateText: "#2A3A55",
  tempText: "#152238",
  greetingText: "#152238",
  taglineText: "#2A3A55",
  textShadow: "rgba(255,255,255,0.35)",
};

function greetingTitle(period: GreetingScenePeriod, userName: string): string {
  const label =
    period === "morning"
      ? "Good morning"
      : period === "afternoon"
        ? "Good afternoon"
        : period === "evening"
          ? "Good evening"
          : "Good night";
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

function starFillColor(palette: GreetingScenePeriodPalette, fill: string): string {
  if (fill === "starWarm") return palette.starWarm;
  if (fill === "starCool") return palette.starCool;
  return palette.star;
}

function SceneSky({
  width,
  height,
  period,
  palette,
  uid,
}: {
  width: number;
  height: number;
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  uid: string;
}) {
  const wash = GREETING_SCENE.skyWash[period];
  const accents = GREETING_SCENE.skyAccents[period];
  const washId = `${uid}-sky`;
  const accentIds = accents.map((_, i) => `${uid}-skyA${i}`);
  const accentColors = [palette.skyAccent0, palette.skyAccent1, palette.skyAccent2];
  const accentOpacities = [
    palette.skyAccent0Opacity,
    palette.skyAccent1Opacity,
    palette.skyAccent2Opacity,
  ];

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient
          id={washId}
          x1={String(wash.x1)}
          y1={String(wash.y1)}
          x2={String(wash.x2)}
          y2={String(wash.y2)}
        >
          <Stop offset="0" stopColor={palette.skyWashStart} />
          <Stop offset={String(palette.skyWashMidOffset)} stopColor={palette.skyWashMid} />
          <Stop offset="1" stopColor={palette.skyWashEnd} />
        </LinearGradient>
        {accents.map((a, i) => (
          <RadialGradient
            key={accentIds[i]}
            id={accentIds[i]}
            cx={`${a.cx * 100}%`}
            cy={`${a.cy * 100}%`}
            rx={`${a.rx * 100}%`}
            ry={`${a.ry * 100}%`}
            fx={`${a.cx * 100}%`}
            fy={`${a.cy * 100}%`}
          >
            <Stop offset="0" stopColor={accentColors[i]} stopOpacity={accentOpacities[i]} />
            <Stop offset="0.55" stopColor={accentColors[i]} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <Rect width={width} height={height} fill={`url(#${washId})`} />
      {accentIds.map((id) => (
        <Rect key={id} width={width} height={height} fill={`url(#${id})`} />
      ))}
    </Svg>
  );
}

function TextFade({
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
  const fadeW = width * g.textFadeWidthRatio;
  const fadeId = `${uid}-fade`;
  const opacities = [
    palette.textFadeOpacity0,
    palette.textFadeOpacity1,
    palette.textFadeOpacity2,
    0,
  ];
  return (
    <Svg
      width={fadeW}
      height={height}
      style={{ position: "absolute", left: 0, top: 0, zIndex: 2 }}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id={fadeId} x1="0" y1="0" x2="1" y2="0">
          {g.textFadeStopOffsets.map((offset, index) => (
            <Stop
              key={String(offset)}
              offset={String(offset)}
              stopColor={palette.textFade}
              stopOpacity={opacities[index]}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width={fadeW} height={height} fill={`url(#${fadeId})`} />
    </Svg>
  );
}

function TopSheen({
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
  const sheenId = `${uid}-sheen`;
  return (
    <Svg
      width={width}
      height={height}
      style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.sheen} stopOpacity={palette.sheenOpacity} />
          <Stop offset={String(g.sheenFadeRatio)} stopColor={palette.sheen} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${sheenId})`} />
    </Svg>
  );
}


function EdgeFade({
  width,
  height,
  pageBg,
  period,
  isDark,
  uid,
}: {
  width: number;
  height: number;
  pageBg: string;
  period: GreetingScenePeriod;
  isDark: boolean;
  uid: string;
}) {
  const ef = GREETING_SCENE.edgeFade;
  const tight = period === "night" && !isDark;
  const w = tight ? ef.nightLightWidth : ef.width;
  const mid = tight ? ef.nightLightMidPx : ef.midPx;
  const midOp = tight ? ef.nightLightMidOpacity : ef.midOpacity;
  // Corner-safe: four edge strips only (no overlapping corner paints).
  const leftId = `${uid}-efL`;
  const rightId = `${uid}-efR`;
  const topId = `${uid}-efT`;
  const botId = `${uid}-efB`;
  return (
    <Svg
      width={width}
      height={height}
      style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id={leftId} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={pageBg} stopOpacity={1} />
          <Stop offset={String(mid / w)} stopColor={pageBg} stopOpacity={1 - midOp} />
          <Stop offset="1" stopColor={pageBg} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={rightId} x1="1" y1="0" x2="0" y2="0">
          <Stop offset="0" stopColor={pageBg} stopOpacity={1} />
          <Stop offset={String(mid / w)} stopColor={pageBg} stopOpacity={1 - midOp} />
          <Stop offset="1" stopColor={pageBg} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={topId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={pageBg} stopOpacity={1} />
          <Stop offset={String(mid / w)} stopColor={pageBg} stopOpacity={1 - midOp} />
          <Stop offset="1" stopColor={pageBg} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={botId} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={pageBg} stopOpacity={1} />
          <Stop offset={String(mid / w)} stopColor={pageBg} stopOpacity={1 - midOp} />
          <Stop offset="1" stopColor={pageBg} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      {/* Inset top/bottom by w so corners are only covered by left/right — no double-paint smear. */}
      <Rect x={0} y={w} width={w} height={Math.max(0, height - 2 * w)} fill={`url(#${leftId})`} />
      <Rect x={width - w} y={w} width={w} height={Math.max(0, height - 2 * w)} fill={`url(#${rightId})`} />
      <Rect x={w} y={0} width={Math.max(0, width - 2 * w)} height={w} fill={`url(#${topId})`} />
      <Rect x={w} y={height - w} width={Math.max(0, width - 2 * w)} height={w} fill={`url(#${botId})`} />
      {/* Corner caps: single-axis fade from the nearer edge only (left/right), matching CSS intersect mask. */}
      <Rect x={0} y={0} width={w} height={w} fill={`url(#${leftId})`} />
      <Rect x={width - w} y={0} width={w} height={w} fill={`url(#${rightId})`} />
      <Rect x={0} y={height - w} width={w} height={w} fill={`url(#${leftId})`} />
      <Rect x={width - w} y={height - w} width={w} height={w} fill={`url(#${rightId})`} />
    </Svg>
  );
}

function CloudDriftView({
  cloud,
  palette,
  uid,
  cardWidth,
  reduceMotion,
}: {
  cloud: CloudDriftConfig;
  palette: GreetingScenePeriodPalette;
  uid: string;
  cardWidth: number;
  reduceMotion: boolean;
}) {
  const drift = GREETING_SCENE.cloudDrift;
  const shape = GREETING_SCENE.cloudShapes[cloud.shape];
  const pad = GREETING_SCENE.cloudBBoxPad;
  const w = shape.width * cloud.scale + pad * 2;
  const h = shape.height * cloud.scale + pad * 2;
  const startX = -w - drift.edgePad;
  const endX = cardWidth + drift.edgePad;
  const travel = endX - startX;

  const bodyGradId = `${uid}-body`;
  const driftProgress = useRef(new Animated.Value(0)).current;
  const bobProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    driftProgress.stopAnimation();
    bobProgress.stopAnimation();
    driftProgress.setValue(reduceMotion ? cloud.staticT : 0);
    bobProgress.setValue(0);
    if (reduceMotion) return;

    const driftLoop = Animated.loop(
      Animated.timing(driftProgress, {
        toValue: 1,
        duration: cloud.durationMs,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobProgress, {
          toValue: 1,
          duration: cloud.bobDurationMs / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bobProgress, {
          toValue: 0,
          duration: cloud.bobDurationMs / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const delayId = setTimeout(() => {
      driftLoop.start();
      bobLoop.start();
    }, cloud.startDelayMs);

    return () => {
      clearTimeout(delayId);
      driftLoop.stop();
      bobLoop.stop();
    };
  }, [
    reduceMotion,
    driftProgress,
    bobProgress,
    cloud.durationMs,
    cloud.startDelayMs,
    cloud.bobDurationMs,
    cloud.staticT,
  ]);

  const translateX = driftProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [startX, endX],
  });
  const translateY = bobProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -cloud.bobAmpY],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 0,
        top: cloud.y,
        width: w,
        height: h,
        overflow: "visible",
        opacity: cloud.opacity,
        transform: reduceMotion
          ? [{ translateX: startX + cloud.staticT * travel }]
          : [{ translateX }, { translateY }],
      }}
    >
      <Svg
        width={w}
        height={h}
        viewBox={`${-pad} ${-pad} ${shape.width + pad * 2} ${shape.height + pad * 2}`}
      >
        <Defs>
          <LinearGradient id={bodyGradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.cloudTop0} />
            <Stop offset={String(drift.bodyGradMidOffset)} stopColor={palette.cloudTop1} />
            <Stop offset="1" stopColor={palette.cloudTop2} />
          </LinearGradient>
        </Defs>
        {/* Single cumulus silhouette — not stacked ellipses */}
        <Path d={shape.body} fill={`url(#${bodyGradId})`} />
        {/* Subtle underside shade (offset path) */}
        <Path d={shape.shade} fill={palette.cloudBot1} opacity={drift.shadeOpacity} />
      </Svg>
    </Animated.View>
  );
}

function CloudsLayer({
  period,
  palette,
  reduceMotion,
  cardWidth,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  reduceMotion: boolean;
  cardWidth: number;
}) {
  const list = GREETING_SCENE.clouds[period] as readonly CloudDriftConfig[];
  const uid = useId().replace(/:/g, "");
  if (!list || list.length === 0 || cardWidth <= 0) return null;
  return (
    <View style={[StyleSheet.absoluteFillObject, { zIndex: GREETING_SCENE.cloudsZIndex, overflow: "visible" }]} pointerEvents="none">
      {list.map((cloud, i) => (
        <CloudDriftView
          key={`cloud-${i}`}
          cloud={cloud}
          palette={palette}
          uid={`${uid}-c${i}`}
          cardWidth={cardWidth}
          reduceMotion={reduceMotion}
        />
      ))}
    </View>
  );
}


function DawnBand({
  period,
  palette,
  uid,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  uid: string;
}) {
  const c = GREETING_SCENE.celestial[period];
  if (!c.showDawn) return null;
  const dawnId = `${uid}-dawn`;
  const art = GREETING_SCENE.art[period];
  return (
    <Svg
      width={art.width}
      height={art.height}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id={dawnId} x1="0" y1="0" x2="0" y2="1">
          <Stop
            offset={String(GREETING_SCENE.dawnStopOffsets[0])}
            stopColor={palette.dawnBand}
            stopOpacity={GREETING_SCENE.dawnStopOpacities[0]}
          />
          <Stop
            offset={String(GREETING_SCENE.dawnStopOffsets[1])}
            stopColor={palette.dawnBand}
            stopOpacity={GREETING_SCENE.dawnStopOpacities[1]}
          />
          <Stop
            offset={String(GREETING_SCENE.dawnStopOffsets[2])}
            stopColor={palette.dawnBand}
            stopOpacity={GREETING_SCENE.dawnStopOpacities[2]}
          />
        </LinearGradient>
      </Defs>
      <Ellipse
        cx={c.dawnCx}
        cy={c.dawnCy}
        rx={c.dawnRx}
        ry={c.dawnRy}
        fill={`url(#${dawnId})`}
      />
    </Svg>
  );
}

function CelestialBody({
  period,
  palette,
  uid,
  progress,
  reduceMotion,
  artScaleX,
  artScaleY,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  uid: string;
  progress: Animated.Value;
  reduceMotion: boolean;
  artScaleX: number;
  artScaleY: number;
}) {
  const c = GREETING_SCENE.celestial[period];
  const glowId = `${uid}-glow`;
  const bodyId = `${uid}-body`;
  const specId = `${uid}-spec`;

  const pad = GREETING_SCENE.celestialViewPad;
  const extentR = c.showGlow ? c.glowOuterR : c.bodyR;
  const size = extentR * 2 + pad * 2;
  const originX = (c.cx - size / 2) * artScaleX;
  const originY = (c.cy - size / 2) * artScaleY;
  const viewSize = size;
  const scaledW = size * artScaleX;
  const scaledH = size * artScaleY;

  const samples = [0, 0.25, 0.5, 0.75, 1];
  const translateY = progress.interpolate({
    inputRange: samples,
    outputRange: samples.map((t) => {
      const ang = t * Math.PI * 2;
      return -Math.sin(ang) * c.riseAmp * artScaleY;
    }),
  });
  const scale = progress.interpolate({
    inputRange: samples,
    outputRange: samples.map((t) => {
      const ang = t * Math.PI * 2;
      return 1 + Math.sin(ang * 2) * c.pulseAmp;
    }),
  });

  const localCx = size / 2;
  const localCy = size / 2;
  const dx = (x: number) => x - c.cx + localCx;
  const dy = (y: number) => y - c.cy + localCy;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: originX,
        top: originY,
        width: scaledW,
        height: scaledH,
        transform: reduceMotion ? [] : [{ translateY }, { scale }],
      }}
    >
      <Svg width={scaledW} height={scaledH} viewBox={`0 0 ${viewSize} ${viewSize}`}>
        <Defs>
          <RadialGradient id={glowId} cx="50%" cy="50%" rx="50%" ry="50%" fx="50%" fy="50%">
            <Stop offset="0" stopColor={palette.glow0} stopOpacity={palette.glowOpacity0} />
            <Stop offset="0.35" stopColor={palette.glow1} stopOpacity={palette.glowOpacity1} />
            <Stop offset="0.65" stopColor={palette.glow2} stopOpacity={palette.glowOpacity2} />
            <Stop offset="1" stopColor={palette.glow3} stopOpacity={palette.glowOpacity3} />
          </RadialGradient>
          <RadialGradient
            id={bodyId}
            cx={`${c.bodyHighlightCx * 100}%`}
            cy={`${c.bodyHighlightCy * 100}%`}
            rx="65%"
            ry="65%"
            fx={`${c.bodyHighlightCx * 100}%`}
            fy={`${c.bodyHighlightCy * 100}%`}
          >
            <Stop offset="0" stopColor={palette.body0} />
            <Stop offset="0.25" stopColor={palette.body1} />
            <Stop offset="0.55" stopColor={palette.body2} />
            <Stop offset="0.82" stopColor={palette.body3} />
            <Stop offset="1" stopColor={palette.body4} />
          </RadialGradient>
          <RadialGradient
            id={specId}
            cx={`${c.specHighlightCx * 100}%`}
            cy={`${c.specHighlightCy * 100}%`}
            rx="50%"
            ry="50%"
            fx={`${c.specHighlightCx * 100}%`}
            fy={`${c.specHighlightCy * 100}%`}
          >
            <Stop offset="0" stopColor={palette.spec0} stopOpacity={c.specStopOpacities[0]} />
            <Stop offset="0.45" stopColor={palette.spec1} stopOpacity={c.specStopOpacities[1]} />
            <Stop offset="1" stopColor={palette.spec0} stopOpacity={c.specStopOpacities[2]} />
          </RadialGradient>
        </Defs>

        {c.showGlow ? (
          <>
            <Circle cx={localCx} cy={localCy} r={c.glowOuterR} fill={`url(#${glowId})`} />
            <Circle
              cx={localCx}
              cy={localCy}
              r={c.glowInnerR}
              fill={`url(#${glowId})`}
              opacity={palette.glowInnerOpacity}
            />
          </>
        ) : null}

        <Circle cx={localCx} cy={localCy} r={c.bodyR} fill={`url(#${bodyId})`} />
        <Ellipse
          cx={dx(c.specCx)}
          cy={dy(c.specCy)}
          rx={c.specRx}
          ry={c.specRy}
          fill={`url(#${specId})`}
        />
        <Ellipse
          cx={dx(c.sparkCx)}
          cy={dy(c.sparkCy)}
          rx={c.sparkRx}
          ry={c.sparkRy}
          fill={palette.sparkle}
          opacity={palette.sparkOpacity}
        />
        {c.isMoon
          ? c.craters.map((crater, i) => (
              <Circle
                key={`crater-${i}`}
                cx={dx(crater.cx)}
                cy={dy(crater.cy)}
                r={crater.r}
                fill={palette.moonCrater}
                opacity={palette.moonCraterOpacities[i] ?? 0}
              />
            ))
          : null}
      </Svg>
    </Animated.View>
  );
}

function TwinklingStars({
  period,
  palette,
  progress,
  reduceMotion,
  artScaleX,
  artScaleY,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  progress: Animated.Value;
  reduceMotion: boolean;
  artScaleX: number;
  artScaleY: number;
}) {
  const starCfg = GREETING_SCENE.stars;
  const list = period === "night" ? starCfg.night : period === "evening" ? starCfg.evening : null;
  if (!list) return null;

  const floor = period === "night" ? starCfg.nightTwinkleFloor : starCfg.eveningTwinkleFloor;
  const span = period === "night" ? starCfg.nightTwinkleSpan : starCfg.eveningTwinkleSpan;
  const samples = [0, 0.25, 0.5, 0.75, 1];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {list.map((star, i) => {
        const size = Math.max(star.r * 2 * artScaleX, GREETING_SCENE.stars.minRenderSize);
        const opacity = progress.interpolate({
          inputRange: samples,
          outputRange: samples.map((t) => {
            const ang = t * Math.PI * 2;
            const wave =
              period === "night"
                ? 0.5 + 0.5 * Math.sin(ang * (2.2 + i * 0.45) + i * 1.3)
                : 0.5 + 0.5 * Math.sin(ang * (2 + i * 0.4) + i);
            return star.baseOpacity * (floor + span * wave);
          }),
        });
        return (
          <Animated.View
            key={`star-${i}`}
            style={{
              position: "absolute",
              left: star.cx * artScaleX - size / 2,
              top: star.cy * artScaleY - size / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: starFillColor(palette, star.fill),
              opacity: reduceMotion ? star.baseOpacity : opacity,
            }}
          />
        );
      })}
      {period === "night" ? (
        <Sparkle
          progress={progress}
          reduceMotion={reduceMotion}
          artScaleX={artScaleX}
          artScaleY={artScaleY}
          palette={palette}
        />
      ) : null}
    </View>
  );
}

function Sparkle({
  progress,
  reduceMotion,
  artScaleX,
  artScaleY,
  palette,
}: {
  progress: Animated.Value;
  reduceMotion: boolean;
  artScaleX: number;
  artScaleY: number;
  palette: GreetingScenePeriodPalette;
}) {
  const sp = GREETING_SCENE.stars.sparkle;
  const starCfg = GREETING_SCENE.stars;
  const arm = sp.arm;
  const size = arm * 2 * artScaleX;
  const samples = [0, 0.25, 0.5, 0.75, 1];
  const opacity = progress.interpolate({
    inputRange: samples,
    outputRange: samples.map((t) => {
      const ang = t * Math.PI * 2;
      return starCfg.sparkleTwinkleFloor + starCfg.sparkleTwinkleSpan * (0.5 + 0.5 * Math.sin(ang * 3));
    }),
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: (sp.cx - arm) * artScaleX,
        top: (sp.cy - arm) * artScaleY,
        width: size,
        height: size,
        opacity: reduceMotion ? sp.baseOpacity : opacity,
      }}
    >
      <Svg width={size} height={size} viewBox={`${sp.cx - arm} ${sp.cy - arm} ${arm * 2} ${arm * 2}`}>
        <Line
          x1={sp.cx}
          y1={sp.cy - arm}
          x2={sp.cx}
          y2={sp.cy + arm}
          stroke={palette.star}
          strokeWidth={sp.strokeWidth}
          strokeLinecap="round"
        />
        <Line
          x1={sp.cx - arm}
          y1={sp.cy}
          x2={sp.cx + arm}
          y2={sp.cy}
          stroke={palette.star}
          strokeWidth={sp.strokeWidth}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

function WeatherArt({
  period,
  palette,
  reduceMotion,
  progress,
  cardWidth,
  cardHeight,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  reduceMotion: boolean;
  progress: Animated.Value;
  cardWidth: number;
  cardHeight: number;
}) {
  const art = GREETING_SCENE.art[period];
  const uid = useId().replace(/:/g, "");
  // Keep mockup art pixel size; do not stretch with card (matches HTML fixed art box).
  const artScaleX = 1;
  const artScaleY = 1;
  void cardWidth;
  void cardHeight;

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        right: art.right,
        top: art.top,
        width: art.width,
        height: art.height,
        zIndex: 1,
      }}
    >
      <TwinklingStars
        period={period}
        palette={palette}
        progress={progress}
        reduceMotion={reduceMotion}
        artScaleX={artScaleX}
        artScaleY={artScaleY}
      />
      <DawnBand period={period} palette={palette} uid={`${uid}-dawn`} />
      <CelestialBody
        period={period}
        palette={palette}
        uid={`${uid}-cel`}
        progress={progress}
        reduceMotion={reduceMotion}
        artScaleX={artScaleX}
        artScaleY={artScaleY}
      />
    </View>
  );
}

function AnimatedScene({
  period,
  palette,
  reduceMotion,
  pageBg,
  isDark,
}: {
  period: GreetingScenePeriod;
  palette: GreetingScenePeriodPalette;
  reduceMotion: boolean;
  pageBg: string;
  isDark: boolean;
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
    const duration = g.loopDurationMs;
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
  }, [reduceMotion, progress, g.loopDurationMs, period]);

  return (
    <View
      onLayout={onLayout}
      style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.base, overflow: "visible" }]}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no"
    >
      {size.width > 0 && size.height > 0 ? (
        <>
          <SceneSky
            width={size.width}
            height={size.height}
            period={period}
            palette={palette}
            uid={uid}
          />
          <WeatherArt
            period={period}
            palette={palette}
            reduceMotion={reduceMotion}
            progress={progress}
            cardWidth={size.width}
            cardHeight={size.height}
          />
          <CloudsLayer
            period={period}
            palette={palette}
            reduceMotion={reduceMotion}
            cardWidth={size.width}
          />
          <TextFade
            width={size.width}
            height={size.height}
            palette={palette}
            uid={uid}
          />
          <TopSheen
            width={size.width}
            height={size.height}
            palette={palette}
            uid={uid}
          />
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
  /** __DEV__ only: null = auto (clock); otherwise force that scene. */
  const [devPeriodOverride, setDevPeriodOverride] = useState<GreetingScenePeriod | null>(
    null,
  );
  const displayPeriod: GreetingScenePeriod =
    __DEV__ && devPeriodOverride != null ? devPeriodOverride : period;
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
    const intervalMs = g.periodCheckIntervalMs;
    const intervalId = setInterval(refreshPeriod, intervalMs);
    const onAppState = (state: AppStateStatus) => {
      if (state === "active") refreshPeriod();
    };
    const appSub = AppState.addEventListener("change", onAppState);
    return () => {
      clearInterval(intervalId);
      appSub.remove();
    };
  }, [g.periodCheckIntervalMs]);

  useEffect(() => {
    let cancelled = false;
    void getGreetingLine(userId, displayPeriod).then((next) => {
      if (!cancelled) setLine(next);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, displayPeriod]);

  const palette = useMemo(() => paletteForPeriod(colors, displayPeriod), [colors, displayPeriod]);
  const nightLightShadow = displayPeriod === "night" && !colors.isDark;
  const textShadow = {
    textShadowColor: palette.textShadow,
    textShadowOffset: {
      width: g.textShadowOffsetX,
      height: nightLightShadow ? g.textShadowOffsetYNightLight : g.textShadowOffsetY,
    },
    textShadowRadius: nightLightShadow ? g.textShadowRadiusNightLight : g.textShadowRadius,
  } as const;

  const onDevCyclePeriod = () => {
    if (!__DEV__) return;
    setDevPeriodOverride((prev) => {
      const order = DEV_GREETING_PERIOD_CYCLE;
      const idx = order.findIndex((entry) => entry === prev);
      const next = order[(idx + 1) % order.length];
      return next ?? null;
    });
  };

  return (
    <Pressable
      accessibilityRole={__DEV__ ? "button" : undefined}
      accessibilityHint={
        __DEV__
          ? "Cycles greeting scene preview: morning, afternoon, evening, night, then auto"
          : undefined
      }
      onPress={__DEV__ ? onDevCyclePeriod : undefined}
      style={[
        styles.card,
        {
          height: g.height,
          borderRadius: g.borderRadius,
          borderWidth: g.borderWidth,
          borderColor: colors.cardBorder,
          marginBottom: g.marginBottom,
          backgroundColor: palette.base,
        },
      ]}
    >
      <AnimatedScene
        period={displayPeriod}
        palette={palette}
        reduceMotion={reduceMotion}
        pageBg={colors.screen}
        isDark={Boolean(colors.isDark)}
      />

      <View
        style={[
          styles.content,
          {
            paddingTop: g.paddingTop,
            paddingHorizontal: g.paddingHorizontal,
            paddingBottom: g.paddingBottom,
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.topRow}>
          <Text
            style={[
              styles.date,
              {
                color: palette.dateText,
                fontFamily: TYPOGRAPHY.fontFamily.semibold,
                fontSize: g.dateFontSize,
                letterSpacing: g.dateFontSize * g.dateLetterSpacingRatio,
              },
              textShadow,
            ]}
            numberOfLines={1}
          >
            {formatUkCheckInDate()}
          </Text>
          {weather?.temp != null ? (
            <Text
              style={[
                styles.temp,
                {
                  color: palette.tempText,
                  fontFamily: TYPOGRAPHY.fontFamily.semibold,
                  fontSize: g.tempFontSize,
                },
                textShadow,
              ]}
            >
              {`${Math.round(weather.temp)}\u00B0`}
            </Text>
          ) : null}
        </View>

        {/* Title + supportive line anchored at the bottom of the card. */}
        <View
          style={[styles.copyCenter, { paddingHorizontal: g.paddingHorizontal, paddingBottom: g.copyBottomInset }]}
          pointerEvents="none"
        >
          <View style={[styles.copy, { maxWidth: g.greetingMaxWidth }]}>
            <Text
              style={[
                styles.greeting,
                {
                  color: palette.greetingText,
                  fontFamily: TYPOGRAPHY.fontFamily.bold,
                  fontSize: g.greetingFontSize,
                  lineHeight: g.greetingLineHeight,
                  letterSpacing: g.greetingFontSize * g.greetingLetterSpacingRatio,
                  marginBottom: g.greetingToLineGap,
                },
                textShadow,
              ]}
              numberOfLines={2}
            >
              {greetingTitle(displayPeriod, userName)}
            </Text>
            {line ? (
              <Text
                style={[
                  styles.line,
                  {
                    color: palette.taglineText,
                    fontFamily: TYPOGRAPHY.fontFamily.medium,
                    fontSize: g.lineFontSize,
                    lineHeight: g.lineLineHeight,
                    letterSpacing: g.lineFontSize * g.lineLetterSpacingRatio,
                    maxWidth: g.lineMaxWidth,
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 0,
    // Clips top/bottom clouds that hang past the edge (window-into-sky).
    overflow: "hidden",
  },
  content: {
    flex: 1,
    // Above clouds (GREETING_SCENE.cloudsZIndex) so title + line stay readable.
    zIndex: 5,
  },
  topRow: {
    height: FLARE_LINE_HEIGHT.caption,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    zIndex: 2,
  },
  date: {
    flexShrink: 1,
    textTransform: "uppercase",
  },
  temp: {},
  copyCenter: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    zIndex: 1,
  },
  copy: {
    alignSelf: "flex-start",
  },
  greeting: {},
  line: {},
});
