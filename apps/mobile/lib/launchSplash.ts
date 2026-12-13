import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "./slateSage";

/**
 * The only two launch splashes.
 * Light: white FlareCare picture. Dark: sand FlareCare picture.
 */
export const LAUNCH_SPLASH = {
  width: 183,
  height: Math.round((183 * 580) / 732),
  light: {
    source: require("../assets/putty logo/flarecare-launch.png"),
    background: SLATE_SAGE_LIGHT.screen,
  },
  dark: {
    source: require("../assets/putty logo/sand-flarecare-launch.png"),
    background: SLATE_SAGE.screen,
  },
} as const;
