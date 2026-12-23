import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { initialWindowMetrics, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "./FlareButton";
import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import {
  bottomTabBarHeight,
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  FLARE_LINE_HEIGHT,
  FULL_WIDTH_CTA_EDGE_PADDING,
  LANDING_BUTTON_LABEL_SIZE,
  LANDING_CTA_SIDE_PAD,
  wizardLandingMinHeight,
  WIZARD_LANDING_BELOW_SAFE_TOP,
  WIZARD_LANDING_BLOCK_PADDING_BOTTOM,
  WIZARD_LANDING_BLOCK_PADDING_TOP,
} from "../lib/layoutConstants";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { useFlareColors } from "../theme";
import { type } from "../theme/typography";
/** Same disc as the lock screen padlock and fingerprint. Check fills about half the circle. */
const SUCCESS_MARK_SIZE = 72;
const SUCCESS_MARK_ICON = 48;
/** Logout confirmation circle. Same size as the lock screen padlock and fingerprint. */
const LOGOUT_MARK_SIZE = 72;

/** Stable on first frame — avoids SafeAreaView inset updates that shift centered content. */
const FULL_SCREEN_SAFE_INSETS = {
  top: initialWindowMetrics?.insets.top ?? 0,
  bottom: initialWindowMetrics?.insets.bottom ?? 0,
};

/** Fade-in for logout / account-deleted full-screen landings. */
const FULL_SCREEN_FADE_MS = 220;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: FULL_WIDTH_CTA_EDGE_PADDING,
  },
  /** Wizard `scrollPad` top inset below stack header (full-screen logout has no header). */
  wizardLandingScrollOffset: {
    paddingTop: WIZARD_LANDING_BELOW_SAFE_TOP,
  },
  /** Wizard `styles.landing` — minHeight applied at runtime. */
  wizardLandingBlock: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: WIZARD_LANDING_BLOCK_PADDING_TOP,
    paddingBottom: WIZARD_LANDING_BLOCK_PADDING_BOTTOM,
  },
  /** Logout / full-screen success — same edge→CTA inset as sign-in / wizard landing. */
  fullScreenLandingPad: {
    paddingHorizontal: FULL_WIDTH_CTA_EDGE_PADDING,
    paddingTop: 96,
  },
  card: { width: "100%", maxWidth: 360, alignItems: "center", gap: 16 },
  /** Full-screen logout / delete — message sits with title; more air before CTA. */
  entryCard: { width: "100%", alignItems: "center" },
  mark: {
    width: SUCCESS_MARK_SIZE,
    height: SUCCESS_MARK_SIZE,
    borderRadius: SUCCESS_MARK_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  entryTitle: {
    ...type.screenTitle,
    letterSpacing: -0.4,
    textAlign: "center",
    marginTop: 16,
    marginBottom: 16,
    alignSelf: "stretch",
    width: "100%",
  },
  entryMessage: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FLARE_FONT_FAMILY.regular,
    textAlign: "center",
    alignSelf: "stretch",
    width: "100%",
    marginBottom: 30,
  },
  title: {
    fontSize: FLARE_FONT_SIZE.pageTitle,
    fontFamily: FLARE_FONT_FAMILY.bold,
    textAlign: "center",
    marginTop: 8,
  },
  message: {
    fontSize: FLARE_FONT_SIZE.subhead,
    fontFamily: FLARE_FONT_FAMILY.regular,
    textAlign: "center",
    lineHeight: FLARE_LINE_HEIGHT.sectionTitle,
    maxWidth: 320,
  },
  actions: { width: "100%", paddingHorizontal: LANDING_CTA_SIDE_PAD },
});

/** Full-screen success state — checkmark, title, message, primary button.
 *  Use for post-action confirmations (logout, reminders enabled, etc.).
 *  See DEV_NOTES.md § Success & confirm screens — do not duplicate this layout elsewhere.
 *  Pass `offsetForBottomTabBar` whenever MainBottomTabBar is visible (Dashboard / Reminders / Account). */
export function SuccessNoticeScreen({
  title,
  message,
  buttonTitle,
  onPress,
  fullScreen = false,
  offsetForBottomTabBar = false,
  matchProfileMark = false,
}: {
  title: string;
  message: string;
  buttonTitle: string;
  onPress: () => void;
  /** Root-level screen (logout) — include top safe area. Omit for stack/tab screens. */
  fullScreen?: boolean;
  /** Subtract bottom tab bar height from the centering area so content looks centered above the nav. */
  offsetForBottomTabBar?: boolean;
  /** Logout confirmation circle matches the lock screen padlock and fingerprint. */
  matchProfileMark?: boolean;
}) {
  const c = useFlareColors();
  const m3 = todayMaterial3(c.isDark);
  const insets = useSafeAreaInsets();
  // Overlay tab bar: stack is full height, but keep the extra inset that flex layout used to
  // provide implicitly so centered success content matches the pre-overlay position.
  const tabBarHeight = offsetForBottomTabBar ? bottomTabBarHeight(insets.bottom) * 2 : 0;
  const fade = useRef(new Animated.Value(fullScreen ? 0 : 1)).current;

  useEffect(() => {
    if (!fullScreen) return;
    fade.setValue(0);
    Animated.timing(fade, {
      toValue: 1,
      duration: FULL_SCREEN_FADE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [fade, fullScreen, title]);

  const card = (
    <View style={fullScreen ? styles.entryCard : styles.card}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.mark,
          matchProfileMark
            ? { width: LOGOUT_MARK_SIZE, height: LOGOUT_MARK_SIZE, borderRadius: LOGOUT_MARK_SIZE / 2 }
            : null,
          { backgroundColor: m3.primary },
        ]}
      >
        <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.check} size={SUCCESS_MARK_ICON} color={m3.onPrimary} />
      </View>
      <Text style={[fullScreen ? styles.entryTitle : styles.title, { color: c.text }]}>{title}</Text>
      <Text style={[fullScreen ? styles.entryMessage : styles.message, { color: c.textMuted }]}>{message}</Text>
      <View style={styles.actions}>
        {fullScreen ? (
          <PrimaryButton
            title={buttonTitle}
            onPress={onPress}
            noTopMargin
            labelSize={LANDING_BUTTON_LABEL_SIZE}
          />
        ) : (
          <PrimaryButton title={buttonTitle} onPress={onPress} />
        )}
      </View>
    </View>
  );

  if (fullScreen) {
    return (
      <View
        style={[
          styles.safeArea,
          {
            backgroundColor: c.screen,
            paddingTop: FULL_SCREEN_SAFE_INSETS.top,
            paddingBottom: FULL_SCREEN_SAFE_INSETS.bottom,
          },
        ]}
      >
        <Animated.View style={[styles.wizardLandingScrollOffset, { opacity: fade }]}>
          <View
            style={[
              styles.wizardLandingBlock,
              styles.fullScreenLandingPad,
              { minHeight: wizardLandingMinHeight() },
            ]}
          >
            {card}
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: c.screen }]} edges={[]}>
      <View style={[styles.content, tabBarHeight ? { paddingBottom: tabBarHeight } : null]}>{card}</View>
    </SafeAreaView>
  );
}
