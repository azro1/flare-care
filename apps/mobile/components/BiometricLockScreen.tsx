import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authenticate } from "../lib/biometricLock";
import { FLARE_FONT_FAMILY, FULL_WIDTH_CTA_EDGE_PADDING } from "../lib/layoutConstants";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { useFlareColors } from "../theme";

const LOCK_DISC = 72;
/** Fingerprint circle and its label sit 16 higher than the live stack. Sign out stays. */
const FINGERPRINT_LIFT = 16;

const LIGHT_TOP = [255, 247, 244] as const;
const LIGHT_MID = [233, 225, 222] as const;

function mix(a: readonly number[], b: readonly number[], t: number): string {
  const rgb = a.map((channel, i) => Math.round(channel + (b[i] - channel) * t));
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

const SCREEN = Dimensions.get("screen");
const WASH_BANDS = 48;

/** Cosine ease, zero slope at the middle, so the light page has no seam. */
function washColor(t: number): string {
  if (t <= 0.5) return mix(LIGHT_TOP, LIGHT_MID, Math.sin((t / 0.5) * (Math.PI / 2)));
  return mix(LIGHT_MID, LIGHT_TOP, 1 - Math.cos(((t - 0.5) / 0.5) * (Math.PI / 2)));
}

/** Full screen width, from the left edge. Not the padded content width. */
function LightWash() {
  const width = SCREEN.width;
  const height = SCREEN.height;
  const band = height / WASH_BANDS;
  return (
    <View pointerEvents="none" style={[styles.wash, { width, height }]}>
      {Array.from({ length: WASH_BANDS }, (_, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: i * band,
            width,
            height: band + 1,
            backgroundColor: washColor((i + 0.5) / WASH_BANDS),
          }}
        />
      ))}
    </View>
  );
}

/**
 * Full-screen lock cover shown over the (already mounted) app when biometric app-lock is on.
 *
 * Auto-prompt rules (Android-sensitive):
 * - Prompt only while AppState is `active` (background authenticate fails silently).
 * - Prompt only once per mount (parent `appShellReady` re-renders must not re-fire).
 */
export function BiometricLockScreen({
  onUnlock,
  onSignOut,
}: {
  label: string;
  onUnlock: () => void;
  onSignOut: () => void;
}) {
  const c = useFlareColors();
  const m3 = todayMaterial3(c.isDark);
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
          width: SCREEN.width,
          height: SCREEN.height,
          backgroundColor: c.isDark ? m3.surface : "#FFF7F4",
        },
      ]}
    >
      {c.isDark ? null : <LightWash />}
      <View
        style={[
          styles.frame,
          { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
      <View style={styles.center} collapsable={false}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.lockDisc, { backgroundColor: m3.primary }]}
        >
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.lock} size={34} color={m3.onPrimary} />
        </View>
        <Text style={[styles.title, { color: m3.onSurface }]} numberOfLines={1}>
          App is locked
        </Text>
        <Text style={[styles.subtitle, { color: m3.onSurfaceVariant }]} numberOfLines={1}>
          Unlock to access your account.
        </Text>
      </View>
      <View style={styles.actions} collapsable={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Unlock with fingerprint"
          onPress={attempt}
          disabled={busy}
          style={styles.unlock}
        >
          <View
            style={[
              styles.fingerprintDisc,
              { backgroundColor: m3.primary, opacity: busy ? 0.6 : 1 },
            ]}
          >
            <FlareLucideIcon
              icon={FLARE_CHROME_LUCIDE.fingerprint}
              size={34}
              color={m3.onPrimary}
            />
          </View>
          <Text style={[styles.unlockLabel, { color: m3.onSurfaceVariant }]} numberOfLines={1}>
            {busy ? "Unlocking…" : "Tap to unlock with fingerprint"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={onSignOut}
          hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
          style={styles.signOut}
        >
          <Text style={[styles.signOutText, { color: m3.onSurfaceVariant }]} numberOfLines={1}>
            Sign out
          </Text>
        </Pressable>
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 50,
    elevation: 50,
  },
  wash: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  frame: {
    flex: 1,
    paddingHorizontal: FULL_WIDTH_CTA_EDGE_PADDING,
    justifyContent: "center",
  },
  center: { alignItems: "center", gap: 12, flex: 1, justifyContent: "center", zIndex: 1 },
  lockDisc: {
    width: LOCK_DISC,
    height: LOCK_DISC,
    borderRadius: LOCK_DISC / 2,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  title: {
    fontSize: 23.65,
    lineHeight: 30,
    fontFamily: FLARE_FONT_FAMILY.greeting,
    marginTop: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18.01,
    lineHeight: 26,
    fontFamily: FLARE_FONT_FAMILY.regular,
    textAlign: "center",
  },
  actions: { width: "100%", alignItems: "center", paddingBottom: 8, zIndex: 1 },
  unlock: { alignItems: "center", gap: 12 },
  fingerprintDisc: {
    width: LOCK_DISC,
    height: LOCK_DISC,
    borderRadius: LOCK_DISC / 2,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  unlockLabel: { fontSize: 15.38, fontFamily: FLARE_FONT_FAMILY.regular, textAlign: "center" },
  signOut: { alignSelf: "center", marginTop: 14 + FINGERPRINT_LIFT, paddingVertical: 6 },
  signOutText: { fontSize: 15.13, fontFamily: FLARE_FONT_FAMILY.regular },
});
