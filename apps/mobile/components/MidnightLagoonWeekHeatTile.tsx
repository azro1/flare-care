import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { SLATE_SAGE } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY, DIMENSIONS, RADIUS } from "../designTokens";
import { PLAIN_GREETING_CARD } from "../lib/layoutConstants";

/** Kept so Today can still import it. The water has no crest line. */
export const MEDS_CREST_STROKE = 3;

const STAT_TILE_RADIUS = RADIUS.tile;
/** Frame the animated tiles were drawn at. Height matches the old wave band. */
const TILE_WAVE_HEIGHT = 64.23;
const TILE_FRAME_W = 694;
const TILE_FRAME_H = 257;
const TILE_ART_WIDTH = TILE_WAVE_HEIGHT * (TILE_FRAME_W / TILE_FRAME_H);
/** Opaque drawing, across every frame. Used to centre the icon in the tile. */
const MEDS_ART = { minX: 486, minY: 27, maxX: 678, maxY: 233 };
const HYDRATION_ART = { minX: 540, minY: 8, maxX: 640, maxY: 219 };

function artFrame(
  art: { minX: number; minY: number; maxX: number; maxY: number },
  scaleX = 1,
  scaleY = 1,
) {
  const width = TILE_ART_WIDTH * scaleX;
  const height = TILE_WAVE_HEIGHT * scaleY;
  return {
    width,
    height,
    marginLeft: -(((art.minX + art.maxX) / 2) / TILE_FRAME_W) * width + SPACING.sm * 2,
    marginTop: -(((art.minY + art.maxY) / 2) / TILE_FRAME_H) * height,
  };
}

/** Closed pill bottle, the height it sits at. The water bottle is taller than that. */
const PILL_REST_H = 167;
const WATER_BOTTLE_H = 209;
/** Water bottle stays at the larger size. The pill bottle is a step smaller. */
const WATER_ICON_SCALE = 1.25;
const PILL_ICON_SCALE = 1;
const HYDRATION_HEIGHT_SCALE = (PILL_REST_H / WATER_BOTTLE_H) * WATER_ICON_SCALE;
/** Width is the bottle's original frame width, at the water bottle's size. */
const HYDRATION_WIDTH_SCALE = WATER_ICON_SCALE;

/** DM Sans em box. Baseline sits this far below the top of the line. */
const DM_SANS_ASCENT = 992 / 1000;
const TILE_EDGE = 13;
const TILE_LABEL_SIZE = 12.5;
const TILE_LABEL_BASELINE = 14.5;
/** Spec baseline put the label ~2dp from the top. Shift it down so the top inset matches the other edges. */
const TILE_LABEL_SHIFT = TILE_EDGE - (TILE_LABEL_BASELINE - TILE_LABEL_SIZE * DM_SANS_ASCENT);
const TILE_LABEL_TOP = TILE_EDGE;

const MEDS_WAVE = require("../assets/animations/meds-default-offset.webp");
const HYDRATION_WAVE = require("../assets/animations/hyd-bottle-offset.webp");

type FillStatTileProps = {
  label: string;
  value: string;
  total: string;
  caption: string;
  /** Kept for callers. The picture is the animation, not a level. */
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
  onPress,
}: FillStatTileProps) {
  const colors = useFlareColors();
  const wave = label === "Meds" ? MEDS_WAVE : label === "Hydration" ? HYDRATION_WAVE : null;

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
        style={[
          styles.container,
          {
            backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : colors.card,
            borderRadius: STAT_TILE_RADIUS,
          },
        ]}
      >
        {wave ? (
          <View pointerEvents="none" style={styles.wave}>
            <Image
              source={wave}
              style={[
                styles.waveImage,
                label === "Hydration"
                  ? artFrame(HYDRATION_ART, HYDRATION_WIDTH_SCALE, HYDRATION_HEIGHT_SCALE)
                  : artFrame(MEDS_ART, PILL_ICON_SCALE, PILL_ICON_SCALE),
              ]}
              contentFit={label === "Hydration" ? "fill" : "cover"}
              autoplay
            />
          </View>
        ) : null}
        <Text
          style={[
            styles.label,
            {
              color: colors.textSecondary,
              fontFamily: "DMSans_500Medium",
            },
          ]}
        >
          {label}
        </Text>
        <View style={styles.valueRow}>
          <Text
            style={[
              styles.value,
              {
                color: colors.text,
                fontFamily: TYPOGRAPHY.fontFamily.display,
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
                fontFamily: TYPOGRAPHY.fontFamily.regular,
              },
            ]}
          >
            /{total}
          </Text>
        </View>
        <Text
          style={[
            styles.caption,
            {
              color: colors.textSecondary,
              fontFamily: TYPOGRAPHY.fontFamily.regular,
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
    paddingTop: 15,
    paddingHorizontal: PLAIN_GREETING_CARD.paddingHorizontal,
    overflow: "hidden",
  },
  wave: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  waveImage: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: TILE_ART_WIDTH,
    height: TILE_WAVE_HEIGHT,
  },
  label: {
    position: "absolute",
    left: PLAIN_GREETING_CARD.paddingHorizontal,
    top: TILE_LABEL_TOP,
    fontSize: TILE_LABEL_SIZE,
    lineHeight: TILE_LABEL_SIZE * ((992 + 310) / 1000),
    includeFontPadding: false,
  },
  valueRow: {
    position: "absolute",
    left: PLAIN_GREETING_CARD.paddingHorizontal,
    top: 14 + TILE_LABEL_SHIFT + SPACING.sm,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  value: {
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1,
    includeFontPadding: false,
  },
  total: {
    fontSize: 17.5,
    lineHeight: 20,
    marginLeft: 1,
    marginTop: 34,
    includeFontPadding: false,
  },
  caption: {
    position: "absolute",
    left: PLAIN_GREETING_CARD.paddingHorizontal,
    bottom: 13,
    fontSize: 11.5,
    includeFontPadding: false,
  },
});
