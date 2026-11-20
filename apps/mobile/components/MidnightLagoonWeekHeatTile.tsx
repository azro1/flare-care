import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { SLATE_SAGE, SLATE_SAGE_LIGHT, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { TYPOGRAPHY, DIMENSIONS, RADIUS, smallTextTracking } from "../designTokens";
import { FLARE_FEATURE_LUCIDE, FLARE_LUCIDE_STROKE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { TRACK_TILES } from "../lib/layoutConstants";

/** Kept so Today can still import it. The water has no crest line. */
export const MEDS_CREST_STROKE = 3;

const STAT_TILE_RADIUS = RADIUS.tile;
const TILE_PAD = 16;
const TILE_LABEL_LINE = 20;
const TILE_LABEL_SIZE = 15;
const CAPTION_LINE = 18;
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
  onPress,
}: FillStatTileProps) {
  const colors = useFlareColors();
  const chip = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const kind = label === "Water" ? "hydration" : "meds";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? `${label}, ${value} of ${total}, ${caption}` : undefined}
      style={{ flex: 1, height: DIMENSIONS.statTileHeight }}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : colors.card,
            borderRadius: STAT_TILE_RADIUS,
            borderWidth: colors.isDark ? 0 : 1,
            borderColor: SLATE_SAGE_LIGHT.border,
          },
        ]}
      >
        <Text
          style={[
            styles.label,
            {
              color: colors.textSecondary,
              fontFamily: TYPOGRAPHY.fontFamily.medium,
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
              fontFamily: colors.isDark ? TYPOGRAPHY.fontFamily.medium : TYPOGRAPHY.fontFamily.regular,
              letterSpacing: smallTextTracking(colors.isDark, 13),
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
  container: {
    flex: 1,
    paddingTop: TILE_PAD,
    paddingHorizontal: TILE_PAD,
    overflow: "hidden",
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
    fontSize: 13,
    lineHeight: CAPTION_LINE,
    includeFontPadding: false,
  },
});
