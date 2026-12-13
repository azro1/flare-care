import { darkTheme as darkTokens, lightTheme as lightTokens } from "@expo/styleguide-base";
import type { Theme as NavTheme } from "@react-navigation/native";
import { DarkTheme as NavDark, DefaultTheme as NavLight } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, StyleSheet, View } from "react-native";
import { AuroraBackground } from "./components/AuroraBackground";
import { SLATE_SAGE, SLATE_SAGE_ACCENT_TEXT, SLATE_SAGE_LIGHT, SLATE_SAGE_ON_CHIP, SLATE_SAGE_ON_CHIP_LIGHT, SLATE_SAGE_OVERDUE, SLATE_SAGE_OVERDUE_LIGHT, SLATE_SAGE_PROGRESS, SLATE_SAGE_PROGRESS_LIGHT } from "./lib/slateSage";

const APPEARANCE_STORAGE_KEY = "flarecare.appearance.preference";

/**
 * Charcoal Ice (approved theme3 option-3). Bone-white light / charcoal dark + ice cyan.
 * Change a value here and every screen that uses it updates.
 */
const CHARCOAL_ICE_ACCENT = {
  dark: {
    primary: "#5AD0E8",
    meds: "#5AD0E8",
    hydration: "#5AD0E8",
    link: "#5AD0E8",
    accent: "#5AD0E8",
    heroStart: "#1A1C1E",
    heroEnd: "#101214",
    medsFill: "#3A3834",
    hydrationFill: "#1A3844",
    onCta: "#101214",
  },
  light: {
    primary: "#0A9BB5",
    meds: "#0A9BB5",
    hydration: "#0A9BB5",
    link: "#0A9BB5",
    accent: "#0A9BB5",
    heroStart: "#FFFEFA",
    heroEnd: "#FFFEFA",
    medsFill: "#E0DCD4",
    hydrationFill: "#B4DCE8",
    onCta: "#FFFFFF",
  },
} as const;

/**
 * Legacy tangerine / Midnight Lagoon accent — not active. Swap back by pointing
 * mapTokens at these instead of CHARCOAL_ICE_*.
 */
export const LEGACY_TANGERINE_ACCENT = {
  dark: {
    primary: "#FF8A3D",
    meds: "#FF8A3D",
    hydration: "#A970FF",
    link: "#FF8A3D",
    accent: "#FF8A3D",
    heroStart: "#22262A",
    heroEnd: "#16191B",
    medsFill: "#694127",
    hydrationFill: "#41325F",
    onCta: "#FFFFFF",
  },
  light: {
    primary: "#E8691C",
    meds: "#E8691C",
    hydration: "#7A3FD1",
    link: "#E8691C",
    accent: "#E8691C",
    heroStart: "#FFFFFF",
    heroEnd: "#FFFFFF",
    medsFill: "#F8C9A8",
    hydrationFill: "#D9C6F5",
    onCta: "#FFFFFF",
  },
} as const;

/**
 * Alternate theme object — Graphite Chartreuse (theme3 option-1). Not active.
 * Light: cool graphite + lime accent. Dark: near-black + electric chartreuse.
 */
export const GRAPHITE_CHARTREUSE_THEME = {
  dark: {
    screen: "#0C0E0C",
    card: "#161816",
    text: "#F0F2EC",
    textSecondary: "#A0A898",
    muted: "#7A8278",
    accent: "#C6F230",
    primary: "#C6F230",
    medsFill: "#3A4A18",
    hydrationFill: "#24302A",
    hydration: "#8AA89A",
    border: "#2A302A",
    tray: "#1E221E",
    navBar: "#0C0E0C",
    onCta: "#0C0E0C",
  },
  light: {
    screen: "#F0F1ED",
    card: "#FFFFFF",
    text: "#121412",
    textSecondary: "#4A5048",
    muted: "#6A7068",
    accent: "#6FA800",
    primary: "#6FA800",
    medsFill: "#D8EE98",
    hydrationFill: "#C5D0CA",
    hydration: "#5A7068",
    border: "#D0D4CC",
    tray: "#E4E6E0",
    navBar: "#FFFFFF",
    onCta: "#FFFFFF",
  },
} as const;

/**
 * Gumlemon (palette-1). Hot pink + lemon on black/white — Gumroad-style pop.
 * Flip ACTIVE_THEME to "gumlemon" to use. Charcoal Ice & Graphite stay intact.
 */
export const GUMLEMON_THEME = {
  dark: {
    screen: "#0A0A0A",
    card: "#161616",
    text: "#FAFAFA",
    textSecondary: "#C8C8C8",
    muted: "#8A8A8A",
    accent: "#FF90E8",
    primary: "#FF90E8",
    meds: "#FF90E8",
    medsFill: "#3A1F36",
    hydration: "#FFC900",
    hydrationFill: "#333333",
    border: "#2C2C2C",
    tray: "#1E1E1E",
    navBar: "#0A0A0A",
    onCta: "#0A0A0A",
    accentTodo: "#FF5EC8",
    accentKit: "#FFE566",
    progressTrack: "#1E1E1E",
    progressFill: "#FF90E8",
  },
  light: {
    screen: "#F4F4F0",
    card: "#FFFFFF",
    text: "#0A0A0A",
    textSecondary: "#3A3A3A",
    muted: "#6A6A6A",
    accent: "#B01090",
    primary: "#B01090",
    meds: "#C218A0",
    medsFill: "#FCE4F7",
    hydration: "#9A7A00",
    hydrationFill: "#FFF6C8",
    border: "#D4D4CE",
    tray: "#EBEBE6",
    navBar: "#FFFFFF",
    onCta: "#FFFFFF",
    accentTodo: "#B01090",
    accentKit: "#8A7400",
    progressTrack: "#E5E5E0",
    progressFill: "#B01090",
  },
} as const;

/**
 * Slate Sage — FlareCare’s locked palette (light + dark).
 * Colours live in `lib/slateSage.ts`. Do not set USE_INK_LEMON to false.
 */
export const USE_INK_LEMON = true;
export const INK_LEMON_THEME = {
  dark: {
    screen: SLATE_SAGE.screen,
    card: SLATE_SAGE.card,
    greeting: SLATE_SAGE.surfaceRaised,
    text: SLATE_SAGE.text,
    textSecondary: SLATE_SAGE.textSecondary,
    muted: SLATE_SAGE.textTertiary,
    accent: SLATE_SAGE.accent,
    primary: SLATE_SAGE.accent,
    meds: SLATE_SAGE.medsFillTop,
    medsFill: SLATE_SAGE.medsFillBottom,
    medsFillTop: SLATE_SAGE.medsFillTop,
    medsFillBottom: SLATE_SAGE.medsFillBottom,
    hydration: SLATE_SAGE.hydrationFillTop,
    hydrationFill: SLATE_SAGE.hydrationFillBottom,
    hydrationFillTop: SLATE_SAGE.hydrationFillTop,
    hydrationFillBottom: SLATE_SAGE.hydrationFillBottom,
    border: SLATE_SAGE.border,
    tray: SLATE_SAGE.screen,
    navBar: SLATE_SAGE.navBar,
    onCta: SLATE_SAGE.onAccent,
    accentTodo: SLATE_SAGE.accent,
    accentKit: SLATE_SAGE.success,
    progressTrack: SLATE_SAGE.progressTrack,
    progressFill: SLATE_SAGE_PROGRESS,
    success: SLATE_SAGE.success,
    warning: SLATE_SAGE.warning,
    error: SLATE_SAGE.error,
    /** Wave crest on the meds liquid. */
    medsCrest: SLATE_SAGE.medsFillTop,
    /** Wave crest on the hydration liquid. */
    hydrationCrest: SLATE_SAGE.hydrationFillTop,
    /** Stat tile title colour. */
    tileLabel: SLATE_SAGE.textSecondary,
    /** Stat tile denominator (/N). */
    denom: SLATE_SAGE.textTertiary,
    /** Glyph on a filled accent control. */
    tabOnAccent: SLATE_SAGE.onAccent,
    /** Still-to-do overdue meta. */
    overdue: SLATE_SAGE_OVERDUE,
    /** Idle tab icon + label. Lighter than the bar grey so it reads on trayRow. */
    iconIdle: SLATE_SAGE.textSecondary,
    /** Near-white plate behind Meds/Hydration icons. Dark only. */
    iconWell: SLATE_SAGE.iconWell,
  },
  light: {
    screen: SLATE_SAGE_LIGHT.screen,
    card: SLATE_SAGE_LIGHT.card,
    text: SLATE_SAGE_LIGHT.text,
    textSecondary: SLATE_SAGE_LIGHT.textSecondary,
    muted: SLATE_SAGE_LIGHT.muted,
    accent: SLATE_SAGE_LIGHT.accent,
    primary: SLATE_SAGE_LIGHT.accent,
    meds: SLATE_SAGE_LIGHT.medsFillTop,
    greeting: SLATE_SAGE_LIGHT.greeting,
    medsFill: SLATE_SAGE_LIGHT.medsFillBottom,
    medsFillTop: SLATE_SAGE_LIGHT.medsFillTop,
    medsFillBottom: SLATE_SAGE_LIGHT.medsFillBottom,
    hydration: SLATE_SAGE_LIGHT.hydrationFillTop,
    hydrationFill: SLATE_SAGE_LIGHT.hydrationFillBottom,
    hydrationFillTop: SLATE_SAGE_LIGHT.hydrationFillTop,
    hydrationFillBottom: SLATE_SAGE_LIGHT.hydrationFillBottom,
    success: SLATE_SAGE_LIGHT.success,
    warning: SLATE_SAGE_LIGHT.warning,
    error: SLATE_SAGE_LIGHT.error,
    border: SLATE_SAGE_LIGHT.border,
    tray: SLATE_SAGE_LIGHT.screenMid,
    navBar: SLATE_SAGE_LIGHT.navBar,
    onCta: SLATE_SAGE_LIGHT.onCta,
    accentTodo: SLATE_SAGE_LIGHT.accent,
    accentKit: SLATE_SAGE_LIGHT.accent,
    progressTrack: SLATE_SAGE_LIGHT.progressTrack,
    progressFill: SLATE_SAGE_PROGRESS_LIGHT,
    medsCrest: SLATE_SAGE_LIGHT.medsFillTop,
    hydrationCrest: SLATE_SAGE_LIGHT.hydrationFillTop,
    tileLabel: SLATE_SAGE_LIGHT.textSecondary,
    denom: SLATE_SAGE_LIGHT.muted,
    tabOnAccent: SLATE_SAGE_LIGHT.onCta,
    overdue: SLATE_SAGE_OVERDUE_LIGHT,
    iconIdle: SLATE_SAGE_LIGHT.textSecondary,
  },
} as const;

export const CARE_CARD_PALETTES = {
  /** Ink Lemon care card - charcoal tray (dark) / lemon wash (light). No brown. */
  inkLemon: {
    dark: { start: SLATE_SAGE.surfaceRaised, end: SLATE_SAGE.screen },
    light: { start: SLATE_SAGE_LIGHT.card, end: SLATE_SAGE_LIGHT.weatherBorder },
  },
  clay: {
    dark: { start: "#8A4B32", end: "#5E2F1F" },
    light: { start: "#9C5538", end: "#6E3824" },
  },
  slate: {
    dark: { start: "#3D5470", end: "#26364A" },
    light: { start: "#4A6380", end: "#2E4058" },
  },
  plum: {
    dark: { start: "#5A3A5C", end: "#3A2340" },
    light: { start: "#6A4570", end: "#45294C" },
  },
  olive: {
    dark: { start: "#5B6B2E", end: "#3E4A1E" },
    light: { start: "#66783A", end: "#465424" },
  },
} as const;

export type CareCardName = keyof typeof CARE_CARD_PALETTES;

/** The Care card on screen. Clay, slate, plum, or olive. */
export const CARE_CARD_ACTIVE: CareCardName = "clay";

/** Hero. Today check-in, Care, and the other top cards. Soft ice glow. */
const MOSS_CARD = {
  dark: {
    start: "#1A1C1E",
    end: "#101214",
    border: "#2E3236",
    text: "#F2F4F6",
    face: "#222528",
    faceBorder: "#2E3236",
    glow: "#5AD0E8",
    glowOpacity: 0.22,
  },
  light: {
    start: "#FFFEFA",
    end: "#FFFEFA",
    border: "#D8D2CA",
    text: "#16181A",
    face: "#EAE6E0",
    faceBorder: "#D8D2CA",
    glow: "#0A9BB5",
    glowOpacity: 0.12,
  },
} as const;

/** Brand primary for custom UI components (action sheets, etc.). */
export const MOBILE_BRAND_PRIMARY = CHARCOAL_ICE_ACCENT.light.primary;

/** Danger red — Delete account link text + that modal’s Delete button only. */
export const MOBILE_DESTRUCTIVE_FILL = "#dc2626" as const;

/** Charcoal Ice backgrounds (active). */
const CHARCOAL_ICE_BG = {
  dark: {
    screen: "#101214",
    card: "#1A1C1E",
    tray: "#222528",
    border: "#2E3236",
    navBar: "#101214",
  },
  light: {
    screen: "#F7F5F0",
    card: "#FFFEFA",
    tray: "#EAE6E0",
    border: "#D8D2CA",
    navBar: "#FFFEFA",
  },
} as const;

/** Legacy Midnight Lagoon backgrounds — not active. */
export const LEGACY_MIDNIGHT_LAGOON_BG = {
  dark: {
    screen: "#0A0C0D",
    card: "#15181A",
    tray: "#1D2224",
    border: "#283134",
    navBar: "#101315",
  },
  light: {
    screen: "#F5F8F8",
    card: "#FFFFFF",
    tray: "#EEF3F3",
    border: "#E0E7E8",
    navBar: "#FFFFFF",
  },
} as const;

/** Charcoal Ice text tokens. */
const CHARCOAL_ICE_TEXT = {
  dark: { main: "#F2F4F6", secondary: "#A0A6AC", muted: "#7A8088" },
  light: { main: "#16181A", secondary: "#4A4E54", muted: "#6A6E74" },
} as const;

/** In-app theme: fixed light or dark (no OS follow mode). */
export type AppearancePreference = "light" | "dark";

type StyleguideTheme = typeof lightTokens;

/**
 * Charcoal Ice color system for Flarecare mobile.
 * All components must use these tokens via `useFlareColors()`.
 */
export type GreetingScenePeriodPalette = {
  /** Card base fill behind sky wash. */
  base: string;
  /** Sky linear wash stops. */
  skyWashStart: string;
  skyWashMid: string;
  skyWashEnd: string;
  /** Mid-stop offset for sky wash (0–1). */
  skyWashMidOffset: number;
  /** Soft radial sky accents (atmosphere). */
  skyAccent0: string;
  skyAccent1: string;
  skyAccent2: string;
  skyAccent0Opacity: number;
  skyAccent1Opacity: number;
  skyAccent2Opacity: number;
  /** Left text-legibility fade colour + stop opacities. */
  textFade: string;
  textFadeOpacity0: number;
  textFadeOpacity1: number;
  textFadeOpacity2: number;
  /** Celestial glow radial stops (moon only — suns render without glow). */
  glow0: string;
  glow1: string;
  glow2: string;
  glow3: string;
  glowOpacity0: number;
  glowOpacity1: number;
  glowOpacity2: number;
  glowOpacity3: number;
  glowInnerOpacity: number;
  /** Celestial body radial stops (glossy sphere). */
  body0: string;
  body1: string;
  body2: string;
  body3: string;
  body4: string;
  /** Specular highlight radial. */
  spec0: string;
  spec1: string;
  /** Tiny white sparkle on body. */
  sparkle: string;
  sparkOpacity: number;
  /** Cloud linear top/bot gradients + solid fills. */
  cloudTop0: string;
  cloudTop1: string;
  cloudTop2: string;
  cloudBot0: string;
  cloudBot1: string;
  cloudPeak: string;
  cloudSoftA: string;
  cloudSoftB: string;
  cloudRimA: string;
  cloudRimB: string;
  dawnBand: string;
  sunUnderside: string;
  /** Night moon crater fill + per-crater opacities (5). */
  moonCrater: string;
  moonCraterOpacities: readonly [number, number, number, number, number];
  star: string;
  starWarm: string;
  starCool: string;
  sheen: string;
  sheenOpacity: number;
  edgeStroke: string;
  dateText: string;
  tempText: string;
  greetingText: string;
  taglineText: string;
  textShadow: string;
};

/** Legacy soft greeting sky palettes — light. Kept for GreetingSceneCard; not used on Today. */
const GREETING_SCENE_PALETTES_LIGHT: {
  morning: GreetingScenePeriodPalette;
  afternoon: GreetingScenePeriodPalette;
  evening: GreetingScenePeriodPalette;
  night: GreetingScenePeriodPalette;
} = {
  morning: {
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
  },
  afternoon: {
    base: "#A4C6E0",
    skyWashStart: "#96BCE0",
    skyWashMid: "#B0D0E8",
    skyWashEnd: "#C4D8E8",
    skyWashMidOffset: 0.42,
    skyAccent0: "#FFFFFF",
    skyAccent1: "rgba(180,210,230,1)",
    skyAccent2: "#B8D8F5",
    skyAccent0Opacity: 0.1,
    skyAccent1Opacity: 0.2,
    skyAccent2Opacity: 0,
    textFade: "#F0F6FC",
    textFadeOpacity0: 0.52,
    textFadeOpacity1: 0.38,
    textFadeOpacity2: 0.1,
    glow0: "#FFE8A0",
    glow1: "#FFC860",
    glow2: "#FFA040",
    glow3: "#FF9030",
    glowOpacity0: 0.4,
    glowOpacity1: 0.16,
    glowOpacity2: 0.04,
    glowOpacity3: 0,
    glowInnerOpacity: 0.55,
    body0: "#FFF6D8",
    body1: "#FFECB0",
    body2: "#FFE08A",
    body3: "#FFD878",
    body4: "#FFD070",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.55,
    cloudTop0: "#FFFFFF",
    cloudTop1: "#F5F8FB",
    cloudTop2: "#E2EAF2",
    cloudBot0: "#D4DEE8",
    cloudBot1: "#B4C4D4",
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
  },
  evening: {
    base: "#C4B0B8",
    skyWashStart: "#9AA8C0",
    skyWashMid: "#C8A898",
    skyWashEnd: "#E0B898",
    skyWashMidOffset: 0.48,
    skyAccent0: "rgba(180,100,120,1)",
    skyAccent1: "rgba(120,130,180,1)",
    skyAccent2: "#3C3278",
    skyAccent0Opacity: 0.12,
    skyAccent1Opacity: 0.14,
    skyAccent2Opacity: 0,
    textFade: "#F8ECE4",
    textFadeOpacity0: 0.62,
    textFadeOpacity1: 0.42,
    textFadeOpacity2: 0.12,
    glow0: "#FFB060",
    glow1: "#FF8A40",
    glow2: "#E06030",
    glow3: "#C04040",
    glowOpacity0: 0.4,
    glowOpacity1: 0.16,
    glowOpacity2: 0.05,
    glowOpacity3: 0,
    glowInnerOpacity: 0.55,
    body0: "#FFE0A8",
    body1: "#FFB050",
    body2: "#FF8A40",
    body3: "#E86828",
    body4: "#C05028",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.45,
    cloudTop0: "#F8E8D8",
    cloudTop1: "#E8D0C0",
    cloudTop2: "#C8B0A0",
    cloudBot0: "#C8A898",
    cloudBot1: "#A88880",
    cloudPeak: "#F0D8C8",
    cloudSoftA: "#E8D0C0",
    cloudSoftB: "#E0C8B8",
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
    sheenOpacity: 0.04,
    edgeStroke: "rgba(21,34,56,0.07)",
    dateText: "#2A3A55",
    tempText: "#152238",
    greetingText: "#152238",
    taglineText: "#2A3A55",
    textShadow: "rgba(255,255,255,0.30)",
  },
  night: {
    base: "#445264",
    skyWashStart: "#556478",
    skyWashMid: "#445264",
    skyWashEnd: "#3A4658",
    skyWashMidOffset: 0.42,
    skyAccent0: "rgba(160,185,215,1)",
    skyAccent1: "rgba(100,120,150,1)",
    skyAccent2: "rgba(70,85,110,1)",
    skyAccent0Opacity: 0.12,
    skyAccent1Opacity: 0.1,
    skyAccent2Opacity: 0.12,
    textFade: "#1E2634",
    textFadeOpacity0: 0.7,
    textFadeOpacity1: 0.42,
    textFadeOpacity2: 0.1,
    glow0: "#E8F0FA",
    glow1: "#C0D0E8",
    glow2: "#90A4C8",
    glow3: "#6070A0",
    glowOpacity0: 0.32,
    glowOpacity1: 0.14,
    glowOpacity2: 0.05,
    glowOpacity3: 0,
    glowInnerOpacity: 0.42,
    body0: "#FBFCFE",
    body1: "#F0F4FA",
    body2: "#E2E8F2",
    body3: "#D0D8E6",
    body4: "#C4CCD8",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.5,
    cloudTop0: "#7A8898",
    cloudTop1: "#5A6878",
    cloudTop2: "#3E4A5A",
    cloudBot0: "#4A5464",
    cloudBot1: "#2A3444",
    cloudPeak: "#5A6880",
    cloudSoftA: "#7A8898",
    cloudSoftB: "#5A6878",
    cloudRimA: "#7A8898",
    cloudRimB: "#6A7890",
    dawnBand: "#FF9A60",
    sunUnderside: "#E07018",
    moonCrater: "#A8B4C8",
    moonCraterOpacities: [0.22, 0.18, 0.2, 0.16, 0.14] as const,
    star: "#FFFFFF",
    starWarm: "#FFE8C0",
    starCool: "#E8F0FF",
    sheen: "#FFFFFF",
    sheenOpacity: 0.04,
    edgeStroke: "rgba(21,34,56,0.10)",
    dateText: "#FFFFFF",
    tempText: "#FFFFFF",
    greetingText: "#FFFFFF",
    taglineText: "rgba(255,255,255,0.90)",
    textShadow: "rgba(0,0,0,0.55)",
  },
};

/** Legacy soft greeting sky palettes — dark. Kept for GreetingSceneCard; not used on Today. */
const GREETING_SCENE_PALETTES_DARK: {
  morning: GreetingScenePeriodPalette;
  afternoon: GreetingScenePeriodPalette;
  evening: GreetingScenePeriodPalette;
  night: GreetingScenePeriodPalette;
} = {
  morning: {
    base: "#1A2432",
    skyWashStart: "#1E2C3C",
    skyWashMid: "#162230",
    skyWashEnd: "#1A222C",
    skyWashMidOffset: 0.42,
    skyAccent0: "rgba(180,210,240,1)",
    skyAccent1: "rgba(255,160,120,1)",
    skyAccent2: "#FFC8A0",
    skyAccent0Opacity: 0.08,
    skyAccent1Opacity: 0.1,
    skyAccent2Opacity: 0,
    textFade: "#0E121A",
    textFadeOpacity0: 0.72,
    textFadeOpacity1: 0.45,
    textFadeOpacity2: 0.12,
    glow0: "#FFE0A0",
    glow1: "#FFB060",
    glow2: "#E08040",
    glow3: "#C06030",
    glowOpacity0: 0.28,
    glowOpacity1: 0.12,
    glowOpacity2: 0.04,
    glowOpacity3: 0,
    glowInnerOpacity: 0.45,
    body0: "#FFF0D0",
    body1: "#FFD080",
    body2: "#F0A848",
    body3: "#D88830",
    body4: "#B06820",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.45,
    cloudTop0: "#6A7890",
    cloudTop1: "#4A5868",
    cloudTop2: "#2E3848",
    cloudBot0: "#4A5464",
    cloudBot1: "#222A38",
    cloudPeak: "#5A6880",
    cloudSoftA: "#7A8898",
    cloudSoftB: "#4A5868",
    cloudRimA: "#7A8898",
    cloudRimB: "#6A7890",
    dawnBand: "#7088C0",
    sunUnderside: "#4050A0",
    moonCrater: "#A8B4C8",
    moonCraterOpacities: [0, 0, 0, 0, 0] as const,
    star: "#FFFFFF",
    starWarm: "#FFE8C0",
    starCool: "#D0E0FF",
    sheen: "#FFFFFF",
    sheenOpacity: 0.035,
    edgeStroke: "rgba(255,255,255,0.04)",
    dateText: "rgba(232,236,238,0.58)",
    tempText: "rgba(242,246,248,0.88)",
    greetingText: "#FFFFFF",
    taglineText: "rgba(232,236,238,0.78)",
    textShadow: "rgba(0,0,0,0.5)",
  },
  afternoon: {
    base: "#141C26",
    skyWashStart: "#182430",
    skyWashMid: "#131A24",
    skyWashEnd: "#0E141C",
    skyWashMidOffset: 0.42,
    skyAccent0: "rgba(120,160,200,1)",
    skyAccent1: "rgba(60,90,120,1)",
    skyAccent2: "#B8D8F5",
    skyAccent0Opacity: 0.06,
    skyAccent1Opacity: 0.1,
    skyAccent2Opacity: 0,
    textFade: "#0C1016",
    textFadeOpacity0: 0.7,
    textFadeOpacity1: 0.42,
    textFadeOpacity2: 0.1,
    glow0: "#E8D090",
    glow1: "#C8A860",
    glow2: "#A08040",
    glow3: "#806030",
    glowOpacity0: 0.22,
    glowOpacity1: 0.1,
    glowOpacity2: 0.03,
    glowOpacity3: 0,
    glowInnerOpacity: 0.4,
    body0: "#F8E8C0",
    body1: "#F0D8A0",
    body2: "#E8C878",
    body3: "#E0C070",
    body4: "#D8B868",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.4,
    cloudTop0: "#6A7890",
    cloudTop1: "#4A5868",
    cloudTop2: "#2E3848",
    cloudBot0: "#4A5464",
    cloudBot1: "#222A38",
    cloudPeak: "#5A6880",
    cloudSoftA: "#7A8898",
    cloudSoftB: "#4A5868",
    cloudRimA: "#7A8898",
    cloudRimB: "#6A7890",
    dawnBand: "#7088C0",
    sunUnderside: "#4050A0",
    moonCrater: "#A8B4C8",
    moonCraterOpacities: [0, 0, 0, 0, 0] as const,
    star: "#FFFFFF",
    starWarm: "#FFE8C0",
    starCool: "#D0E0FF",
    sheen: "#FFFFFF",
    sheenOpacity: 0.04,
    edgeStroke: "rgba(255,255,255,0.04)",
    dateText: "rgba(232,236,238,0.58)",
    tempText: "rgba(242,246,248,0.88)",
    greetingText: "#FFFFFF",
    taglineText: "rgba(232,236,238,0.78)",
    textShadow: "rgba(0,0,0,0.5)",
  },
  evening: {
    base: "#18141E",
    skyWashStart: "#221E30",
    skyWashMid: "#18141E",
    skyWashEnd: "#141018",
    skyWashMidOffset: 0.42,
    skyAccent0: "rgba(160,70,90,1)",
    skyAccent1: "rgba(80,70,130,1)",
    skyAccent2: "#3C3278",
    skyAccent0Opacity: 0.1,
    skyAccent1Opacity: 0.12,
    skyAccent2Opacity: 0,
    textFade: "#0C0A12",
    textFadeOpacity0: 0.75,
    textFadeOpacity1: 0.48,
    textFadeOpacity2: 0.12,
    glow0: "#FFB060",
    glow1: "#E07840",
    glow2: "#C05030",
    glow3: "#903040",
    glowOpacity0: 0.32,
    glowOpacity1: 0.14,
    glowOpacity2: 0.04,
    glowOpacity3: 0,
    glowInnerOpacity: 0.5,
    body0: "#FFE0A8",
    body1: "#FFA848",
    body2: "#E87030",
    body3: "#C85828",
    body4: "#A04028",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.4,
    cloudTop0: "#E0C8B8",
    cloudTop1: "#B89888",
    cloudTop2: "#786068",
    cloudBot0: "#C8A898",
    cloudBot1: "#504048",
    cloudPeak: "#5A6880",
    cloudSoftA: "#7A8898",
    cloudSoftB: "#4A5868",
    cloudRimA: "#7A8898",
    cloudRimB: "#6A7890",
    dawnBand: "#7088C0",
    sunUnderside: "#4050A0",
    moonCrater: "#A8B4C8",
    moonCraterOpacities: [0, 0, 0, 0, 0] as const,
    star: "#FFFFFF",
    starWarm: "#FFE8C0",
    starCool: "#D0E0FF",
    sheen: "#FFFFFF",
    sheenOpacity: 0.035,
    edgeStroke: "rgba(255,255,255,0.04)",
    dateText: "rgba(232,236,238,0.58)",
    tempText: "rgba(242,246,248,0.88)",
    greetingText: "#FFFFFF",
    taglineText: "rgba(232,236,238,0.78)",
    textShadow: "rgba(0,0,0,0.5)",
  },
  night: {
    base: "#0E1218",
    skyWashStart: "#141A28",
    skyWashMid: "#0E121C",
    skyWashEnd: "#0A0C0D",
    skyWashMidOffset: 0.42,
    skyAccent0: "rgba(120,150,190,1)",
    skyAccent1: "rgba(70,85,120,1)",
    skyAccent2: "rgba(40,50,70,1)",
    skyAccent0Opacity: 0.1,
    skyAccent1Opacity: 0.1,
    skyAccent2Opacity: 0.14,
    textFade: "#0A0C12",
    textFadeOpacity0: 0.72,
    textFadeOpacity1: 0.45,
    textFadeOpacity2: 0.1,
    glow0: "#E0EAF8",
    glow1: "#B0C4E0",
    glow2: "#8098C0",
    glow3: "#506090",
    glowOpacity0: 0.26,
    glowOpacity1: 0.12,
    glowOpacity2: 0.04,
    glowOpacity3: 0,
    glowInnerOpacity: 0.38,
    body0: "#F6F8FC",
    body1: "#E8EEF6",
    body2: "#D4DCE8",
    body3: "#C0CAD8",
    body4: "#B0BAC8",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.45,
    cloudTop0: "#5A6878",
    cloudTop1: "#3E4A58",
    cloudTop2: "#2A3444",
    cloudBot0: "#4A5464",
    cloudBot1: "#1A222E",
    cloudPeak: "#5A6880",
    cloudSoftA: "#7A8898",
    cloudSoftB: "#4A5868",
    cloudRimA: "#7A8898",
    cloudRimB: "#6A7890",
    dawnBand: "#7088C0",
    sunUnderside: "#4050A0",
    moonCrater: "#A8B4C8",
    moonCraterOpacities: [0.2, 0.16, 0.18, 0.14, 0.12] as const,
    star: "#FFFFFF",
    starWarm: "#FFE8C0",
    starCool: "#D0E0FF",
    sheen: "#FFFFFF",
    sheenOpacity: 0.03,
    edgeStroke: "rgba(255,255,255,0.035)",
    dateText: "rgba(232,236,238,0.58)",
    tempText: "rgba(242,246,248,0.88)",
    greetingText: "#FFFFFF",
    taglineText: "rgba(232,236,238,0.78)",
    textShadow: "rgba(0,0,0,0.5)",
  },
};


/** Ink Lemon greeting scenes - ink / grey / lemon only (no blue/orange sky). */
function inkLemonGreetingPeriod(isDark: boolean): GreetingScenePeriodPalette {
  if (isDark) {
    return {
      base: "#141518",
      skyWashStart: "#141518",
      skyWashMid: "#1F2125",
      skyWashEnd: "#000000",
      skyWashMidOffset: 0.45,
      skyAccent0: "rgba(255,230,0,1)",
      skyAccent1: "rgba(255,230,0,1)",
      skyAccent2: "#FFE600",
      skyAccent0Opacity: 0.06,
      skyAccent1Opacity: 0.04,
      skyAccent2Opacity: 0,
      textFade: "#000000",
      textFadeOpacity0: 0.7,
      textFadeOpacity1: 0.4,
      textFadeOpacity2: 0.1,
      glow0: "#FFE600",
      glow1: "#FFF066",
      glow2: "#B8B800",
      glow3: "#6A6A00",
      glowOpacity0: 0.22,
      glowOpacity1: 0.1,
      glowOpacity2: 0.04,
      glowOpacity3: 0,
      glowInnerOpacity: 0.4,
      body0: "#FFF9A8",
      body1: "#FFE600",
      body2: "#E6CF00",
      body3: "#B8A600",
      body4: "#7A7000",
      spec0: "#FFFFFF",
      spec1: "#FFFFFF",
      sparkle: "#FFFFFF",
      sparkOpacity: 0.4,
      cloudTop0: "#3A3A3A",
      cloudTop1: "#2A2D33",
      cloudTop2: "#1F2125",
      cloudBot0: "#2A2D33",
      cloudBot1: "#141518",
      cloudPeak: "#3A3A3A",
      cloudSoftA: "#4A4A4A",
      cloudSoftB: "#2A2D33",
      cloudRimA: "#4A4A4A",
      cloudRimB: "#3A3A3A",
      dawnBand: "#FFE600",
      sunUnderside: "#B8A600",
      moonCrater: "#808080",
      moonCraterOpacities: [0.18, 0.14, 0.16, 0.12, 0.1] as const,
      star: "#FFE600",
      starWarm: "#FFF9A8",
      starCool: "#FFFFFF",
      sheen: "#FFFFFF",
      sheenOpacity: 0.03,
      edgeStroke: "rgba(255,255,255,0.04)",
      dateText: "rgba(255,255,255,0.58)",
      tempText: "rgba(255,255,255,0.88)",
      greetingText: "#FFFFFF",
      taglineText: "rgba(255,255,255,0.78)",
      textShadow: "rgba(0,0,0,0.5)",
    };
  }
  return {
    base: "#FFFFFF",
    skyWashStart: "#FFF9A8",
    skyWashMid: "#FFFFFF",
    skyWashEnd: "#F7F7F5",
    skyWashMidOffset: 0.42,
    skyAccent0: "rgba(255,230,0,1)",
    skyAccent1: "rgba(20,20,20,1)",
    skyAccent2: "#FFE600",
    skyAccent0Opacity: 0.12,
    skyAccent1Opacity: 0.04,
    skyAccent2Opacity: 0,
    textFade: "#FFFFFF",
    textFadeOpacity0: 0.55,
    textFadeOpacity1: 0.35,
    textFadeOpacity2: 0.1,
    glow0: "#FFE600",
    glow1: "#FFF4A8",
    glow2: "#FFE566",
    glow3: "#E6CF00",
    glowOpacity0: 0.35,
    glowOpacity1: 0.14,
    glowOpacity2: 0.04,
    glowOpacity3: 0,
    glowInnerOpacity: 0.5,
    body0: "#FFFCE0",
    body1: "#FFE600",
    body2: "#FFD800",
    body3: "#E6CF00",
    body4: "#B8A600",
    spec0: "#FFFFFF",
    spec1: "#FFFFFF",
    sparkle: "#FFFFFF",
    sparkOpacity: 0.5,
    cloudTop0: "#FFFFFF",
    cloudTop1: "#F0F0EE",
    cloudTop2: "#E8E8E4",
    cloudBot0: "#E2E2DE",
    cloudBot1: "#D0D0CC",
    cloudPeak: "#FFFFFF",
    cloudSoftA: "#FAFAF8",
    cloudSoftB: "#F0F0EE",
    cloudRimA: "#FFF4A8",
    cloudRimB: "#FFE600",
    dawnBand: "#FFE600",
    sunUnderside: "#E6CF00",
    moonCrater: "#C8C8C4",
    moonCraterOpacities: [0, 0, 0, 0, 0] as const,
    star: "#141414",
    starWarm: "#8A7400",
    starCool: "#3D3D3D",
    sheen: "#FFFFFF",
    sheenOpacity: 0.04,
    edgeStroke: "rgba(20,20,20,0.06)",
    dateText: "#3D3D3D",
    tempText: "#141414",
    greetingText: "#141414",
    taglineText: "#3D3D3D",
    textShadow: "rgba(255,255,255,0.35)",
  };
}

function inkLemonGreetingScenes(isDark: boolean): typeof GREETING_SCENE_PALETTES_LIGHT {
  const p = inkLemonGreetingPeriod(isDark);
  return { morning: p, afternoon: p, evening: p, night: p };
}

export type FlareColors = {
  isDark: boolean;
  screen: string;
  /** Opaque screen colour. Splash, boot cover, and stack cards use this so the previous screen does not show through. */
  screenSolid: string;
  card: string;
  cardBorder: string;
  tray: string;
  navBar: string;
  primary: string;
  meds: string;
  primaryHover: string;
  primaryDisabledBg: string;
  hydration: string;
  medsFill: string;
  hydrationFill: string;
  /** Top of the meds liquid gradient. */
  medsFillTop: string;
  /** Bottom of the meds liquid gradient. */
  medsFillBottom: string;
  /** Top of the hydration liquid gradient. */
  hydrationFillTop: string;
  /** Bottom of the hydration liquid gradient. */
  hydrationFillBottom: string;
  heroStart: string;
  heroEnd: string;
  /** Care appointment card gradient (Ink Lemon: charcoal/lemon, never brown). */
  careStart: string;
  careEnd: string;
  /** Appointment detail icon tile. */
  appointmentIconTile: string;
  /** Your Summary / Health Overview icon tile. */
  summaryIconTile: string;
  /** Still-to-do / list icon chip background (Ink Lemon: grey square; light #F0F0F0). */
  listIconTile: string;
  /** Glyph on listIconTile (Ink Lemon: lemon glyph both modes). */
  listIconGlyph: string;
  /** Today progress track (unfilled). */
  progressTrack: string;
  /** Today progress fill. */
  progressFill: string;
  /** Still-to-do accent (todo rows / leftover link). */
  accentTodo: string;
  /** Kit / supplies accent in still-to-do. */
  accentKit: string;
  /** Active bottom-tab glyph + label (Ink Lemon light = ink, not lemon-on-white). */
  navActive: string;
  /** Active tab icon (label uses navActive). */
  navActiveIcon: string;
  /** Inactive tab icon and label. Ink Lemon light uses the grey, not the near-black body text. */
  navInactive: string;
  /** Wave crest stroke on My meds tile. */
  medsCrest: string;
  /** Wave crest stroke on My hydration tile. */
  hydrationCrest: string;
  /** Stat tile title (s1 tile-label). */
  tileLabel: string;
  /** Stat tile /N colour (s1 denom). */
  denom: string;
  /** Glyph colour on light-mode active tab pill. */
  tabOnAccent: string;
  /** Still-to-do overdue meta. */
  overdue: string;
  /** Soft card shadow. Velvet Ember dark: 0 9px 18px rgba(0,0,0,0.35). */
  cardShadow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  /** 0 0 8px coral glow on the progress fill, active nav, and task rail. */
  accentGlow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  /** Soft wash behind the greeting card. Lagoon Peach leaves this clear. */
  greetingGlow: string;
  /** Peach glow colour for the greeting flame. */
  mascotGlow: string;
  /** Floating tab bar shadow (s1). */
  navShadow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  /** Add appointment sheet field fill, placeholder, and backdrop. */
  sheetFieldBg: string;
  sheetPlaceholder: string;
  sheetBackdrop: string;
  /** My IBD Card medication chips. */
  ibdMedChipBg: string;
  ibdMedChipText: string;
  /** Soft moss card (Today check-in). */
  mossCardStart: string;
  mossCardEnd: string;
  mossCardBorder: string;
  mossCardText: string;
  mossCardFace: string;
  mossCardFaceBorder: string;
  mossCardGlow: string;
  mossCardGlowOpacity: number;
  /** Filled primary actions. */
  cta: string;
  /** Label and icon on a filled primary button. */
  onCta: string;
  link: string;
  accent: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  danger: string;
  success: string;
  warning: string;
  destructiveFill: string;
  inputBg: string;
  inputBorder: string;
  secondaryBtnBg: string;
  secondaryBtnBorder: string;
  secondaryBtnText: string;
  white: string;
  /** Small shapes sit one step off their parent. Never reuse the parent fill. */
  raised: {
    onBg: { bg: string; border: string };
    onCard: { bg: string; border: string };
    onHero: { bg: string; bgEnd?: string; border: string };
    mood: { bg: string; border: string };
    shadow: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
  };
  appearanceChipInactiveBg: string;
  appearanceChipInactiveText: string;
  modalBackdrop: string;
  instructionScrim: string;
  /** Legacy soft greeting scene palettes (unused on Today plain card). */
  greetingScene: typeof GREETING_SCENE_PALETTES_LIGHT;
  surfaceSubtle: string;
  /** Circular icon well (lock, fingerprint, avatar). */
  iconDisc: string;
  /** Near-white plate behind Today tile icons. Dark Soft Well only. */
  iconWell: string;
  surfaceRaised: string;
  reportBg: string;
  reportBorder: string;
};

/**
 * Active app theme. "gumlemon" (active), "charcoalIce", or "graphiteChartreuse".
 * Flip this one value to switch the whole app.
 */
export type ActiveThemeName = "charcoalIce" | "graphiteChartreuse" | "gumlemon";
export const ACTIVE_THEME: ActiveThemeName = "gumlemon";

function charcoalIcePalette(isDark: boolean) {
  return {
    bg: isDark ? CHARCOAL_ICE_BG.dark : CHARCOAL_ICE_BG.light,
    colors: isDark ? CHARCOAL_ICE_ACCENT.dark : CHARCOAL_ICE_ACCENT.light,
    text: isDark ? CHARCOAL_ICE_TEXT.dark : CHARCOAL_ICE_TEXT.light,
  };
}

function graphitePalette(isDark: boolean) {
  const g = isDark ? GRAPHITE_CHARTREUSE_THEME.dark : GRAPHITE_CHARTREUSE_THEME.light;
  return {
    bg: { screen: g.screen, card: g.card, tray: g.tray, border: g.border, navBar: g.navBar },
    colors: {
      primary: g.primary,
      meds: g.primary,
      hydration: g.hydration,
      link: g.primary,
      accent: g.accent,
      heroStart: g.card,
      heroEnd: g.card,
      medsFill: g.medsFill,
      hydrationFill: g.hydrationFill,
      onCta: g.onCta,
    },
    text: { main: g.text, secondary: g.textSecondary, muted: g.muted },
  };
}

function gumlemonPalette(isDark: boolean) {
  const src = USE_INK_LEMON ? INK_LEMON_THEME : GUMLEMON_THEME;
  const g = isDark ? src.dark : src.light;
  return {
    bg: { screen: g.screen, card: g.card, tray: g.tray, border: g.border, navBar: g.navBar },
    colors: {
      primary: g.primary,
      meds: g.meds,
      hydration: g.hydration,
      link: USE_INK_LEMON ? g.accent : g.primary,
      accent: g.accent,
      heroStart: g.card,
      heroEnd: g.card,
      medsFill: g.medsFill,
      hydrationFill: g.hydrationFill,
      onCta: g.onCta,
    },
    text: { main: g.text, secondary: g.textSecondary, muted: g.muted },
  };
}

function mapTokens(_t: StyleguideTheme, isDark: boolean): FlareColors {
  const pal =
    ACTIVE_THEME === "gumlemon"
      ? gumlemonPalette(isDark)
      : ACTIVE_THEME === "graphiteChartreuse"
        ? graphitePalette(isDark)
        : charcoalIcePalette(isDark);
  const bg = pal.bg;
  const colors = pal.colors;
  const text = pal.text;

  const gumTheme = ACTIVE_THEME === "gumlemon" ? (USE_INK_LEMON ? INK_LEMON_THEME : GUMLEMON_THEME) : null;
  const gumTone = gumTheme ? (isDark ? gumTheme.dark : gumTheme.light) : null;
  const inkLemonOn = ACTIVE_THEME === "gumlemon" && USE_INK_LEMON;

  return {
    isDark,
    screen: bg.screen,
    screenSolid: bg.screen,
    card: bg.card,
    cardBorder: bg.border,
    tray: bg.tray,
    navBar: bg.navBar,
    primary: colors.primary,
    meds: colors.meds,
    primaryHover: colors.primary,
    primaryDisabledBg: bg.border,
    hydration: colors.hydration,
    medsFill: colors.medsFill,
    hydrationFill: colors.hydrationFill,
    medsFillTop:
      inkLemonOn && gumTone && "medsFillTop" in gumTone ? gumTone.medsFillTop : colors.medsFill,
    medsFillBottom:
      inkLemonOn && gumTone && "medsFillBottom" in gumTone ? gumTone.medsFillBottom : colors.medsFill,
    hydrationFillTop:
      inkLemonOn && gumTone && "hydrationFillTop" in gumTone ? gumTone.hydrationFillTop : colors.hydrationFill,
    hydrationFillBottom:
      inkLemonOn && gumTone && "hydrationFillBottom" in gumTone ? gumTone.hydrationFillBottom : colors.hydrationFill,
    heroStart: colors.heroStart,
    heroEnd: colors.heroEnd,
    careStart:
      ACTIVE_THEME === "gumlemon" && USE_INK_LEMON
        ? CARE_CARD_PALETTES.inkLemon[isDark ? "dark" : "light"].start
        : CARE_CARD_PALETTES[CARE_CARD_ACTIVE][isDark ? "dark" : "light"].start,
    careEnd:
      ACTIVE_THEME === "gumlemon" && USE_INK_LEMON
        ? CARE_CARD_PALETTES.inkLemon[isDark ? "dark" : "light"].end
        : CARE_CARD_PALETTES[CARE_CARD_ACTIVE][isDark ? "dark" : "light"].end,
    appointmentIconTile:
      ACTIVE_THEME === "gumlemon" && USE_INK_LEMON
        ? isDark
          ? SLATE_SAGE.surfaceRaised
          : SLATE_SAGE_LIGHT.screenMid
        : ACTIVE_THEME === "gumlemon"
          ? isDark
            ? "rgba(255,144,232,0.22)"
            : "rgba(176,16,144,0.14)"
          : ACTIVE_THEME === "graphiteChartreuse"
            ? isDark
              ? "rgba(198,242,48,0.16)"
              : "rgba(111,168,0,0.12)"
            : isDark
              ? "rgba(90,208,232,0.16)"
              : "rgba(10,155,181,0.12)",
    summaryIconTile:
      ACTIVE_THEME === "gumlemon" && USE_INK_LEMON
        ? isDark
          ? SLATE_SAGE.surfaceRaised
          : SLATE_SAGE_LIGHT.screenMid
        : ACTIVE_THEME === "gumlemon"
          ? isDark
            ? "rgba(255,144,232,0.22)"
            : "rgba(176,16,144,0.14)"
          : ACTIVE_THEME === "graphiteChartreuse"
            ? isDark
              ? "rgba(198,242,48,0.16)"
              : "rgba(111,168,0,0.12)"
            : isDark
              ? "rgba(90,208,232,0.16)"
              : "rgba(10,155,181,0.12)",
    sheetFieldBg: isDark ? bg.tray : bg.card,
    sheetPlaceholder: text.muted,
    sheetBackdrop: isDark ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.25)",
    ibdMedChipBg: bg.tray,
    ibdMedChipText: text.main,
    mossCardStart: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].start : bg.card,
    mossCardEnd: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].end : bg.card,
    mossCardBorder: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].border : bg.border,
    mossCardText: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].text : text.main,
    mossCardFace: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].face : bg.tray,
    mossCardFaceBorder: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].faceBorder : bg.border,
    mossCardGlow: ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].glow : colors.primary,
    mossCardGlowOpacity:
      ACTIVE_THEME === "charcoalIce" ? MOSS_CARD[isDark ? "dark" : "light"].glowOpacity : isDark ? 0.22 : 0.12,
    cta: colors.primary,
    onCta: colors.onCta,
    link: colors.link,
    accent: colors.accent,
    text: text.main,
    textSecondary: text.secondary,
    textMuted: text.muted,
    danger: inkLemonOn && gumTone && "error" in gumTone ? gumTone.error : isDark ? "#F87171" : "#C81E1E",
    success: inkLemonOn && gumTone && "success" in gumTone ? gumTone.success : colors.primary,
    warning: inkLemonOn && gumTone && "warning" in gumTone ? gumTone.warning : colors.accent,
    destructiveFill: MOBILE_DESTRUCTIVE_FILL,
    inputBg: bg.tray,
    inputBorder: bg.border,
    secondaryBtnBg: bg.tray,
    secondaryBtnBorder: bg.border,
    secondaryBtnText: text.main,
    white: "#ffffff",
    raised: isDark
      ? {
          onBg: { bg: bg.tray, border: bg.border },
          onCard: { bg: bg.tray, border: bg.border },
          onHero: { bg: bg.tray, bgEnd: bg.card, border: bg.border },
          mood: { bg: bg.tray, border: bg.border },
          shadow: {
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.35,
            shadowRadius: 6,
            elevation: 3,
          },
        }
      : {
          onBg: { bg: bg.card, border: bg.border },
          onCard: { bg: bg.tray, border: bg.border },
          onHero: { bg: bg.tray, border: bg.border },
          mood: { bg: bg.tray, border: bg.border },
          shadow: {
            shadowColor: text.main,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 2,
            elevation: 1,
          },
        },
    appearanceChipInactiveBg: bg.tray,
    appearanceChipInactiveText: isDark ? "#141518" : text.main,
    modalBackdrop: isDark ? "rgba(0,0,0,0.78)" : "rgba(15,23,42,0.48)",
    instructionScrim: isDark ? "rgba(0,0,0,1)" : "rgba(15,23,42,0.30)",
    listIconTile: inkLemonOn ? (isDark ? SLATE_SAGE.surfaceRaised : SLATE_SAGE_LIGHT.screenMid) : bg.tray,
    listIconGlyph: inkLemonOn ? text.secondary : colors.primary,
    progressTrack: gumTone?.progressTrack ?? bg.border,
    progressFill: gumTone?.progressFill ?? colors.primary,
    accentTodo: gumTone?.accentTodo ?? colors.accent,
    accentKit: gumTone?.accentKit ?? colors.primary,
    navActive: inkLemonOn ? (isDark ? SLATE_SAGE_ACCENT_TEXT : colors.accent) : colors.primary,
    navActiveIcon: inkLemonOn ? (isDark ? SLATE_SAGE_ON_CHIP : SLATE_SAGE_ON_CHIP_LIGHT) : colors.primary,
    navInactive: inkLemonOn
      ? ((gumTone as { iconIdle?: string } | null)?.iconIdle ?? "#8A8A8A")
      : text.secondary,
    medsCrest:
      inkLemonOn && gumTone && "medsCrest" in gumTone
        ? (gumTone as { medsCrest: string }).medsCrest
        : isDark
          ? "#4A4A4A"
          : "#B8B8B8",
    hydrationCrest:
      inkLemonOn && gumTone && "hydrationCrest" in gumTone
        ? (gumTone as { hydrationCrest: string }).hydrationCrest
        : isDark
          ? "#444444"
          : "#C0C0C0",
    tileLabel:
      inkLemonOn && gumTone && "tileLabel" in gumTone
        ? (gumTone as { tileLabel: string }).tileLabel
        : text.secondary,
    denom:
      inkLemonOn && gumTone && "denom" in gumTone
        ? (gumTone as { denom: string }).denom
        : text.muted,
    tabOnAccent:
      inkLemonOn && gumTone && "tabOnAccent" in gumTone
        ? (gumTone as { tabOnAccent: string }).tabOnAccent
        : "#FFFFFF",
    overdue:
      inkLemonOn && gumTone && "overdue" in gumTone
        ? (gumTone as { overdue: string }).overdue
        : isDark
          ? "#E85A55"
          : "#D1433F",
    cardShadow:
      inkLemonOn && isDark
        ? {
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 3,
          }
        : isDark
          ? {
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0,
              shadowRadius: 0,
              elevation: 0,
            }
          : {
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.05,
              shadowRadius: 20,
              elevation: 2,
            },
    accentGlow:
      inkLemonOn && isDark
        ? {
            shadowColor: SLATE_SAGE.accentGlow,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0,
            shadowRadius: 0,
            elevation: 0,
          }
        : {
            shadowColor: "transparent",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0,
            shadowRadius: 0,
            elevation: 0,
          },
    greetingGlow: inkLemonOn && isDark ? SLATE_SAGE.greetingGlow : "transparent",
    mascotGlow: inkLemonOn && isDark ? SLATE_SAGE.mascotGlow : "transparent",
    navShadow: isDark
      ? {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 8,
          elevation: 3,
        }
      : {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.08,
          shadowRadius: 24,
          elevation: 8,
        },
    greetingScene: ACTIVE_THEME === "gumlemon" && USE_INK_LEMON ? inkLemonGreetingScenes(isDark) : isDark ? GREETING_SCENE_PALETTES_DARK : GREETING_SCENE_PALETTES_LIGHT,
    surfaceSubtle: bg.tray,
    iconDisc: inkLemonOn ? (isDark ? SLATE_SAGE.screen : SLATE_SAGE_LIGHT.disc) : bg.tray,
    iconWell: inkLemonOn && isDark ? SLATE_SAGE.iconWell : "transparent",
    surfaceRaised: inkLemonOn && gumTone && "greeting" in gumTone ? gumTone.greeting : bg.card,
    reportBg: bg.tray,
    reportBorder: bg.border,
  };
}

function navigationTheme(colors: FlareColors, _t: StyleguideTheme): NavTheme {
  const base = colors.isDark ? NavDark : NavLight;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.screenSolid,
      card: colors.card,
      text: colors.text,
      border: colors.cardBorder,
      notification: colors.primary,
    },
  };
}

type FlareThemeContextValue = {
  colors: FlareColors;
  tokens: StyleguideTheme;
  nav: NavTheme;
  appearancePreference: AppearancePreference;
  /** False until first persisted appearance read finishes — avoids auth/splash layout flash on cold start. */
  appearanceHydrated: boolean;
  setAppearancePreference: (pref: AppearancePreference) => Promise<void>;
};

const FlareThemeCtx = createContext<FlareThemeContextValue | null>(null);

export function FlareThemeProvider({ children }: { children: React.ReactNode }) {
  const [appearancePreference, setAppearancePreferenceState] = useState<AppearancePreference>(
    Appearance.getColorScheme() === "dark" ? "dark" : "light",
  );
  const [appearanceHydrated, setAppearanceHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(APPEARANCE_STORAGE_KEY);
        if (cancelled) return;
        if (raw === "light" || raw === "dark") {
          setAppearancePreferenceState(raw);
        } else if (raw === "system") {
          setAppearancePreferenceState("dark");
          await AsyncStorage.setItem(APPEARANCE_STORAGE_KEY, "dark");
        }
      } catch {
        // ignore read errors
      } finally {
        if (!cancelled) setAppearanceHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setAppearancePreference = useCallback(async (pref: AppearancePreference) => {
    setAppearancePreferenceState(pref);
    try {
      await AsyncStorage.setItem(APPEARANCE_STORAGE_KEY, pref);
    } catch {
      // ignore write errors
    }
  }, []);

  const isDark = appearancePreference === "dark";
  const tokens = useMemo(() => (isDark ? darkTokens : lightTokens), [isDark]);

  const value = useMemo(() => {
    const colors = mapTokens(tokens, isDark);
    const nav = navigationTheme(colors, tokens);
    return { colors, tokens, nav, appearancePreference, appearanceHydrated, setAppearancePreference };
  }, [appearancePreference, appearanceHydrated, isDark, setAppearancePreference, tokens]);

  return (
    <FlareThemeCtx.Provider value={value}>
      <View style={[styles.themeRoot, { backgroundColor: value.colors.screenSolid }]}>
        {USE_INK_LEMON && ACTIVE_THEME === "gumlemon" ? <AuroraBackground light={!isDark} /> : null}
        {children}
      </View>
    </FlareThemeCtx.Provider>
  );
}

const styles = StyleSheet.create({
  themeRoot: { flex: 1 },
});

/** Safe default when used outside provider — light palette; setter is a no-op. */
export function useFlareTheme(): FlareThemeContextValue {
  const ctx = useContext(FlareThemeCtx);
  if (ctx) return ctx;
  const tokens = lightTokens;
  const colors = mapTokens(tokens, false);
  const noop = async () => {};
  return {
    colors,
    tokens,
    nav: navigationTheme(colors, tokens),
    appearancePreference: "light",
    appearanceHydrated: true,
    setAppearancePreference: noop,
  };
}

export function useFlareColors(): FlareColors {
  return useFlareTheme().colors;
}
