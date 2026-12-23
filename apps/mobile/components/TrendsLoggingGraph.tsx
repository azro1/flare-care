/**
 * Logging-over-time chart for Trends — entry counts, not a health score.
 * Spacing / type from `layoutConstants` — no one-off hardcodes in this file.
 */
import { FLARE_CHROME_LUCIDE, FLARE_LUCIDE_STROKE, FlareLucideIcon } from "../lib/flareLucideIcons";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { RADIUS, SPACING } from "../designTokens";
import { formatUkDateShort } from "../lib/formatUkDate";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { type } from "../theme/typography";
import {
  CARD_INNER_PADDING,
  CARD_SECTION_INNER_GAP,
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  FLARE_LINE_HEIGHT,
  NAV_ROW_CHEVRON_SIZE,
  STACKED_LINE_GAP,
  TRENDS_AXIS_LABEL,
  TRENDS_BAR_DENSE_DAY_COUNT,
  TRENDS_BAR_EMPTY_HEIGHT,
  TRENDS_BAR_EMPTY_OPACITY,
  TRENDS_BAR_FILL_OPACITY,
  TRENDS_BAR_GAP_COMFORT,
  TRENDS_BAR_GAP_DENSE,
  TRENDS_BAR_GAP_TIGHT,
  TRENDS_BAR_MIN_HEIGHT,
  TRENDS_BAR_MIN_WIDTH,
  TRENDS_BAR_RADIUS_MAX,
  TRENDS_BAR_TIGHT_DAY_COUNT,
  HISTORY_AXIS_GAP,
  HISTORY_CHART_HEIGHT,
  HISTORY_CHART_PLOT_GAP,
  HISTORY_CHART_TITLE_GAP,
  HISTORY_COLUMN_GAP,
  HISTORY_COLUMN_RADIUS,
  HISTORY_FILTER_CHEVRON,
  HISTORY_FILTER_GAP,
  HISTORY_FILTER_PAD_LEFT,
  HISTORY_FILTER_PAD_RIGHT,
  HISTORY_FILTER_ROW_HEIGHT,
  HISTORY_FILTER_VALUE_GAP,
  HISTORY_FILTERS_GAP,
  HISTORY_HERO_CAPTION_GAP,
  TRENDS_BLOCK_GAP,
  TRENDS_CHART_BLOCK_GAP,
  TRENDS_CHART_HEIGHT,
  TRENDS_CHART_PAD_BOTTOM,
  TRENDS_CHART_PAD_TOP,
  TRENDS_CHART_TRAY_PAD_BOTTOM,
  TRENDS_CHART_TRAY_PAD_H,
  TRENDS_CHART_TRAY_PAD_TOP,
  TRENDS_CONTROL_ROW_PAD_H,
  TRENDS_CONTROL_ROW_PAD_Y,
  TRENDS_CONTROL_VALUE_GAP,
  TRENDS_EMPTY_COPY_PAD_H,
  TRENDS_HERO_MIN_HEIGHT,
  TRENDS_HERO_VALUE,
  TRENDS_INSET_TRAY_RADIUS,
  LOG_ENTRY_CARD,
} from "../lib/layoutConstants";
import {
  DEFAULT_TRENDS_FILTER,
  DEFAULT_TRENDS_PERIOD,
  TRENDS_FILTER_LABELS,
  TRENDS_PERIOD_LABELS,
  fetchTrendsDayPoints,
  getTrendsDayPointsCache,
  setTrendsDayPointsCache,
  totalTrendsEntries,
  trendsChartYMax,
  trendsFilterFromLabel,
  trendsFilterLabel,
  trendsPeriodFromLabel,
  trendsPeriodLabel,
  TRENDS_LOG_TYPES,
  type TrendsDayCounts,
  type TrendsDayPoint,
  type TrendsFilterId,
  type TrendsLogType,
  type TrendsPeriod,
} from "../lib/trendsLoggingShared";
import { useFlareColors } from "../theme";
import { Brown_separator } from "../lib/brown_separator";
import { OptionPickerModal } from "./OptionPickerModal";

function localTodayYmd(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function historyChartSummary(points: TrendsDayPoint[], periodLabel: string): string {
  const today = localTodayYmd();
  const bits = points
    .filter((p) => p.count > 0)
    .map((p) => (p.date === today ? `${p.count} today` : `${p.count} on ${formatUkDateShort(p.date)}`));
  const detail = bits.length ? `: ${bits.join(", ")}` : "";
  return `Entries per day, ${periodLabel.toLowerCase()}${detail}`;
}

function historyBars(points: TrendsDayPoint[], chartW: number, yMax: number) {
  const n = points.length;
  const pad = HISTORY_COLUMN_GAP;
  const inner = Math.max(0, chartW - pad * 2);
  const gap =
    n <= 1 ? 0 : Math.max(0, Math.min(HISTORY_COLUMN_GAP, (inner - n) / (n - 1)));
  const colW = n > 0 ? (inner - gap * (n - 1)) / n : 0;
  return points.map((p, i) => {
    const valueH = p.count <= 0 ? 0 : (p.count / yMax) * HISTORY_CHART_HEIGHT;
    const empty = valueH <= 0;
    const height = empty ? TRENDS_BAR_EMPTY_HEIGHT : valueH;
    return {
      key: p.date,
      date: p.date,
      x: pad + i * (colW + gap),
      y: HISTORY_CHART_HEIGHT - height,
      width: colW,
      height,
      rx: Math.min(empty ? TRENDS_BAR_EMPTY_HEIGHT / 2 : HISTORY_COLUMN_RADIUS, colW / 2),
      empty,
    };
  });
}

export type ActivityLogSummary = {
  counts: TrendsDayCounts;
  types: TrendsLogType[];
};

function emptyLogCounts(): TrendsDayCounts {
  return {
    symptoms: 0,
    wellbeing: 0,
    trackMeds: 0,
    hydration: 0,
    intake: 0,
    weight: 0,
    output: 0,
    bowel: 0,
  };
}

function trendsBarGap(dayCount: number): number {
  if (dayCount > TRENDS_BAR_DENSE_DAY_COUNT) return TRENDS_BAR_GAP_DENSE;
  if (dayCount > TRENDS_BAR_TIGHT_DAY_COUNT) return TRENDS_BAR_GAP_TIGHT;
  return TRENDS_BAR_GAP_COMFORT;
}

export function ActivityLogLegend({ summary }: { summary: ActivityLogSummary }) {
  const c = useFlareColors();
  const m3 = todayMaterial3(c.isDark);
  return (
    <View style={[styles.legend, { backgroundColor: m3.surfaceContainerHighest }]}>
      <View style={styles.legendItems}>
        {summary.types.map((id) => {
          const count = summary.counts[id] ?? 0;
          return (
            <View key={id} style={styles.legendItem}>
              <Text style={[styles.legendCount, styles.tabular, { color: m3.onSurface }]}>{count}</Text>
              <Text style={[type.caption, { color: m3.onSurfaceVariant }]}>{trendsFilterLabel(id)}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.todayKey}>
        <View style={[styles.todaySwatch, { backgroundColor: m3.primary }]} />
        <Text style={[type.caption, { color: m3.onSurface }]}>Today</Text>
      </View>
    </View>
  );
}

export function TrendsLoggingGraph({
  userId,
  active = true,
  insetColor,
  variant = "trends",
  onSummary,
}: {
  userId: string;
  active?: boolean;
  /** Dark History activity card. Fills the black trays with the list card behind the rows above. */
  insetColor?: string;
  /** History restyle. Trends keeps the default look. */
  variant?: "trends" | "history";
  /** Period totals for the log list under the Activity chart. */
  onSummary?: (summary: ActivityLogSummary) => void;
}) {
  const c = useFlareColors();
  const history = variant === "history";
  const [period, setPeriod] = useState<TrendsPeriod>(DEFAULT_TRENDS_PERIOD);
  const [filter, setFilter] = useState<TrendsFilterId>(DEFAULT_TRENDS_FILTER);
  const [periodPickerOpen, setPeriodPickerOpen] = useState(false);
  const [filterPickerOpen, setFilterPickerOpen] = useState(false);
  const [points, setPoints] = useState<TrendsDayPoint[]>(
    () => getTrendsDayPointsCache(userId, DEFAULT_TRENDS_PERIOD, DEFAULT_TRENDS_FILTER) ?? [],
  );
  // No cache yet → spinner; cached (including empty period) paints immediately.
  const [loading, setLoading] = useState(
    () => getTrendsDayPointsCache(userId, DEFAULT_TRENDS_PERIOD, DEFAULT_TRENDS_FILTER) === undefined,
  );
  const [error, setError] = useState("");
  const [chartW, setChartW] = useState(0);

  const periodLabel = trendsPeriodLabel(period);
  const filterLabel = trendsFilterLabel(filter);
  const yMax = useMemo(() => trendsChartYMax(points), [points]);
  const historyYMax = useMemo(() => {
    const peak = points.reduce((m, p) => Math.max(m, p.count), 0);
    return Math.max(4, Math.ceil(peak / 2) * 2);
  }, [points]);
  const total = useMemo(() => totalTrendsEntries(points), [points]);
  const empty = !loading && !error && total === 0;
  const startLabel = points[0] ? formatUkDateShort(points[0].date) : "";
  const endLabel = points.length ? formatUkDateShort(points[points.length - 1].date) : "";

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const cached = getTrendsDayPointsCache(userId, period, filter);
    if (cached !== undefined) {
      setPoints(cached);
      setLoading(false);
    } else {
      // Cold combo — clear so hero + chart show spinners, not a stale period/filter.
      setPoints([]);
      setLoading(true);
    }
    setError("");
    void (async () => {
      try {
        const next = await fetchTrendsDayPoints(userId, period, filter);
        if (cancelled) return;
        setTrendsDayPointsCache(userId, period, filter, next);
        setPoints(next);
      } catch (err) {
        console.error("TRENDS_GRAPH_LOAD_ERROR", err);
        if (!cancelled) {
          setPoints([]);
          setError("Couldn’t load trends.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, filter, period, userId]);

  useEffect(() => {
    if (!onSummary) return;
    const counts = emptyLogCounts();
    for (const point of points) {
      if (!point.byType) continue;
      for (const id of TRENDS_LOG_TYPES) counts[id] += point.byType[id] ?? 0;
    }
    onSummary({ counts, types: filter === "all" ? TRENDS_LOG_TYPES : [filter] });
  }, [filter, onSummary, points]);

  const bars = useMemo(() => {
    if (chartW <= 0 || points.length === 0) return [];
    const n = points.length;
    const gap = trendsBarGap(n);
    const slot = chartW / n;
    const barW = Math.max(TRENDS_BAR_MIN_WIDTH, slot - gap);
    const innerH = TRENDS_CHART_HEIGHT - TRENDS_CHART_PAD_TOP - TRENDS_CHART_PAD_BOTTOM;
    return points.map((p, i) => {
      const h = p.count <= 0 ? 0 : Math.max(TRENDS_BAR_MIN_HEIGHT, (p.count / yMax) * innerH);
      return {
        key: p.date,
        x: i * slot + (slot - barW) / 2,
        y: TRENDS_CHART_PAD_TOP + (innerH - h),
        width: barW,
        height: h,
      };
    });
  }, [chartW, points, yMax]);

  const onChartLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== chartW) setChartW(w);
  };

  const caption =
    empty
      ? "No entries in this period"
      : total === 1
        ? `entry · ${periodLabel.toLowerCase()}`
        : `entries · ${periodLabel.toLowerCase()}`;
  const m3 = todayMaterial3(c.isDark);

  return (
    <>
      <View style={history ? [styles.historyRoot, { backgroundColor: m3.surfaceContainerHighest }] : styles.root}>
        <View style={history ? styles.historyHero : styles.hero}>
          {loading && points.length === 0 ? (
            <ActivityIndicator color={history ? m3.primary : c.primary} style={styles.heroSpinner} />
          ) : error ? (
            <Text style={[styles.heroError, { color: history ? m3.onSurfaceVariant : c.textSecondary }]}>{error}</Text>
          ) : history ? (
            <>
              <Text style={[type.statNumber, styles.tabular, { color: m3.onSurface }]}>{total}</Text>
              <Text style={[type.caption, styles.historyCaption, { color: m3.onSurfaceVariant }]}>{caption}</Text>
            </>
          ) : (
            <>
              <Text style={[styles.heroValue, { color: c.text }]}>{total}</Text>
              <Text style={[styles.heroLabel, { color: c.textSecondary }]}>{caption}</Text>
            </>
          )}
        </View>

        {history ? (
          <View style={styles.historyFilters}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Show, ${filterLabel}. Double tap to change.`}
              onPress={() => setFilterPickerOpen(true)}
              style={({ pressed }) => [
                styles.historyFilterRow,
                { borderColor: c.inputBorder },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[type.meta, { color: m3.onSurface }]}>Show</Text>
              <View style={styles.historyFilterValue}>
                <Text style={[type.meta, { color: m3.onSurfaceVariant }]} numberOfLines={1}>
                  {filterLabel}
                </Text>
                <FlareLucideIcon
                  icon={FLARE_CHROME_LUCIDE.down}
                  size={HISTORY_FILTER_CHEVRON}
                  color={m3.onSurfaceVariant}
                  strokeWidth={FLARE_LUCIDE_STROKE}
                />
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Period, ${periodLabel}. Double tap to change.`}
              onPress={() => setPeriodPickerOpen(true)}
              style={({ pressed }) => [
                styles.historyFilterRow,
                { borderColor: c.inputBorder },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[type.meta, { color: m3.onSurface }]}>Period</Text>
              <View style={styles.historyFilterValue}>
                <Text style={[type.meta, { color: m3.onSurfaceVariant }]} numberOfLines={1}>
                  {periodLabel}
                </Text>
                <FlareLucideIcon
                  icon={FLARE_CHROME_LUCIDE.down}
                  size={HISTORY_FILTER_CHEVRON}
                  color={m3.onSurfaceVariant}
                  strokeWidth={FLARE_LUCIDE_STROKE}
                />
              </View>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.controlsTray, { backgroundColor: insetColor ?? c.surfaceSubtle }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Show, ${filterLabel}`}
              onPress={() => setFilterPickerOpen(true)}
              style={({ pressed }) => [styles.controlRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={[styles.controlKey, { color: c.textMuted }]}>Show</Text>
              <View style={styles.controlValueWrap}>
                <Text style={[styles.controlValue, { color: c.text }]} numberOfLines={1}>
                  {filterLabel}
                </Text>
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.down} size={NAV_ROW_CHEVRON_SIZE} color={c.textMuted} />
              </View>
            </Pressable>
            <Brown_separator />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Time period, ${periodLabel}`}
              onPress={() => setPeriodPickerOpen(true)}
              style={({ pressed }) => [styles.controlRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={[styles.controlKey, { color: c.textMuted }]}>Period</Text>
              <View style={styles.controlValueWrap}>
                <Text style={[styles.controlValue, { color: c.text }]} numberOfLines={1}>
                  {periodLabel}
                </Text>
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.down} size={NAV_ROW_CHEVRON_SIZE} color={c.textMuted} />
              </View>
            </Pressable>
          </View>
        )}

        <View style={history ? styles.historyChartBlock : styles.chartBlock}>
          <Text style={history ? [type.row, { color: m3.onSurface }] : [styles.chartTitle, { color: c.textMuted }]}>
            Entries per day
          </Text>
          {history ? (
            loading && points.length === 0 ? (
              <View
                style={[
                  styles.historyPlot,
                  c.isDark ? { backgroundColor: LOG_ENTRY_CARD.fillDark, borderRadius: LOG_ENTRY_CARD.radius } : null,
                ]}
              >
                <ActivityIndicator color={m3.primary} />
              </View>
            ) : points.length === 0 ? (
              <View
                style={[
                  styles.historyPlot,
                  c.isDark ? { backgroundColor: LOG_ENTRY_CARD.fillDark, borderRadius: LOG_ENTRY_CARD.radius } : null,
                ]}
              >
                {error ? null : (
                  <Text style={[styles.emptyChartCopy, { color: m3.onSurfaceVariant }]}>
                    Log something and your days will show up here.
                  </Text>
                )}
              </View>
            ) : (
              <View accessibilityLabel={historyChartSummary(points, periodLabel)}>
                <View
                  style={[
                    styles.historyColumns,
                    c.isDark ? { backgroundColor: LOG_ENTRY_CARD.fillDark, borderRadius: LOG_ENTRY_CARD.radius } : null,
                  ]}
                  onLayout={onChartLayout}
                >
                  <View
                    pointerEvents="none"
                    style={[styles.historyBaseline, { backgroundColor: m3.outlineVariant }]}
                  />
                  {chartW > 0 ? (
                    <Svg width={chartW} height={HISTORY_CHART_HEIGHT}>
                      {historyBars(points, chartW, historyYMax).map((bar) => (
                        <Rect
                          key={bar.key}
                          x={bar.x}
                          y={bar.y}
                          width={bar.width}
                          height={bar.height}
                          rx={bar.rx}
                          fill={c.isDark || !bar.empty ? m3.primary : m3.outline}
                        />
                      ))}
                    </Svg>
                  ) : null}
                </View>
                <View style={styles.historyAxis}>
                  <Text style={[type.caption, styles.historyAxisLabel, { color: m3.onSurfaceVariant }]}>{startLabel}</Text>
                  <Text style={[type.caption, styles.historyAxisLabel, { color: m3.onSurfaceVariant }]}>{endLabel}</Text>
                </View>
              </View>
            )
          ) : (
            <>
              <View style={[styles.chartTray, { backgroundColor: insetColor ?? c.surfaceSubtle }]}>
                {loading && points.length === 0 ? (
                  <View style={styles.chartPlaceholder}>
                    <ActivityIndicator color={c.primary} />
                  </View>
                ) : empty ? (
                  <View style={styles.chartPlaceholder}>
                    <Text style={[styles.emptyChartCopy, { color: c.textMuted }]}>
                      Log something and your days will show up here.
                    </Text>
                  </View>
                ) : (
                  <View style={styles.chartPlot} onLayout={onChartLayout}>
                    {chartW > 0 ? (
                      <Svg width={chartW} height={TRENDS_CHART_HEIGHT}>
                        {bars.map((b) =>
                          b.height > 0 ? (
                            <Rect
                              key={b.key}
                              x={b.x}
                              y={b.y}
                              width={b.width}
                              height={b.height}
                              rx={Math.min(TRENDS_BAR_RADIUS_MAX, b.width / 2)}
                              fill={c.primary}
                              opacity={TRENDS_BAR_FILL_OPACITY}
                            />
                          ) : (
                            <Rect
                              key={b.key}
                              x={b.x}
                              y={TRENDS_CHART_HEIGHT - TRENDS_CHART_PAD_BOTTOM - TRENDS_BAR_EMPTY_HEIGHT}
                              width={b.width}
                              height={TRENDS_BAR_EMPTY_HEIGHT}
                              rx={TRENDS_BAR_EMPTY_HEIGHT / 2}
                              fill={c.cardBorder}
                              opacity={TRENDS_BAR_EMPTY_OPACITY}
                            />
                          ),
                        )}
                      </Svg>
                    ) : (
                      <View style={styles.chartPlaceholder} />
                    )}
                  </View>
                )}
              </View>
              <View style={styles.xLabels}>
                <Text style={[styles.axisLabel, { color: c.textMuted }]}>{!empty ? startLabel : ""}</Text>
                <Text style={[styles.axisLabel, { color: c.textMuted }]}>{!empty ? endLabel : ""}</Text>
              </View>
            </>
          )}
        </View>
      </View>

      <OptionPickerModal
        visible={filterPickerOpen}
        options={TRENDS_FILTER_LABELS}
        onSelect={(label) => {
          const next = trendsFilterFromLabel(label);
          if (next) setFilter(next);
          setFilterPickerOpen(false);
        }}
        onCancel={() => setFilterPickerOpen(false)}
      />
      <OptionPickerModal
        visible={periodPickerOpen}
        options={TRENDS_PERIOD_LABELS}
        onSelect={(label) => {
          const next = trendsPeriodFromLabel(label);
          if (next) setPeriod(next);
          setPeriodPickerOpen(false);
        }}
        onCancel={() => setPeriodPickerOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: "stretch",
    gap: TRENDS_BLOCK_GAP,
  },
  historyRoot: {
    alignSelf: "stretch",
  },
  tabular: {
    fontVariant: ["tabular-nums"],
  },
  historyHero: {
    alignItems: "center",
    marginBottom: HISTORY_FILTERS_GAP,
  },
  historyCaption: {
    marginTop: HISTORY_HERO_CAPTION_GAP,
    textAlign: "center",
  },
  historyFilters: {
    gap: HISTORY_FILTER_GAP,
    marginBottom: HISTORY_CHART_TITLE_GAP,
  },
  historyFilterRow: {
    height: HISTORY_FILTER_ROW_HEIGHT,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    backgroundColor: "transparent",
    paddingLeft: HISTORY_FILTER_PAD_LEFT,
    paddingRight: HISTORY_FILTER_PAD_RIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  historyFilterValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: HISTORY_FILTER_VALUE_GAP,
    flexShrink: 1,
    minWidth: 0,
  },
  historyChartBlock: {
    gap: HISTORY_CHART_PLOT_GAP,
  },
  historyPlot: {
    height: HISTORY_CHART_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  historyColumns: {
    height: HISTORY_CHART_HEIGHT,
  },
  historyBaseline: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
  },
  historyAxis: {
    marginTop: HISTORY_AXIS_GAP,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyAxisLabel: {
    fontVariant: ["tabular-nums"],
  },
  legend: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.lg,
  },
  legendItems: {
    flex: 1,
    gap: SPACING.lg,
  },
  todayKey: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  todaySwatch: {
    width: SPACING.md,
    height: SPACING.md,
  },
  legendItem: {
    gap: STACKED_LINE_GAP,
  },
  legendCount: {
    fontFamily: FLARE_FONT_FAMILY.bold,
    fontSize: FLARE_FONT_SIZE.pageTitle,
    lineHeight: FLARE_LINE_HEIGHT.pageTitle,
  },
  hero: {
    alignItems: "center",
    paddingTop: STACKED_LINE_GAP,
    paddingBottom: STACKED_LINE_GAP / 2,
    minHeight: TRENDS_HERO_MIN_HEIGHT,
    justifyContent: "center",
  },
  heroSpinner: {
    marginVertical: CARD_SECTION_INNER_GAP,
  },
  heroValue: {
    fontFamily: FLARE_FONT_FAMILY.bold,
    ...TRENDS_HERO_VALUE,
  },
  heroLabel: {
    marginTop: STACKED_LINE_GAP,
    fontFamily: FLARE_FONT_FAMILY.medium,
    fontSize: FLARE_FONT_SIZE.caption,
    lineHeight: FLARE_LINE_HEIGHT.caption,
    textAlign: "center",
  },
  heroError: {
    fontFamily: FLARE_FONT_FAMILY.medium,
    fontSize: FLARE_FONT_SIZE.body,
    lineHeight: FLARE_LINE_HEIGHT.body,
    textAlign: "center",
  },
  controlsTray: {
    borderRadius: TRENDS_INSET_TRAY_RADIUS,
    overflow: "hidden",
  },
  controlRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: CARD_SECTION_INNER_GAP,
    paddingVertical: TRENDS_CONTROL_ROW_PAD_Y,
    paddingHorizontal: TRENDS_CONTROL_ROW_PAD_H,
  },
  controlKey: {
    fontFamily: FLARE_FONT_FAMILY.regular,
    fontSize: FLARE_FONT_SIZE.caption,
    lineHeight: FLARE_LINE_HEIGHT.caption,
  },
  controlValueWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: TRENDS_CONTROL_VALUE_GAP,
    flexShrink: 1,
    minWidth: 0,
  },
  controlValue: {
    flexShrink: 1,
    fontFamily: FLARE_FONT_FAMILY.medium,
    fontSize: FLARE_FONT_SIZE.body,
    lineHeight: FLARE_LINE_HEIGHT.body,
    textAlign: "right",
  },
  chartBlock: {
    gap: TRENDS_CHART_BLOCK_GAP,
  },
  chartTitle: {
    fontFamily: FLARE_FONT_FAMILY.medium,
    fontSize: FLARE_FONT_SIZE.caption,
    lineHeight: FLARE_LINE_HEIGHT.caption,
    paddingHorizontal: STACKED_LINE_GAP / 2,
  },
  chartTray: {
    borderRadius: TRENDS_INSET_TRAY_RADIUS,
    paddingHorizontal: TRENDS_CHART_TRAY_PAD_H,
    paddingTop: TRENDS_CHART_TRAY_PAD_TOP,
    paddingBottom: TRENDS_CHART_TRAY_PAD_BOTTOM,
    overflow: "hidden",
  },
  chartPlot: {
    alignSelf: "stretch",
    height: TRENDS_CHART_HEIGHT,
  },
  chartPlaceholder: {
    height: TRENDS_CHART_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: TRENDS_EMPTY_COPY_PAD_H,
  },
  emptyChartCopy: {
    fontFamily: FLARE_FONT_FAMILY.regular,
    fontSize: FLARE_FONT_SIZE.body,
    lineHeight: FLARE_LINE_HEIGHT.body,
    textAlign: "center",
  },
  xLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: STACKED_LINE_GAP,
  },
  axisLabel: {
    ...TRENDS_AXIS_LABEL,
    fontFamily: FLARE_FONT_FAMILY.regular,
  },
});
