import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { FormSheet } from "./FormSheet";
import { HydrationStepper } from "./HydrationStepper";
import { HYDRATION_TARGET_MAX, HYDRATION_TARGET_MIN } from "../lib/hydrationShared";
import { FLARE_FONT_FAMILY, FLARE_FONT_SIZE, FLARE_LINE_HEIGHT } from "../lib/layoutConstants";
import { useFlareColors } from "../theme";

/** Pick a daily cup target. Logging stays one tap per drink. */
export function HydrationTargetSheet({
  visible,
  value,
  saving,
  onClose,
  onSave,
}: {
  visible: boolean;
  value: number;
  saving: boolean;
  onClose: () => void;
  onSave: (cups: number) => void;
}) {
  const c = useFlareColors();
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  return (
    <FormSheet
      visible={visible}
      title="Daily target"
      saveLabel="Save"
      saving={saving}
      onClose={onClose}
      onSave={() => onSave(draft)}
    >
      <View style={styles.stack}>
        <Text style={[styles.count, { color: c.text, fontFamily: FLARE_FONT_FAMILY.extrabold }]}>{draft}</Text>
        <Text style={[styles.unit, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>cups</Text>
        <HydrationStepper
          value={draft}
          min={HYDRATION_TARGET_MIN}
          max={HYDRATION_TARGET_MAX}
          onChange={setDraft}
        />
        <Text style={[styles.note, { color: c.textMuted, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
          Your mark for each day. It stays until you change it.
        </Text>
      </View>
    </FormSheet>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: "center",
    gap: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  count: {
    fontSize: TYPOGRAPHY.fontSize.tileValue,
    lineHeight: TYPOGRAPHY.fontSize.tileValue,
  },
  unit: {
    fontSize: FLARE_FONT_SIZE.body,
    lineHeight: FLARE_LINE_HEIGHT.body,
    marginTop: -SPACING.sm,
  },
  note: {
    fontSize: FLARE_FONT_SIZE.muted,
    lineHeight: FLARE_LINE_HEIGHT.muted,
    textAlign: "center",
  },
});
