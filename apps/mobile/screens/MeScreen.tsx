import React, { useState } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation } from "@react-navigation/native";
import { TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { bottomTabBarScrollInset, FLARE_FONT_SIZE } from "../lib/layoutConstants";
import { confirmLogOut } from "../components/HeaderOverflowMenu";
import { cardSurfaceStyle } from "../components/MidnightLagoonCard";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { TrayRow } from "../components/MidnightLagoonTray";
import { Brown_separator } from "../lib/brown_separator";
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
  const m3 = todayMaterial3(colors.isDark);
  const insets = useSafeAreaInsets();
  const [accountCardSize, setAccountCardSize] = useState({ width: 0, height: 0 });
  const [profileNameWraps, setProfileNameWraps] = useState(false);

  const userName = (user.displayName ?? "").trim().split(/\s+/)[0] || "User";
  const carePill = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const avatarFill = carePill.circle;
  const avatarLetter = colors.isDark ? carePill.icon : colors.onCta;
  const rowTitle = colors.text;

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 0, paddingBottom: bottomTabBarScrollInset(insets.bottom) },
        ]}
      >
        <View style={[cardSurfaceStyle(colors), styles.profileCard]}>
        <View style={[styles.profileRow, profileNameWraps ? styles.profileRowAlignStart : null]}>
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
            <Text
              style={[styles.profileName, { color: colors.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}
              onTextLayout={(event) => {
                const next = event.nativeEvent.lines.length > 1;
                setProfileNameWraps((prev) => (prev === next ? prev : next));
              }}
            >
              {userName}
            </Text>
          </View>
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
              plain
              bareIcon
              showChevron
              iconDisc
              iconDiscFill={m3.primary}
              iconDiscIcon={m3.onPrimary}
              icon={icon}
              labelColor={rowTitle}
              style={styles.accountRow}
              label={label}
              onPress={() => navigation.navigate(route)}
            />
            {index < rows.length - 1 ? <Brown_separator /> : null}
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
  profileCard: {
    marginBottom: SPACING.xl,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.card,
  },
  profileRowAlignStart: {
    alignItems: "flex-start",
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitial: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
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
    paddingLeft: SPACING.lg,
    paddingRight: 18,
  },
  accountRow: {
    paddingVertical: SPACING.card,
    paddingHorizontal: 0,
    marginVertical: 0,
    // Chevron glyph sits inside its 16 box, so the row reaches 4 further right and the glyph lines up with the title.
    marginRight: -SPACING.xs,
    backgroundColor: "transparent",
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
