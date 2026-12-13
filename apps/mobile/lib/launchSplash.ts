import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "./slateSage";

/**
 * The only two launch splashes.
 * Light and dark Rosewood Clay pictures.
 */
export const LAUNCH_SPLASH = {
  width: 183,
  height: Math.round((183 * 580) / 732),
  light: {
    source: require("../assets/putty logo/new pallettes & assest/rosewood clay/rosewood-clay-flarecare-launch-light.png"),
    background: SLATE_SAGE_LIGHT.screen,
  },
  dark: {
    source: require("../assets/putty logo/new pallettes & assest/rosewood clay/rosewood-clay-flarecare-launch-dark.png"),
    background: SLATE_SAGE.screen,
  },
} as const;
