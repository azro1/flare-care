import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { MED_DOSE } from "../lib/layoutConstants";
import { TYPOGRAPHY } from "../designTokens";
import { useFlareColors } from "../theme";

/** Round tick for one dose. Empty until taken, then filled. */
export function DoseTick({
  taken,
  label,
  disabled,
  onPress,
}: {
  taken: boolean;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: taken, disabled }}
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.tick, { opacity: pressed || disabled ? 0.6 : 1 }]}
    >
      <FlareLucideIcon
        icon={taken ? FLARE_CHROME_LUCIDE.checkCircle : FLARE_CHROME_LUCIDE.circle}
        size={MED_DOSE.tickIcon}
        color={taken ? c.primary : c.textSecondary}
      />
    </Pressable>
  );
}

/** Small filled pill for a dose taken only when needed. */
export function TookOnePill({
  label = "Took one",
  disabled,
  onPress,
}: {
  label?: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      hitSlop={(MED_DOSE.tickHit - MED_DOSE.pillHeight) / 2}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: c.cta, opacity: pressed || disabled ? 0.6 : 1 },
      ]}
    >
      <Text style={[styles.pillText, { color: c.onCta, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>{label}</Text>
    </Pressable>
  );
}

/** Quiet text action next to the pill. */
export function DoseUndoLink({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Undo the last one"
      onPress={onPress}
      disabled={disabled}
      hitSlop={(MED_DOSE.tickHit - MED_DOSE.pillHeight) / 2}
      style={({ pressed }) => [styles.undo, { opacity: pressed || disabled ? 0.6 : 1 }]}
    >
      <Text style={[styles.pillText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>Undo</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tick: {
    width: MED_DOSE.tickHit,
    height: MED_DOSE.tickHit,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    height: MED_DOSE.pillHeight,
    borderRadius: MED_DOSE.pillHeight / 2,
    paddingHorizontal: MED_DOSE.pillPadH,
    alignItems: "center",
    justifyContent: "center",
  },
  undo: {
    height: MED_DOSE.pillHeight,
    justifyContent: "center",
  },
  pillText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
});
