import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ViewStyle, TextStyle, type StyleProp } from "react-native";
import { SLATE_SAGE, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SlateCardGradient } from "./SlateCardGradient";
import { SPACING, RADIUS, TYPOGRAPHY, DIMENSIONS, OPACITY, smallTextTracking } from "../designTokens";
import { FlareLucideIcon, FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { NAV_ROW_CHEVRON_SIZE, TRACK_TILES } from "../lib/layoutConstants";
import type { LucideIcon } from "../lib/flareLucideIcons";

type TrayProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Tray({ children, style }: TrayProps) {
  const colors = useFlareColors();

  return (
    <View
      style={[
        styles.tray,
        { backgroundColor: colors.tray },
        style,
      ]}
    >
      {children}
    </View>
  );
}

type TrayRowProps = {
  /** Dark mode: show slate card gradient even when plain. */
  slate?: boolean;
  /** Corner radius of the slate wash. Defaults to the tray radius. */
  slateRadius?: number;
  icon?: LucideIcon;
  label: string;
  sublabel?: React.ReactNode;
  /** Sits in front of the sublabel. Used for the reminder bell. */
  sublabelLeading?: React.ReactNode;
  /** Sits after the sublabel and before `sublabelAfter`. Past appointments put the bell here. */
  sublabelMiddle?: React.ReactNode;
  /** Second subtitle, after `sublabelMiddle`. Same type as the subtitle. */
  sublabelAfter?: string;
  /** Sits after the title on the same row. Used for the reminder bell. */
  labelTrailing?: React.ReactNode;
  value?: string;
  valueColor?: string;
  showChevron?: boolean;
  /** Replaces the chevron with its own control. My Meds puts the dose tick here. */
  trailing?: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Long-press selection. A tick replaces the chevron so more rows can be added. */
  selectionMode?: boolean;
  selected?: boolean;
  disabled?: boolean;
  /** No filled tray background, so the row sits flat on its card. */
  plain?: boolean;
  /** No coloured square behind the icon. Lists use this. Pass false for a square, as on Security. */
  bareIcon?: boolean;
  /** 36dp TILE_CHIP circle, as on Track. Other lists stay bare. */
  iconDisc?: boolean;
  /** Disc fill. Defaults to the oat chip. Care passes cool slate. */
  iconDiscFill?: string;
  /** Glyph on the disc. Defaults to the oat chip icon. */
  iconDiscIcon?: string;
  /** Title colour. Defaults to the screen text colour. */
  labelColor?: string;
  /** Glyph colour. Defaults to listIconGlyph (lemon). Custom iconColor also tints the tile wash. */
  iconColor?: string;
  /** Drop the icon slot so the label sits next to the glyph. */
  hugIcon?: boolean;
  /** Peach rail on the left of a still-to-do row. */
  railColor?: string;
  /** Title face. Still-to-do uses DM Sans. */
  labelFontFamily?: string;
  labelFontWeight?: "400" | "500" | "600";
  /** Trailing value face. Still-to-do time uses the text font. */
  valueFontFamily?: string;
  valueFontSize?: number;
  /** Support line under the title. Defaults to the shared 12. */
  sublabelFontSize?: number;
  /** Keep a one-line title in a two-line block, title at the top. Medication Today uses this. */
  reserveTwoLineLabel?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function TrayRow({
  icon,
  label,
  sublabel,
  sublabelLeading,
  sublabelMiddle,
  sublabelAfter,
  labelTrailing,
  value,
  valueColor,
  showChevron,
  trailing,
  onPress,
  onLongPress,
  selectionMode = false,
  selected = false,
  disabled,
  plain,
  slate,
  slateRadius,
  bareIcon = true,
  iconDisc = false,
  iconDiscFill,
  iconDiscIcon,
  labelColor,
  iconColor,
  hugIcon,
  railColor,
  labelFontFamily,
  labelFontWeight,
  valueFontFamily,
  valueFontSize,
  sublabelFontSize,
  reserveTwoLineLabel = false,
  style,
}: TrayRowProps) {
  const colors = useFlareColors();
  const disc = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const [sublabelWraps, setSublabelWraps] = useState(false);
  const alignDiscStart = Boolean(iconDisc && sublabelWraps);

  const content = (
    <View
      style={[
        styles.trayRow,
        { backgroundColor: plain ? "transparent" : colors.isDark ? SLATE_SAGE.trayRow : colors.tray },
        style,
      ]}
    >
      {slate ? (
        <SlateCardGradient radius={slateRadius ?? RADIUS.tray} idKey={String(label)} />
      ) : null}
      {railColor ? (
        <View style={[styles.taskRail, { backgroundColor: railColor }]} />
      ) : null}
      <View style={[styles.trayRowLeft, hugIcon && styles.trayRowLeftHug, alignDiscStart ? styles.trayRowAlignStart : null]}>
        {icon &&
          (iconDisc ? (
            <View
              style={[
                styles.iconDisc,
                { backgroundColor: iconDiscFill ?? disc.circle },
              ]}
            >
              <FlareLucideIcon
                icon={icon}
                size={TRACK_TILES.iconSize}
                color={iconDiscIcon ?? disc.icon}
              />
            </View>
          ) : (
            <View
              style={[
                styles.iconTile,
                hugIcon && styles.iconHug,
                bareIcon
                  ? null
                  : {
                      backgroundColor: iconColor
                        ? iconColor + Math.round(OPACITY.iconTile * 255).toString(16).padStart(2, "0")
                        : colors.listIconTile,
                    },
              ]}
            >
              <FlareLucideIcon icon={icon} size={18} color={iconColor ?? colors.listIconGlyph} />
            </View>
          ))}
        <View style={[styles.trayRowLabels, reserveTwoLineLabel ? styles.trayRowLabelsTwoLine : null]}>
          <View style={styles.trayRowTitleRow}>
            <Text
              style={[
                styles.trayRowLabel,
                {
                  color: labelColor ?? colors.text,
                  fontFamily: labelFontFamily ?? TYPOGRAPHY.fontFamily.medium,
                  fontWeight: labelFontWeight ?? (labelFontFamily ? TYPOGRAPHY.fontWeight.regular : TYPOGRAPHY.fontWeight.medium),
                },
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
            {labelTrailing}
          </View>
          {sublabel || sublabelLeading || sublabelMiddle || sublabelAfter ? (
            <View style={styles.trayRowSublabelRow}>
              {sublabelLeading}
              {sublabel ? (
                <Text
                  numberOfLines={sublabelMiddle ? 1 : undefined}
                  onTextLayout={
                    iconDisc
                      ? (event) => {
                          const next = event.nativeEvent.lines.length > 1;
                          setSublabelWraps((prev) => (prev === next ? prev : next));
                        }
                      : undefined
                  }
                  style={[
                    styles.trayRowSublabel,
                    { color: colors.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                    sublabelFontSize != null ? { fontSize: sublabelFontSize } : null,
                    sublabelMiddle ? { flexShrink: 0 } : null,
                  ]}
                >
                  {sublabel}
                </Text>
              ) : null}
              {sublabelMiddle}
              {sublabelAfter ? (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.trayRowSublabel,
                    { color: colors.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                    sublabelFontSize != null ? { fontSize: sublabelFontSize } : null,
                  ]}
                >
                  {sublabelAfter}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
      {value || showChevron || selectionMode || trailing ? (
        <View style={styles.trayRowTrailing}>
          {value ? (
            <Text
              numberOfLines={1}
              style={[
                styles.trayRowValue,
                {
                  color: valueColor || colors.textSecondary,
                  fontFamily: valueFontFamily ?? TYPOGRAPHY.fontFamily.regular,
                  fontVariant: ["tabular-nums"],
                  letterSpacing: smallTextTracking(colors.isDark, valueFontSize ?? TYPOGRAPHY.type.time.fontSize),
                  ...(valueFontSize != null ? { fontSize: valueFontSize } : null),
                },
              ]}
            >
              {value}
            </Text>
          ) : null}
          {selectionMode ? (
            <FlareLucideIcon
              icon={selected ? FLARE_CHROME_LUCIDE.checkCircle : FLARE_CHROME_LUCIDE.circle}
              size={22}
              color={selected ? colors.primary : colors.textMuted}
            />
          ) : trailing ? (
            trailing
          ) : showChevron ? (
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={colors.text} />
          ) : null}
        </View>
      ) : null}
    </View>
  );

  if (onPress && !disabled) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={onLongPress ? 400 : undefined}
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        accessibilityRole="button"
        accessibilityState={selectionMode ? { selected } : undefined}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  tray: {
    borderRadius: RADIUS.tray,
    padding: SPACING.md,
    marginTop: SPACING.sm,
  },
  taskRail: {
    position: "absolute",
    left: 12,
    top: 16,
    width: 4,
    height: 24,
    borderRadius: 2,
  },
  trayRow: {
    borderRadius: RADIUS.tray,
    paddingVertical: SPACING.card,
    paddingHorizontal: SPACING.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // Split the row gap above and below so the card has equal space top and bottom.
    marginVertical: SPACING.sm / 2,
  },
  trayRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
    gap: SPACING.md,
  },
  trayRowAlignStart: {
    alignItems: "flex-start",
  },
  trayRowLeftHug: {
    gap: SPACING.sm,
  },
  iconHug: {
    width: 18,
    height: 18,
  },
  iconDisc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  iconTile: {
    width: DIMENSIONS.iconTile,
    height: DIMENSIONS.iconTile,
    borderRadius: RADIUS.iconTile,
    alignItems: "center",
    justifyContent: "center",
  },
  trayRowLabels: {
    flex: 1,
    minWidth: 0,
  },
  trayRowLabelsTwoLine: {
    minHeight: 22 + 2 + TYPOGRAPHY.fontSize.xs,
    justifyContent: "flex-start",
  },
  trayRowTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  trayRowLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    flexShrink: 1,
  },
  trayRowSublabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    marginTop: 2,
  },
  trayRowSublabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    flexShrink: 1,
  },
  trayRowTrailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginLeft: SPACING.md,
    flexShrink: 1,
  },
  trayRowValue: {
    fontSize: TYPOGRAPHY.fontSize.md,
    flexShrink: 1,
  },
});
