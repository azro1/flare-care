import React, { useState } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation } from "@react-navigation/native";
import { CARE_EMPHASIS, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { bottomTabBarScrollInset, FLARE_FONT_SIZE } from "../lib/layoutConstants";
import { confirmLogOut, HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import { cardSurfaceStyle } from "../components/MidnightLagoonCard";
import { FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { TrayRow } from "../components/MidnightLagoonTray";
import { SageDivider, sageSeparatorColor } from "../lib/sageSeparators";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type MeUser = {
  id: string;
  email?: string | null;
  displayName?: string | null;
};

type MeScreenProps = {
  user: MeUser;
  onLogout: () => void | Promise<void>;
};

export function MeScreen({ user, onLogout }: MeScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();
  const [accountCardSize, setAccountCardSize] = useState({ width: 0, height: 0 });

  const userName = (user.displayName ?? "").trim().split(/\s+/)[0] || "User";
  const carePill = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const avatarFill = carePill.circle;
  const avatarLetter = colors.isDark ? carePill.icon : colors.onCta;
  const rowTitle = colors.isDark ? CARE_EMPHASIS.title : colors.text;
  const rowDisc = {
    plain: true as const,
    showChevron: true as const,
    iconDisc: true as const,
    iconDiscFill: avatarFill,
    iconDiscIcon: avatarLetter,
    labelColor: rowTitle,
    style: styles.accountRow,
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 6, paddingBottom: bottomTabBarScrollInset(insets.bottom) },
        ]}
      >
        <View style={styles.menuRow}>
          <HeaderOverflowMenu navigation={navigation} routeName="Me" edgePadding={0} compact />
        </View>
        <View style={styles.profileRow}>
          <View style={[styles.profileAvatar, { backgroundColor: avatarFill }]}>
            <Text
              style={[
                styles.profileInitial,
                {
                  color: avatarLetter,
                  fontFamily: TYPOGRAPHY.fontFamily.semibold,
                  fontWeight: TYPOGRAPHY.fontWeight.semibold,
                },
              ]}
            >
              {userName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileText}>
            <Text style={[styles.profileName, { color: colors.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
              {userName}
            </Text>
          </View>
        </View>
        <View
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setAccountCardSize((current) =>
              current.width === width && current.height === height ? current : { width, height },
            );
          }}
          style={[cardSurfaceStyle(colors, { padding: null }), styles.accountCard]}
        >
        {colors.isDark && accountCardSize.width > 0 && accountCardSize.height > 0 ? (
          <Svg
            pointerEvents="none"
            style={{ position: "absolute", left: 0, top: 0 }}
            width={accountCardSize.width}
            height={accountCardSize.height}
          >
            <Defs>
              <LinearGradient id="meAccountCardWash" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.medsFillTop} />
                <Stop offset="1" stopColor={colors.medsFillBottom} />
              </LinearGradient>
            </Defs>
            <Rect
              x={0}
              y={0}
              width={accountCardSize.width}
              height={accountCardSize.height}
              fill="url(#meAccountCardWash)"
            />
          </Svg>
        ) : null}
        <View style={styles.accountCardBody}>
        {(
          [
            ["Personal details", "AccountPersonalDetails", FLARE_CHROME_LUCIDE.person],
            ["Information", "AccountInfo", FLARE_CHROME_LUCIDE.infoCircle],
            ["Security", "AccountSecurity", FLARE_CHROME_LUCIDE.shield],
            ["Legal", "AccountLegal", FLARE_CHROME_LUCIDE.card],
            ["Help", "AccountHelp", FLARE_CHROME_LUCIDE.help],
          ] as const
        ).map(([label, route, icon], index, rows) => (
          <View key={route}>
            <TrayRow
              {...rowDisc}
              icon={icon}
              label={label}
              onPress={() => navigation.navigate(route)}
            />
            {index < rows.length - 1 ? (
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={styles.profileDividerSlot}
              >
                <SageDivider color={sageSeparatorColor(colors.isDark)} />
              </View>
            ) : null}
          </View>
        ))}
        </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => confirmLogOut(onLogout)}
          style={styles.logoutRow}
        >
          <Text style={[styles.logoutLabel, { color: colors.text }]}>Log out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.card,
    marginBottom: SPACING.lg * 2,
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitial: {
    fontSize: 26,
  },
  profileText: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    fontSize: FLARE_FONT_SIZE.pageTitle,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  menuRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: SPACING.sm,
  },
  accountCard: {
    marginBottom: SPACING.lg,
  },
  accountCardBody: {
    paddingVertical: SPACING.xxs,
    paddingHorizontal: 18,
  },
  accountRow: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: 0,
    marginVertical: 0,
    // Chevron glyph sits inside its 16 box, so the row reaches 4 further right and the glyph lines up with the title.
    marginRight: -SPACING.xs,
    backgroundColor: "transparent",
  },
  profileDividerSlot: {
    alignSelf: "stretch",
    width: "100%",
    height: StyleSheet.hairlineWidth,
    marginTop: -StyleSheet.hairlineWidth / 2,
    marginBottom: -StyleSheet.hairlineWidth / 2,
  },
  logoutRow: {
    alignSelf: "center",
    alignItems: "center",
    paddingVertical: SPACING.lg,
  },
  logoutLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: FLARE_FONT_SIZE.navTitle,
  },
});
