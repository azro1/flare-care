import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LucideIcon } from "../lib/flareLucideIcons";
import { Card } from "./MidnightLagoonCard";
import { SectionLabel } from "./MidnightLagoonSectionLabel";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { FlareLucideIcon, FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { APPOINTMENT_DETAIL, NAV_ROW_CHEVRON_SIZE, SUMMARY_BRIEF, TRACK_TILES } from "../lib/layoutConstants";
import { TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { type as textRoles } from "../theme/typography";
import { Brown_separator } from "../lib/brown_separator";

export type BriefMetricRow = {
  id: string;
  icon: LucideIcon;
  label: string;
  value: string;
  onPress?: () => void;
  accessibilityLabel?: string;
};

function BriefMetricFact({ row, chip }: { row: BriefMetricRow; chip: { circle: string; icon: string } }) {
  const c = useFlareColors();
  const [wraps, setWraps] = useState(false);
  const body = (
    <>
      <View style={[styles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={row.icon} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={styles.textBlock}>
        <Text style={[styles.label, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{row.label}</Text>
        <Text
          style={[textRoles.row, { color: c.text }]}
          onTextLayout={(event) => {
            const next = event.nativeEvent.lines.length > 1;
            setWraps((prev) => (prev === next ? prev : next));
          }}
        >
          {row.value}
        </Text>
      </View>
      {row.onPress ? (
        <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={c.text} />
      ) : null}
    </>
  );
  const rowStyle = [styles.row, wraps ? styles.rowAlignStart : null];
  if (!row.onPress) {
    return <View style={rowStyle}>{body}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={row.accessibilityLabel ?? row.label}
      onPress={row.onPress}
      style={rowStyle}
    >
      {body}
    </Pressable>
  );
}

export function BriefMetricCard({
  label,
  note,
  rows,
}: {
  label?: string;
  note?: string | null;
  rows: BriefMetricRow[];
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;

  const noteStyle = [styles.note, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }];

  return (
    <View>
      {label && note ? (
        <View style={styles.headingRow}>
          <SectionLabel text={label} style={styles.headingLabel} />
          <Text style={[noteStyle, styles.headingNote]}>{note}</Text>
        </View>
      ) : label ? (
        <SectionLabel
          text={label}
          style={{
            marginTop: 0,
            marginBottom: SUMMARY_BRIEF.labelGap,
            marginLeft: SPACING.xs,
            marginRight: 0,
          }}
        />
      ) : note ? (
        <Text style={noteStyle}>{note}</Text>
      ) : null}
      <Card noPadding style={styles.card}>
        {rows.map((row, index) => (
          <View key={row.id}>
            {index > 0 ? <Brown_separator /> : null}
            <BriefMetricFact row={row} chip={chip} />
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginLeft: SPACING.xs,
    marginBottom: SUMMARY_BRIEF.labelGap,
  },
  headingLabel: {
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    flexShrink: 0,
  },
  headingNote: {
    flex: 1,
    minWidth: 0,
    marginLeft: 0,
    marginBottom: 0,
  },
  note: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginLeft: SPACING.xs,
    marginBottom: SUMMARY_BRIEF.labelGap,
  },
  card: {
    borderRadius: SUMMARY_BRIEF.cardRadius,
    marginBottom: 0,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: 11,
    paddingHorizontal: SPACING.card,
  },
  rowAlignStart: {
    alignItems: "flex-start",
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    gap: APPOINTMENT_DETAIL.labelValueGap,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
});
