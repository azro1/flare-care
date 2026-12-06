/**
 * Log list in the Midnight Lagoon style: one card of tray rows, a "load more" link,
 * and an empty state. Used by the Symptom, Medication and Wellbeing history screens
 * so they match the rest of the redesign instead of the old log-list styling.
 */
import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { LucideIcon } from "../lib/flareLucideIcons";
import { Card } from "./MidnightLagoonCard";
import { TrayRow } from "./MidnightLagoonTray";
import { FlareLucideIcon } from "../lib/flareLucideIcons";
import { formatLogWhenLine } from "../lib/logDisplay";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { TRACK_TILES, UNDER_CARD_LINK } from "../lib/layoutConstants";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { useFlareColors } from "../theme";
import { type } from "../theme/typography";

export type MidnightLagoonLogListItem = {
  id: string;
  label: string;
  /** ISO timestamp, shown as the row's right-hand value when `value` is not set. */
  whenIso?: string | null;
  /** Right-hand value. Symptom rows pass the time here and the date as `label`. */
  value?: string;
};

type Props = {
  items: MidnightLagoonLogListItem[];
  visibleCount: number;
  hasMore: boolean;
  loading: boolean;
  loadingMore: boolean;
  icon: LucideIcon;
  /** 36dp primary circle behind the row icon. Symptom logs use this as the row identifier. */
  iconDisc?: boolean;
  /** Symptom logs: same card padding and row height as My Meds. */
  matchMedsCard?: boolean;
  emptyText: string;
  onPressItem: (id: string) => void;
  onLoadMore: () => void;
  onLongPressItem?: (id: string) => void;
  selectionMode?: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
};

export function MidnightLagoonLogList({
  items,
  visibleCount,
  hasMore,
  loading,
  loadingMore,
  icon,
  iconDisc = false,
  matchMedsCard = false,
  emptyText,
  onPressItem,
  onLoadMore,
  onLongPressItem,
  selectionMode = false,
  selectedIds,
  onToggleSelect,
}: Props) {
  const colors = useFlareColors();
  const m3 = todayMaterial3(colors.isDark);
  const insets = useSafeAreaInsets();
  const visible = items.slice(0, visibleCount);
  const showLoading = loading && items.length === 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 16) + 24 }]}
      >
        {showLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : visible.length === 0 ? (
          <Card>
            <View style={styles.emptyWrap}>
              <FlareLucideIcon icon={icon} size={40} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {emptyText}
              </Text>
            </View>
          </Card>
        ) : (
          <>
            <Card noPadding style={matchMedsCard ? styles.medsCard : styles.listCard}>
              {visible.map((item) => (
                <TrayRow
                  key={item.id}
                  icon={icon}
                  iconDisc={iconDisc}
                  iconDiscFill={iconDisc ? m3.primary : undefined}
                  iconDiscIcon={iconDisc ? m3.onPrimary : undefined}
                  label={item.label}
                  value={item.value ?? formatLogWhenLine(item.whenIso)}
                  showChevron
                  style={matchMedsCard ? styles.medsRow : undefined}
                  selectionMode={selectionMode}
                  selected={!!selectedIds?.has(item.id)}
                  onPress={() => {
                    if (selectionMode && onToggleSelect) onToggleSelect(item.id);
                    else onPressItem(item.id);
                  }}
                  onLongPress={
                    !selectionMode && onLongPressItem ? () => onLongPressItem(item.id) : undefined
                  }
                />
              ))}
            </Card>
            {hasMore ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="load more logs"
                onPress={onLoadMore}
                disabled={loadingMore}
                style={({ pressed }) => [
                  styles.loadMore,
                  matchMedsCard ? styles.loadMoreSymptom : styles.loadMoreToWords,
                  pressed && !loadingMore && { opacity: 0.7 },
                ]}
              >
                {loadingMore ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Text
                    style={[
                      styles.loadMoreText,
                      {
                        color: colors.isDark ? UNDER_CARD_LINK.colorDark : UNDER_CARD_LINK.colorLight,
                        fontFamily: TYPOGRAPHY.fontFamily.medium,
                        lineHeight: type.button.lineHeight,
                      },
                    ]}
                  >
                    load more logs
                  </Text>
                )}
              </Pressable>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  loadingWrap: {
    paddingVertical: SPACING.xl,
    alignItems: "center",
  },
  listCard: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginBottom: 0,
  },
  medsCard: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    gap: 0,
    marginBottom: 0,
  },
  medsRow: {
    paddingLeft: TRACK_TILES.discInset,
    paddingVertical: 0,
    height: TRACK_TILES.height,
    marginVertical: 0,
    backgroundColor: "transparent",
  },
  emptyWrap: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
    gap: SPACING.md,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
  },
  loadMore: {
    marginTop: UNDER_CARD_LINK.gapFromCard,
    paddingBottom: SPACING.md,
    alignItems: "center",
  },
  /** Symptom logs only. Same 44px centred hit box as Your activity, so the words sit the same distance under the card. */
  loadMoreSymptom: {
    minHeight: TRACK_TILES.historyMinHeight,
    justifyContent: "center",
    paddingBottom: 0,
  },
  /** Medication Logs and Wellbeing Logs. Same 24px gap and centred words as Symptom Logs. */
  loadMoreToWords: {
    minHeight: TRACK_TILES.historyMinHeight,
    justifyContent: "center",
    paddingBottom: 0,
  },
  loadMoreText: {
    fontSize: UNDER_CARD_LINK.fontSize,
  },
});
