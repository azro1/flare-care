import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { TILE_CHIP } from "../lib/slateSage";
import { cardSurfaceStyle } from "./MidnightLagoonCard";
import { useFlareColors } from "../theme";
import { TYPOGRAPHY, DIMENSIONS, SPACING, smallTextTracking } from "../designTokens";
import { type as textRoles } from "../theme/typography";
import { FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { TRACK_TILES } from "../lib/layoutConstants";

/** Kept so Today can still import it. The water has no crest line. */
export const MEDS_CREST_STROKE = 3;

const TILE_PAD = SPACING.lg;
const TILE_LABEL_LINE = textRoles.row.lineHeight;
const TILE_LABEL_SIZE = textRoles.row.fontSize;
const CAPTION_LINE = textRoles.meta.lineHeight;
const VALUE_TOP = 52;
const TOTAL_OFFSET = 26;
const TOTAL_LINE = 22;
type FillStatTileProps = {
  label: string;
  value: string;
  total: string;
  caption: string;
  /** Kept for callers. This tile does not draw a bar. */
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
  fillTop,
  fillBottom,
  onPress,
}: FillStatTileProps) {
  const colors = useFlareColors();
  const chip = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const kind = label === "Water" ? "hydration" : "meds";
  const washId = `statTileWash-${kind}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? `${label}, ${value} of ${total}, ${caption}` : undefined}
      style={{ flex: 1, height: DIMENSIONS.statTileHeight }}
    >
      <View style={[cardSurfaceStyle(colors, { padding: null }), styles.shell]}>
        {colors.isDark && fillTop && fillBottom ? (
          <Svg
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id={washId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={fillTop} />
                <Stop offset="1" stopColor={fillBottom} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${washId})`} />
          </Svg>
        ) : null}
        <View style={styles.container}>
        <Text
          style={[
            styles.label,
            {
              color: colors.text,
              fontFamily: TYPOGRAPHY.fontFamily.medium,
              fontWeight: TYPOGRAPHY.fontWeight.medium,
            },
          ]}
        >
          {label}
        </Text>
        <View
          style={[styles.chip, { backgroundColor: chip.circle }]}
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          <FlareLucideIcon
            icon={kind === "hydration" ? FLARE_FEATURE_LUCIDE.hydration : FLARE_FEATURE_LUCIDE.meds}
            size={TRACK_TILES.iconSize}
            color={chip.icon}
            strokeWidth={FLARE_LUCIDE_STROKE}
          />
        </View>
        <View style={styles.valueRow}>
          <Text
            style={[
              styles.value,
              {
                color: colors.text,
                fontFamily: TYPOGRAPHY.fontFamily.display,
                fontVariant: ["tabular-nums"],
              },
            ]}
          >
            {value}
          </Text>
          <Text
            style={[
              styles.total,
              {
                color: colors.textSecondary,
                fontFamily: TYPOGRAPHY.fontFamily.semibold,
                fontVariant: ["tabular-nums"],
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
              letterSpacing: smallTextTracking(colors.isDark, textRoles.meta.fontSize),
            },
          ]}
        >
          {caption}
        </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    overflow: "hidden",
  },
  container: {
    flex: 1,
    paddingTop: TILE_PAD,
    paddingHorizontal: TILE_PAD,
  },
  label: {
    position: "absolute",
    left: TILE_PAD,
    top: TILE_PAD + (TRACK_TILES.disc - TILE_LABEL_LINE) / 2,
    fontSize: TILE_LABEL_SIZE,
    lineHeight: TILE_LABEL_LINE,
    includeFontPadding: false,
  },
  chip: {
    position: "absolute",
    top: TILE_PAD,
    right: TILE_PAD,
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  valueRow: {
    position: "absolute",
    left: TILE_PAD,
    top: VALUE_TOP,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  value: {
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  total: {
    fontSize: 18,
    lineHeight: TOTAL_LINE,
    marginLeft: 1,
    marginTop: TOTAL_OFFSET,
    includeFontPadding: false,
  },
  caption: {
    position: "absolute",
    left: TILE_PAD,
    bottom: TILE_PAD,
    fontSize: textRoles.meta.fontSize,
    lineHeight: CAPTION_LINE,
    includeFontPadding: false,
  },
});
