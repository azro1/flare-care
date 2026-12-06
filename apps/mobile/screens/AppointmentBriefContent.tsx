import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { BRIEF_WEEK_PRESETS } from "../lib/appointmentBriefShared";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { TRACK_TILES, UNDER_CARD_LINK } from "../lib/layoutConstants";
import { useFlareColors } from "../theme";

export function AppointmentBriefContent() {
  const c = useFlareColors();
  const navigation = useNavigation<any>();

  const items = useMemo(
    () => [
      ...BRIEF_WEEK_PRESETS.map((weeks) => ({
        id: `preset-${weeks}`,
        label: `Last ${weeks} weeks`,
      })),
      {
        id: "custom",
        label: "Custom Date Range",
      },
    ],
    [],
  );

  const onPressItem = useCallback(
    (id: string) => {
      if (id === "custom") {
        navigation.navigate("AppointmentBriefCustomRange");
        return;
      }
      const weeks = Number(id.replace("preset-", ""));
      navigation.navigate("AppointmentBriefResult", { mode: "preset", weeks });
    },
    [navigation],
  );

  return (
    <>
      <Card noPadding style={styles.groupCard}>
        {items.map((item) => (
          <TrayRow
            key={item.id}
            icon={FLARE_CHROME_LUCIDE.calendar}
            iconDisc
            label={item.label}
            showChevron
            onPress={() => onPressItem(item.id)}
            style={styles.listRow}
          />
        ))}
      </Card>
      <View style={styles.needHelpBlock}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Still need help with appointment summary"
          onPress={() => navigation.navigate("AccountHelp", { expandSection: "appointmentSummary" })}
          style={({ pressed }) => [styles.needHelpLink, pressed && { opacity: 0.7 }]}
        >
          <Text
            style={[
              styles.needHelpLinkLabel,
              {
                color: c.isDark ? UNDER_CARD_LINK.colorDark : UNDER_CARD_LINK.colorLight,
                fontFamily: TYPOGRAPHY.fontFamily.regular,
              },
            ]}
          >
            Still need help?
          </Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  groupCard: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    gap: 0,
    marginBottom: 0,
  },
  listRow: {
    paddingLeft: TRACK_TILES.discInset,
    paddingVertical: 0,
    height: TRACK_TILES.height,
    marginVertical: 0,
    backgroundColor: "transparent",
  },
  needHelpBlock: {
    alignItems: "center",
    marginTop: UNDER_CARD_LINK.gapFromCard,
    paddingHorizontal: SPACING.lg,
  },
  needHelpLink: {
    alignSelf: "center",
    minHeight: TRACK_TILES.historyMinHeight,
    justifyContent: "center",
  },
  needHelpLinkLabel: {
    fontSize: UNDER_CARD_LINK.fontSize,
    textDecorationLine: "underline",
  },
});
