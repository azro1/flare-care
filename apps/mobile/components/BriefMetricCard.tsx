import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LucideIcon } from "../lib/flareLucideIcons";
import { Card } from "./MidnightLagoonCard";
import { SectionLabel } from "./MidnightLagoonSectionLabel";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { FlareLucideIcon, FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { SUMMARY_BRIEF } from "../lib/layoutConstants";
import { useFlareColors } from "../theme";

export type BriefMetricRow = {
  id: string;
  icon: LucideIcon;
  label: string;
  value: string;
  onPress?: () => void;
  accessibilityLabel?: string;
};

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

  return (
    <View>
      {label ? (
        <SectionLabel
          text={label}
          style={{
            fontSize: TYPOGRAPHY.fontSize.xs,
            letterSpacing: TYPOGRAPHY.fontSize.xs * 0.08,
            marginTop: 0,
            marginBottom: note ? SPACING.xs : SUMMARY_BRIEF.labelGap,
            marginLeft: SPACING.xs,
            marginRight: 0,
          }}
        />
      ) : null}
      {note ? (
        <Text style={[styles.note, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{note}</Text>
      ) : null}
      <Card noPadding style={styles.card}>
        {rows.map((row, index) => {
          const body = (
            <>
              <FlareLucideIcon icon={row.icon} size={SUMMARY_BRIEF.iconSize} color={c.primary} />
              <View style={styles.textBlock}>
                <Text style={[styles.label, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{row.label}</Text>
                <Text style={[styles.value, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{row.value}</Text>
              </View>
              {row.onPress ? (
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={SUMMARY_BRIEF.chevronSize} color={c.textSecondary} />
              ) : null}
            </>
          );
          const rowStyle = [
            styles.row,
            index > 0 ? { borderTopWidth: 1, borderTopColor: c.cardBorder } : null,
          ];
          if (!row.onPress) {
            return (
              <View key={row.id} style={rowStyle}>
                {body}
              </View>
            );
          }
          return (
            <Pressable
              key={row.id}
              accessibilityRole="button"
              accessibilityLabel={row.accessibilityLabel ?? row.label}
              onPress={row.onPress}
              style={rowStyle}
            >
              {body}
            </Pressable>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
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
    gap: SPACING.card,
    padding: SPACING.lg,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
  },
  value: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    lineHeight: TYPOGRAPHY.fontSize.sm * 1.35,
    marginTop: SUMMARY_BRIEF.valueGap,
  },
});
