import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation } from "@react-navigation/native";
import { CARE_EMPHASIS, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { bottomTabBarScrollInset, FLARE_FONT_SIZE } from "../lib/layoutConstants";
import { confirmLogOut, HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import { TrayRow } from "../components/MidnightLagoonTray";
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

  const userName = (user.displayName ?? "").trim().split(/\s+/)[0] || "User";
  const rowChip = colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const rowTitle = colors.isDark ? CARE_EMPHASIS.title : colors.text;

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
        <Text style={[styles.pageTitle, type.screenTitle, { color: colors.text }]}>Profile</Text>
        <View style={styles.profileRow}>
          <View style={[styles.profileAvatar, { backgroundColor: rowChip.circle }]}>
            <Text
              style={[
                styles.profileInitial,
                { color: rowChip.icon, fontFamily: TYPOGRAPHY.fontFamily.bold },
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
        <TrayRow
          plain
          labelColor={rowTitle}
          label="Personal details"
          showChevron
          style={styles.accountRow}
          onPress={() => navigation.navigate("AccountPersonalDetails")}
        />
        <TrayRow
          plain
          labelColor={rowTitle}
          label="Information"
          showChevron
          style={styles.accountRow}
          onPress={() => navigation.navigate("AccountInfo")}
        />
        <TrayRow
          plain
          labelColor={rowTitle}
          label="Security"
          showChevron
          style={styles.accountRow}
          onPress={() => navigation.navigate("AccountSecurity")}
        />
        <TrayRow
          plain
          labelColor={rowTitle}
          label="Legal"
          showChevron
          style={styles.accountRow}
          onPress={() => navigation.navigate("AccountLegal")}
        />
        <TrayRow
          plain
          labelColor={rowTitle}
          label="Help"
          showChevron
          style={styles.accountRow}
          onPress={() => navigation.navigate("AccountHelp")}
        />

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
  menuRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: SPACING.sm,
  },
  pageTitle: {
    marginBottom: SPACING.xl,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.card,
    marginBottom: SPACING.lg,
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
  accountRow: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: 0,
    marginVertical: 0,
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
