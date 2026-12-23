import { FLARE_CHROME_LUCIDE, FLARE_FEATURE_LUCIDE, FLARE_TAB_LUCIDE, FLARE_WEATHER_LUCIDE, FlareLucideIcon, type LucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { Card } from "../components/MidnightLagoonCard";
import { LogDetailHeroHeader } from "../components/LogDetailHeroHeader";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { DetailNotesBody } from "../components/MidnightLagoonDetailSection";
import { ConfirmModal } from "../components/ConfirmModal";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { formatAddedAtHeader } from "../lib/logDisplay";
import { recordRecentActivityEvent } from "../lib/recentActivityEvents";
import { APPOINTMENT_DETAIL, HEADER_ACTION_BTN_WIDTH, HEADER_CHROME_ICON_SIZE, LOG_ENTRY_CARD, REVIEW_LOG_CARD, TRACK_TILES } from "../lib/layoutConstants";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { TILE_CHIP } from "../lib/slateSage";
import { type as textRoles } from "../theme/typography";
import { formatWellbeingYesNoDisplay } from "../lib/wellbeingWizardShared";
import {
  invalidateWellbeingListCache,
  labelForWellbeingScale,
  SCALE_OPTIONS_ANXIETY,
  SCALE_OPTIONS_BRAIN_FOG,
  SCALE_OPTIONS_ENERGY,
  SCALE_OPTIONS_IBD,
  SCALE_OPTIONS_MOOD,
  SCALE_OPTIONS_PAIN,
  SCALE_OPTIONS_SLEEP,
  type WellbeingRow,
  type WellbeingScale,
} from "../lib/wellbeingShared";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

export type WellbeingLogDetailParams = {
  id: string;
};

function DetailEditHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Edit entry"
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={styles.headerIconBtn}
    >
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.edit} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function DetailDeleteHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Delete entry"
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={styles.headerIconBtn}
    >
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function wellbeingDetailIcon(label: string): LucideIcon {
  switch (label) {
    case "Mood":
      return FLARE_TAB_LUCIDE.care;
    case "Energy":
      return FLARE_TAB_LUCIDE.track;
    case "Sleep quality":
      return FLARE_CHROME_LUCIDE.moon;
    case "Anxiety":
      return FLARE_FEATURE_LUCIDE.wellbeing;
    case "Pain / discomfort":
      return FLARE_FEATURE_LUCIDE.symptoms;
    case "IBD impact":
      return FLARE_CHROME_LUCIDE.stethoscope;
    case "Brain fog":
      return FLARE_WEATHER_LUCIDE.cloudy;
    case "Exercised":
      return FLARE_FEATURE_LUCIDE.goingOut;
    case "Social interaction":
      return FLARE_CHROME_LUCIDE.brandMark;
    case "Time outdoors":
      return FLARE_CHROME_LUCIDE.sun;
    default:
      return FLARE_CHROME_LUCIDE.notes;
  }
}

function WellbeingDetailFact({ label, value, follow }: { label: string; value: string; follow?: boolean }) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const [wraps, setWraps] = useState(false);
  return (
    <View style={[styles.fact, styles.factInCard, follow ? styles.factFollow : null, wraps ? styles.factAlignStart : null]}>
      <View style={[styles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={wellbeingDetailIcon(label)} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={styles.factText}>
        <Text style={[styles.factLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{label}</Text>
        <Text
          style={[textRoles.row, { color: c.text }]}
          onTextLayout={(event) => {
            const next = event.nativeEvent.lines.length > 1;
            setWraps((prev) => (prev === next ? prev : next));
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

function WellbeingDetailGroup({
  title,
  fields,
  first,
}: {
  title: string;
  fields: { label: string; value: string }[];
  first?: boolean;
}) {
  const c = useFlareColors();
  const visible = fields.filter((field) => field.value !== "");
  if (!visible.length) return null;
  return (
    <View>
      <SectionLabel style={first ? styles.groupLabelFirst : styles.groupLabel}>{title}</SectionLabel>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: c.isDark ? LOG_ENTRY_CARD.fillDark : LOG_ENTRY_CARD.fillLight },
          { marginHorizontal: 0 },
          c.isDark ? { paddingHorizontal: SPACING.card } : null,
        ]}
      >
        {visible.map((field, index) => (
          <WellbeingDetailFact key={field.label} label={field.label} value={field.value} follow={index > 0} />
        ))}
      </View>
    </View>
  );
}

function asScale(value: number | null): WellbeingScale | null {
  return value != null && value >= 1 && value <= 5 ? (value as WellbeingScale) : null;
}

export function WellbeingLogDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const id = String((route.params as WellbeingLogDetailParams | undefined)?.id ?? "");
  const wellbeingId = parseInt(id, 10);

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<WellbeingRow | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const deleteInFlight = useRef(false);

  const load = useCallback(async () => {
    if (!id || Number.isNaN(wellbeingId)) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from(TABLES.DAILY_WELLBEING)
      .select("*")
      .eq("user_id", user.id)
      .eq("id", wellbeingId)
      .maybeSingle();
    setRow(error || !data ? null : (data as WellbeingRow));
    setLoading(false);
  }, [id, user.id, wellbeingId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleEdit = useCallback(() => {
    if (!row) return;
    navigation.navigate("WellbeingWizard", { editId: String(row.id) });
  }, [navigation, row]);

  const handleDelete = useCallback(async () => {
    if (!row || deleteInFlight.current) return;
    deleteInFlight.current = true;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from(TABLES.DAILY_WELLBEING)
        .delete()
        .eq("id", row.id)
        .eq("user_id", user.id);
      if (error) throw error;
      await recordRecentActivityEvent(user.id, "wellbeing-deleted");
      invalidateDashboardSnapshot(user.id);
      invalidateWellbeingListCache(user.id);
      navigation.goBack();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not delete this entry.";
      showFlareAlert("Could not delete", message);
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
      deleteInFlight.current = false;
    }
  }, [navigation, row, user.id]);

  useLayoutEffect(() => {
    if (loading || !row) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <DetailEditHeaderButton onPress={handleEdit} disabled={deleting} />
          <DetailDeleteHeaderButton onPress={() => setDeleteOpen(true)} disabled={deleting} />
        </View>
      ),
    });
    return () => {
      navigation.setOptions({ headerRight: undefined });
    };
  }, [deleting, handleEdit, loading, navigation, row]);

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <View style={styles.centered}>
          <ActivityIndicator color={c.primary} />
          <Text style={[styles.mutedText, { color: c.textMuted, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            Loading…
          </Text>
        </View>
      </View>
    );
  }

  if (!row) {
    return (
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 }]}>
          <Text style={[styles.mutedText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            Could not load this entry.
          </Text>
        </ScrollView>
      </View>
    );
  }

  const feelingsFields = [
    { label: "Mood", value: labelForWellbeingScale(SCALE_OPTIONS_MOOD, asScale(row.mood)) },
    { label: "Energy", value: labelForWellbeingScale(SCALE_OPTIONS_ENERGY, asScale(row.energy)) },
    { label: "Sleep quality", value: labelForWellbeingScale(SCALE_OPTIONS_SLEEP, asScale(row.sleep_quality)) },
    { label: "Anxiety", value: labelForWellbeingScale(SCALE_OPTIONS_ANXIETY, asScale(row.anxiety)) },
  ];

  const ibdFields = [
    { label: "Pain / discomfort", value: labelForWellbeingScale(SCALE_OPTIONS_PAIN, asScale(row.pain)) },
    { label: "IBD impact", value: labelForWellbeingScale(SCALE_OPTIONS_IBD, asScale(row.ibd_impact)) },
    { label: "Brain fog", value: labelForWellbeingScale(SCALE_OPTIONS_BRAIN_FOG, asScale(row.brain_fog)) },
  ];

  const activityFields = [
    {
      label: "Exercised",
      value: formatWellbeingYesNoDisplay(row.exercised, row.exercise_minutes),
    },
    { label: "Social interaction", value: formatWellbeingYesNoDisplay(row.social_connection) },
    { label: "Time outdoors", value: formatWellbeingYesNoDisplay(row.time_outdoors) },
  ];

  const detailGroups = [
    { title: "Feelings", fields: feelingsFields },
    { title: "IBD", fields: ibdFields },
    { title: "Activities", fields: activityFields },
  ];
  const notesText = row.notes?.trim() ?? "";
  const addedLine = formatAddedAtHeader(row.created_at);
  return (
    <>
      <View style={[styles.screen, { backgroundColor: c.screen }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 }]}
          showsVerticalScrollIndicator={false}
        >
          <LogDetailHeroHeader title="Wellbeing" />

          <Card noPadding style={styles.detailsCard}>
            {detailGroups.map((group, index) => (
              <WellbeingDetailGroup key={group.title} title={group.title} fields={group.fields} first={index === 0} />
            ))}
            {notesText ? (
              <View>
                <SectionLabel style={styles.groupLabel}>Notes</SectionLabel>
                <View
                  style={[
                    styles.sectionCard,
                    { backgroundColor: c.isDark ? LOG_ENTRY_CARD.fillDark : LOG_ENTRY_CARD.fillLight },
                    { marginHorizontal: 0 },
          c.isDark ? { paddingHorizontal: SPACING.card } : null,
                  ]}
                >
                  <DetailNotesBody notes={notesText} />
                </View>
              </View>
            ) : null}
          </Card>

          {addedLine ? (
            <Text style={[styles.added, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{addedLine}</Text>
          ) : null}
        </ScrollView>
      </View>

      <ConfirmModal
        visible={deleteOpen}
        title="Delete wellbeing entry?"
        message="This action cannot be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.screen,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  mutedText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  titleCard: {
    paddingTop: SPACING.xl,
    paddingBottom: APPOINTMENT_DETAIL.heroPadding,
    paddingHorizontal: APPOINTMENT_DETAIL.heroPadding,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    minWidth: 0,
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
  },
  detailsCard: {
    paddingTop: SPACING.md,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
    paddingBottom: SPACING.md,
    marginBottom: 0,
  },
  groupLabelFirst: {
    marginTop: 0,
    marginBottom: LOG_ENTRY_CARD.headingToCard,
    marginHorizontal: SPACING.card,
  },
  groupLabel: {
    marginTop: SPACING.lg,
    marginBottom: LOG_ENTRY_CARD.headingToCard,
    marginHorizontal: SPACING.card,
  },
  sectionCard: {
    marginHorizontal: LOG_ENTRY_CARD.cardMarginH,
    borderRadius: LOG_ENTRY_CARD.radius,
    paddingVertical: LOG_ENTRY_CARD.padV,
    paddingHorizontal: LOG_ENTRY_CARD.padH,
  },
  fact: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: 11,
    paddingHorizontal: SPACING.card,
  },
  factInCard: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    gap: REVIEW_LOG_CARD.iconToText,
  },
  factFollow: {
    marginTop: REVIEW_LOG_CARD.iconGap,
  },
  factAlignStart: {
    alignItems: "flex-start",
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  factText: {
    flex: 1,
    gap: APPOINTMENT_DETAIL.labelValueGap,
  },
  factLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
  notes: {
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  added: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: "center",
    marginTop: SPACING.md,
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 2 },
  headerIconBtn: { width: HEADER_ACTION_BTN_WIDTH, height: 44, alignItems: "center", justifyContent: "center" },
});
