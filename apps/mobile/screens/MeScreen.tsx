import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation } from "@react-navigation/native";
import { SLATE_SAGE, SLATE_SAGE_LIGHT, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import { type } from "../theme/typography";
import { bottomTabBarScrollInset, FLARE_FONT_SIZE } from "../lib/layoutConstants";
import { confirmLogOut, HeaderOverflowMenu } from "../components/HeaderOverflowMenu";
import { Card } from "../components/MidnightLagoonCard";
import { TrayRow } from "../components/MidnightLagoonTray";
import { FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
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
  const userEmail = user.email || "";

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
        <Text
          style={[
            styles.pageTitle,
            {
              color: colors.text,
              fontFamily: TYPOGRAPHY.fontFamily.display,
              fontSize: type.screenTitle.fontSize,
              lineHeight: type.screenTitle.lineHeight,
            },
          ]}
        >
          Profile
        </Text>
        <Card
          noPadding
          style={[
            styles.accountCard,
            styles.flatCard,
            {
              marginBottom: SPACING.xl,
              paddingVertical: colors.isDark ? SPACING.card : SPACING.lg,
              backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card,
            },
          ]}
        >
          <View style={styles.profileRow}>
            <View
              style={[
                styles.profileAvatar,
                { backgroundColor: (colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light).circle },
              ]}
            >
              <Text
                style={[
                  styles.profileInitial,
                  {
                    color: (colors.isDark ? TILE_CHIP.dark : TILE_CHIP.light).icon,
                    fontFamily: TYPOGRAPHY.fontFamily.bold,
                  },
                ]}
              >
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileText}>
              <Text style={[styles.profileName, { color: colors.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                {userName}
              </Text>
              {userEmail ? (
                <Text style={[styles.profileEmail, { color: colors.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                  {userEmail}
                </Text>
              ) : null}
            </View>
          </View>
        </Card>

        <Card
          noPadding
          style={[
            styles.groupCard,
            styles.flatCard,
            { backgroundColor: colors.isDark ? SLATE_SAGE.trayRow : SLATE_SAGE_LIGHT.card },
          ]}
        >
          <TrayRow
            iconDisc
            plain
            icon={FLARE_CHROME_LUCIDE.person}
            label="Personal details"
            showChevron
            style={styles.accountRow}
            onPress={() => navigation.navigate("AccountPersonalDetails")}
          />
          <TrayRow
            iconDisc
            plain
            icon={FLARE_CHROME_LUCIDE.infoCircle}
            label="Information"
            showChevron
            style={styles.accountRow}
            onPress={() => navigation.navigate("AccountInfo")}
          />
          <TrayRow
            iconDisc
            plain
            icon={FLARE_CHROME_LUCIDE.shield}
            label="Security"
            showChevron
            style={styles.accountRow}
            onPress={() => navigation.navigate("AccountSecurity")}
          />
          <TrayRow
            iconDisc
            plain
            icon={FLARE_CHROME_LUCIDE.card}
            label="Legal"
            showChevron
            style={styles.accountRow}
            onPress={() => navigation.navigate("AccountLegal")}
          />
          <TrayRow
            iconDisc
            plain
            icon={FLARE_CHROME_LUCIDE.help}
            label="Help"
            showChevron
            style={styles.accountRow}
            onPress={() => navigation.navigate("AccountHelp")}
          />
        </Card>

        <View style={styles.logoutRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => confirmLogOut(onLogout)}
          >
            <Text style={[styles.logoutLabel, { color: colors.text }]}>Log out</Text>
          </Pressable>
        </View>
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
    marginBottom: SPACING.lg,
  },
  flatCard: {
    shadowOpacity: 0,
    elevation: 0,
  },
  accountCard: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  groupCard: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
  },
  accountRow: {
    paddingVertical: 11,
    marginVertical: 0,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.card,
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
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
  },
  profileEmail: {
    fontSize: TYPOGRAPHY.fontSize.md,
    marginTop: SPACING.xs,
  },
  logoutRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: SPACING.xl,
  },
  logoutLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: FLARE_FONT_SIZE.navTitle,
  },
});
