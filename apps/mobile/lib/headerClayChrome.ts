import { todayMaterial3 } from "./todayMaterial3";

/**
 * Clay title bar experiment. Off: the bar matches the page, and header icons
 * use the page text colours. Spacing does not live here, so it stays either way.
 */
export const USE_CLAY_HEADER = false;

type HeaderChromeColors = {
  isDark: boolean;
  primary: string;
  screen: string;
  text: string;
  textSecondary: string;
  textMuted: string;
};

/** What the icon used before the clay bar. */
export type HeaderIconKind = "default" | "secondary" | "muted";

export function headerBarBackground(colors: HeaderChromeColors): string {
  return USE_CLAY_HEADER ? colors.primary : colors.screen;
}

/**
 * Colour for an icon sitting in the shared title bar.
 * On the clay bar this is the theme contrast for that bar (light on the dark
 * clay, dark on the pale clay). Pass onClay false for a page-coloured bar,
 * such as Support and What is IBD.
 */
export function headerChromeIconColor(
  colors: HeaderChromeColors,
  kind: HeaderIconKind = "default",
  onClay = true,
): string {
  if (!(USE_CLAY_HEADER && onClay)) {
    if (kind === "secondary") return colors.textSecondary;
    if (kind === "muted") return colors.textMuted;
    return colors.text;
  }
  return todayMaterial3(colors.isDark).onPrimary;
}
