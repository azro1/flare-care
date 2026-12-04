import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authenticate } from "../lib/biometricLock";
import { FLARE_FONT_FAMILY, FULL_WIDTH_CTA_EDGE_PADDING } from "../lib/layoutConstants";
import { AuroraBackground } from "./AuroraBackground";
import { TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";

/**
 * Full-screen lock cover shown over the (already mounted) app when biometric app-lock is on.
 *
 * Auto-prompt rules (Android-sensitive):
 * - Prompt only while AppState is `active` (background authenticate fails silently).
 * - Prompt only once per mount (parent `appShellReady` re-renders must not re-fire).
 */
export function BiometricLockScreen({
  label,
  onUnlock,
  onSignOut,
}: {
  label: string;
  onUnlock: () => void;
  onSignOut: () => void;
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const onUnlockRef = useRef(onUnlock);
  const promptedRef = useRef(false);
  onUnlockRef.current = onUnlock;

  const attempt = useCallback(async () => {
    setBusy(true);
    const ok = await authenticate("Unlock with fingerprint");
    setBusy(false);
    if (ok) onUnlockRef.current();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const promptWhenActive = () => {
      if (cancelled || promptedRef.current) return;
      if (AppState.currentState !== "active") return;
      promptedRef.current = true;
      void attempt();
    };

    promptWhenActive();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") promptWhenActive();
    });

    return () => {
      cancelled = true;
      sub.remove();
    };
  }, [attempt]);

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: c.screenSolid,
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, 16),
        },
      ]}
      >
      <AuroraBackground light={!c.isDark} />
      <View style={styles.center} collapsable={false}>
        <View style={[styles.lockDisc, { backgroundColor: chip.circle }]}>
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.lock} size={34} color={chip.icon} />
        </View>
        <Text style={[styles.title, { color: c.text }]}>App is locked</Text>
        <Text style={[styles.subtitle, { color: c.textSecondary }]}>Unlock to access your account.</Text>
      </View>
      <View style={styles.actions} collapsable={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Unlock with ${label}`}
          onPress={attempt}
          disabled={busy}
          style={styles.unlock}
        >
          <View
            style={[
              styles.fingerprintDisc,
              { backgroundColor: chip.circle, opacity: busy ? 0.6 : 1 },
            ]}
          >
            <FlareLucideIcon
              icon={FLARE_CHROME_LUCIDE.fingerprint}
              size={34}
              color={chip.icon}
            />
          </View>
          <Text style={[styles.unlockLabel, { color: c.textSecondary }]}>
            {busy ? "Unlocking…" : `Tap to unlock with ${label}`}
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={onSignOut} hitSlop={8} style={styles.signOut}>
          <Text style={[styles.signOutText, { color: c.textSecondary }]}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: FULL_WIDTH_CTA_EDGE_PADDING,
    justifyContent: "center",
    zIndex: 50,
    elevation: 50,
  },
  center: { alignItems: "center", gap: 12, flex: 1, justifyContent: "center", zIndex: 1 },
  lockDisc: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", zIndex: 1 },
  /** Match welcome tip title / support scale — was too small vs auth + intro. */
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginTop: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 26,
    fontFamily: FLARE_FONT_FAMILY.regular,
    textAlign: "center",
  },
  actions: { width: "100%", alignItems: "center", paddingBottom: 8, zIndex: 1 },
  unlock: { alignItems: "center", gap: 12 },
  fingerprintDisc: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", zIndex: 1 },
  unlockLabel: { fontSize: 15, fontFamily: FLARE_FONT_FAMILY.medium, textAlign: "center" },
  signOut: { alignSelf: "center", marginTop: 14, paddingVertical: 6 },
  signOutText: { fontSize: 15, fontFamily: FLARE_FONT_FAMILY.medium },
});
