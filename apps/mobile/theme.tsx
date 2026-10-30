import { darkTheme as darkTokens, lightTheme as lightTokens } from "@expo/styleguide-base";
import type { Theme as NavTheme } from "@react-navigation/native";
import { DarkTheme as NavDark, DefaultTheme as NavLight } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const APPEARANCE_STORAGE_KEY = "flarecare.appearance.preference";

/**
 * Raspberry & Ice. Change a value here and every screen that uses it updates.
 * Primary is raspberry (tabs, buttons, links). Meds share it. Hydration is ice blue.
 */
const MIDNIGHT_LAGOON_ACCENT = {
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

/** Care appointment card. All four stay, even if only one is on screen. */
export const CARE_CARD_PALETTES = {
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

/** Hero. Today check-in, Care, and the other top cards. 135° plus a raspberry glow. */
const MOSS_CARD = {
  dark: {
    start: "#22262A",
    end: "#16191B",
    border: "#33393D",
    text: "#FFFFFF",
    face: "#2E3438",
    faceBorder: "#3C4449",
    glow: "#FF8A3D",
    glowOpacity: 0.22,
  },
  light: {
    start: "#FFFFFF",
    end: "#FFFFFF",
    border: "#E0E7E8",
    text: "#0F1517",
    face: "#F3F6F6",
    faceBorder: "#DCE3E4",
    glow: "#FF8A3D",
    glowOpacity: 0.12,
  },
} as const;

/** Brand primary for custom UI components (action sheets, etc.). */
export const MOBILE_BRAND_PRIMARY = MIDNIGHT_LAGOON_ACCENT.light.primary;

/** Danger red — Delete account link text + that modal’s Delete button only. */
export const MOBILE_DESTRUCTIVE_FILL = "#dc2626" as const;

/** Midnight Lagoon backgrounds. */
const MIDNIGHT_LAGOON_BG = {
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

/** In-app theme: fixed light or dark (no OS follow mode). */
export type AppearancePreference = "light" | "dark";

type StyleguideTheme = typeof lightTokens;

/**
 * Midnight Lagoon color system for Flarecare mobile.
 * All components must use these tokens via `useFlareColors()`.
 */
export type GreetingScenePeriodPalette = {
  base: string;
  washStart: string;
  washMid: string;
  washEnd: string;
  washAccentPrimary: string;
  washAccentSecondary: string;
  washAccentTertiary: string;
  blobA: string;
  blobB: string;
  blobC: string;
  blobD: string;
  orbHighlight: string;
  orbMid: string;
  orbCore: string;
  orbDeep: string;
  orbGlow: string;
  orbRing: string;
  orbFlare: string;
  particle: string;
  particleSoft: string;
  star: string;
  sheen: string;
  vignette: string;
  edgeStroke: string;
  crescentShadow: string;
};

const GREETING_SCENE_PALETTES: {
  morning: GreetingScenePeriodPalette;
  afternoon: GreetingScenePeriodPalette;
  evening: GreetingScenePeriodPalette;
  night: GreetingScenePeriodPalette;
} = {
  morning: {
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
  },
  afternoon: {
    base: "#15181C",
    washStart: "#1A1E24",
    washMid: "#15181C",
    washEnd: "#12151A",
    washAccentPrimary: "#FF8A3D",
    washAccentSecondary: "#E8691C",
    washAccentTertiary: "#A970FF",
    blobA: "#FFA846",
    blobB: "#FF6E28",
    blobC: "#A970FF",
    blobD: "#FFC878",
    orbHighlight: "#FFE0A8",
    orbMid: "#FFB45A",
    orbCore: "#FF8A3D",
    orbDeep: "#E8691C",
    orbGlow: "#FFB450",
    orbRing: "#FFB45A",
    orbFlare: "#FFC878",
    particle: "#FFC88C",
    particleSoft: "#FFB464",
    star: "#F0E8FF",
    sheen: "#FFFFFF",
    vignette: "#000000",
    edgeStroke: "rgba(255,255,255,0.05)",
    crescentShadow: "#0E111C",
  },
  evening: {
    base: "#15181C",
    washStart: "#1A1520",
    washMid: "#16131A",
    washEnd: "#121018",
    washAccentPrimary: "#FF643C",
    washAccentSecondary: "#DC468C",
    washAccentTertiary: "#8C50C8",
    blobA: "#FF7832",
    blobB: "#FF5A28",
    blobC: "#A05ADC",
    blobD: "#DC64B4",
    orbHighlight: "#FFD0A0",
    orbMid: "#FF9A50",
    orbCore: "#FF6A40",
    orbDeep: "#A030A0",
    orbGlow: "#FF8C46",
    orbRing: "#FF9664",
    orbFlare: "#FF8C78",
    particle: "#FFB48C",
    particleSoft: "#C864B4",
    star: "#F0E8FF",
    sheen: "#FFFFFF",
    vignette: "#000000",
    edgeStroke: "rgba(255,255,255,0.045)",
    crescentShadow: "#0E111C",
  },
  night: {
    base: "#0E1116",
    washStart: "#12161E",
    washMid: "#0E1116",
    washEnd: "#0A0D12",
    washAccentPrimary: "#A970FF",
    washAccentSecondary: "#3C50B4",
    washAccentTertiary: "#5078DC",
    blobA: "#BE8CFF",
    blobB: "#506EDC",
    blobC: "#FF8A3D",
    blobD: "#8CB4FF",
    orbHighlight: "#F0E8FF",
    orbMid: "#D4C4FF",
    orbCore: "#A970FF",
    orbDeep: "#6B4BC4",
    orbGlow: "#C8B4FF",
    orbRing: "#B4A0FF",
    orbFlare: "#C8B4FF",
    particle: "#B4AAFF",
    particleSoft: "#968CFF",
    star: "#E8ECFF",
    sheen: "#FFFFFF",
    vignette: "#000000",
    edgeStroke: "rgba(255,255,255,0.045)",
    crescentShadow: "#0E111C",
  },
};

export type FlareColors = {
  isDark: boolean;
  screen: string;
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
  heroStart: string;
  heroEnd: string;
  /** Care appointment card. Darker brown than the Today green. */
  careStart: string;
  careEnd: string;
  /** Appointment detail icon tile. */
  appointmentIconTile: string;
  /** Your Summary / Health Overview icon tile. */
  summaryIconTile: string;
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
  /** Greeting scene card bottom-left scrim stops (over illustration). */
  greetingSceneScrimStrong: string;
  greetingSceneScrimMid: string;
  greetingSceneScrimClear: string;
  /** Greeting scene text shadow (white copy on illustration). */
  greetingSceneTextShadow: string;
  /** Animated greeting scene palettes by period. */
  greetingScene: typeof GREETING_SCENE_PALETTES;
  surfaceSubtle: string;
  surfaceRaised: string;
  reportBg: string;
  reportBorder: string;
};

function mapTokens(_t: StyleguideTheme, isDark: boolean): FlareColors {
  const bg = isDark ? MIDNIGHT_LAGOON_BG.dark : MIDNIGHT_LAGOON_BG.light;
  const colors = isDark ? MIDNIGHT_LAGOON_ACCENT.dark : MIDNIGHT_LAGOON_ACCENT.light;
  const textColors = {
    dark: { main: "#FFFFFF", secondary: "#97A2A5", muted: "#97A2A5" },
    light: { main: "#0F1517", secondary: "#5D6A6D", muted: "#5D6A6D" },
  };
  const text = isDark ? textColors.dark : textColors.light;

  return {
    isDark,
    screen: bg.screen,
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
    heroStart: colors.heroStart,
    heroEnd: colors.heroEnd,
    careStart: CARE_CARD_PALETTES[CARE_CARD_ACTIVE][isDark ? "dark" : "light"].start,
    careEnd: CARE_CARD_PALETTES[CARE_CARD_ACTIVE][isDark ? "dark" : "light"].end,
    appointmentIconTile: isDark ? "rgba(255,77,141,0.16)" : "rgba(224,52,111,0.12)",
    summaryIconTile: isDark ? "rgba(255,77,141,0.16)" : "rgba(224,52,111,0.12)",
    sheetFieldBg: isDark ? "#2E3438" : "#FFFFFF",
    sheetPlaceholder: isDark ? "#97A2A5" : "#9AA49E",
    sheetBackdrop: isDark ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.25)",
    ibdMedChipBg: isDark ? "#252B2E" : "#F3F6F6",
    ibdMedChipText: text.main,
    mossCardStart: MOSS_CARD[isDark ? "dark" : "light"].start,
    mossCardEnd: MOSS_CARD[isDark ? "dark" : "light"].end,
    mossCardBorder: MOSS_CARD[isDark ? "dark" : "light"].border,
    mossCardText: MOSS_CARD[isDark ? "dark" : "light"].text,
    mossCardFace: MOSS_CARD[isDark ? "dark" : "light"].face,
    mossCardFaceBorder: MOSS_CARD[isDark ? "dark" : "light"].faceBorder,
    mossCardGlow: MOSS_CARD[isDark ? "dark" : "light"].glow,
    mossCardGlowOpacity: MOSS_CARD[isDark ? "dark" : "light"].glowOpacity,
    cta: colors.primary,
    onCta: colors.onCta,
    link: colors.link,
    accent: colors.accent,
    text: text.main,
    textSecondary: text.secondary,
    textMuted: text.muted,
    danger: isDark ? "#F87171" : "#C81E1E",
    destructiveFill: MOBILE_DESTRUCTIVE_FILL,
    inputBg: bg.tray,
    inputBorder: bg.border,
    secondaryBtnBg: bg.tray,
    secondaryBtnBorder: bg.border,
    secondaryBtnText: text.main,
    white: "#ffffff",
    raised: isDark
      ? {
          onBg: { bg: "#1D2224", border: "#2C3538" },
          onCard: { bg: "#252B2E", border: "#353E42" },
          onHero: { bg: "#2E3438", bgEnd: "#262B2F", border: "#3C4449" },
          mood: { bg: "#2A3034", border: "#3C4449" },
          shadow: {
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.35,
            shadowRadius: 6,
            elevation: 3,
          },
        }
      : {
          onBg: { bg: "#FFFFFF", border: "#DCE3E4" },
          onCard: { bg: "#F3F6F6", border: "#DCE3E4" },
          onHero: { bg: "#F3F6F6", border: "#DCE3E4" },
          mood: { bg: "#F3F6F6", border: "#DCE3E4" },
          shadow: {
            shadowColor: "#0F1517",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 2,
            elevation: 1,
          },
        },
    appearanceChipInactiveBg: isDark ? "#252B2E" : "#F3F6F6",
    appearanceChipInactiveText: isDark ? "#121212" : text.main,
    modalBackdrop: isDark ? "rgba(0,0,0,0.78)" : "rgba(15,23,42,0.48)",
    instructionScrim: isDark ? "rgba(0,0,0,1)" : "rgba(15,23,42,0.30)",
    greetingSceneScrimStrong: "rgba(6,8,10,0.78)",
    greetingSceneScrimMid: "rgba(6,8,10,0.42)",
    greetingSceneScrimClear: "rgba(6,8,10,0)",
    greetingSceneTextShadow: "rgba(0,0,0,0.55)",
    greetingScene: GREETING_SCENE_PALETTES,
    surfaceSubtle: bg.tray,
    surfaceRaised: bg.card,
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
      background: colors.screen,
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
  const [appearancePreference, setAppearancePreferenceState] = useState<AppearancePreference>("light");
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

  return <FlareThemeCtx.Provider value={value}>{children}</FlareThemeCtx.Provider>;
}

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
