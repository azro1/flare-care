import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useFlareColors } from "../theme";
import { SPACING, RADIUS, TYPOGRAPHY } from "../designTokens";

type SegmentedTab = {
  label: string;
  value: string;
};

type SegmentedTabsProps = {
  tabs: readonly SegmentedTab[];
  activeValue: string;
  onChange: (value: string) => void;
  /** Selected tab uses the button green. Fluid output only. */
  activePrimary?: boolean;
  /** Lift the track off the screen. Appointments hub only, for now. */
  shadow?: boolean;
  /** Appointments hub has no stroke. Other tracks keep the 1px border. */
  border?: boolean;
  /** Space between the track edge and the buttons. Defaults to the tight inset. */
  trackPadding?: number;
};

export function SegmentedTabs({
  tabs,
  activeValue,
  onChange,
  activePrimary = false,
  shadow = false,
  border = true,
  trackPadding = SPACING.xs,
}: SegmentedTabsProps) {
  const colors = useFlareColors();

  return (
    <View
      style={[
        styles.track,
        { padding: trackPadding },
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          borderWidth: border ? 1 : 0,
        },
        shadow
          ? {
              shadowColor: colors.cardShadow.shadowColor,
              shadowOpacity: colors.isDark ? 0.2 : colors.cardShadow.shadowOpacity,
              shadowRadius: colors.cardShadow.shadowRadius,
              shadowOffset: colors.cardShadow.shadowOffset,
              elevation: colors.cardShadow.elevation,
            }
          : null,
      ]}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === activeValue;
        const useButtonGreen = activePrimary && isActive;
        return (
          <Pressable
            key={tab.value}
            onPress={() => onChange(tab.value)}
            style={({ pressed }) => [
              styles.tab,
              isActive && { backgroundColor: useButtonGreen ? colors.cta : colors.tray },
              { opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[
                styles.tabLabel,
                {
                  color: useButtonGreen ? colors.onCta : isActive ? colors.text : colors.textSecondary,
                  fontFamily: isActive ? TYPOGRAPHY.fontFamily.semibold : TYPOGRAPHY.fontFamily.regular,
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    borderRadius: RADIUS.tray,
    padding: SPACING.xs,
    marginVertical: SPACING.card,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: 6,
    borderRadius: 9,
    alignItems: "center",
  },
  tabLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
});
