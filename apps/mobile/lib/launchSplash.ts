import { SLATE_SAGE, SLATE_SAGE_LIGHT } from "./slateSage";

/**
 * The only two launch splashes.
 * Light and dark olive pictures.
 */
export const LAUNCH_SPLASH = {
  width: 183,
  height: Math.round((183 * 580) / 732),
  light: {
    source: require("../assets/putty logo/new olive pallette & assets/putty icons/launch-logo-light.png"),
    background: SLATE_SAGE_LIGHT.screen,
  },
  dark: {
    source: require("../assets/putty logo/new olive pallette & assets/putty icons/launch-logo-dark.png"),
    background: SLATE_SAGE.screen,
  },
} as const;
