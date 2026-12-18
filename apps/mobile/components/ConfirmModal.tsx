import React, { useEffect } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { PrimaryButton, SecondaryButton } from "./FlareButton";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import {
  CONFIRM_MODAL_ACTIONS_GAP,
  CONFIRM_MODAL_MESSAGE,
  CONFIRM_MODAL_SAVED_RADIUS,
  CONFIRM_MODAL_STACK_GAP,
  CONFIRM_MODAL_TITLE,
  FLARE_FONT_SIZE,
} from "../lib/layoutConstants";
import { todayMaterial3 } from "../lib/todayMaterial3";
import { Portal } from "../lib/overlayPortal";
import { useFlareColors } from "../theme";

/** Same calm destructive colours as the delete-question window. No shared token matches them. */
const CALM_DELETE = {
  light: "#A63D3D",
  dark: "#F2B8B5",
  onDark: "#5C1B1B",
  onLight: "#FFFFFF",
} as const;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    paddingHorizontal: 20,
    // Sit above everything in the same layer (no native Modal → no window slide).
    zIndex: 9999,
    elevation: 9999,
  },
  card: {
    borderRadius: 14,
    borderWidth: 0,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  title: { ...CONFIRM_MODAL_TITLE },
  message: {
    ...CONFIRM_MODAL_MESSAGE,
    marginTop: CONFIRM_MODAL_STACK_GAP,
  },
  actions: { flexDirection: "row", gap: 12, marginTop: CONFIRM_MODAL_ACTIONS_GAP },
  actionSlot: { flex: 1, minWidth: 0 },
  icon: { alignItems: "center", marginBottom: CONFIRM_MODAL_STACK_GAP },
  calmTitle: {
    fontSize: TYPOGRAPHY.fontSize.stat,
  },
  calmActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: SPACING.sm,
    marginTop: CONFIRM_MODAL_ACTIONS_GAP,
  },
  calmCancel: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
  },
  calmCancelLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: FLARE_FONT_SIZE.subhead,
  },
  calmConfirm: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill,
  },
  calmConfirmLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: FLARE_FONT_SIZE.subhead,
  },
});

/**
 * App-themed confirm / notice sheet — use instead of `Alert.alert` (follows in-app light/dark).
 *
 * Renders as an in-app absolute overlay, NOT a native `Modal`. React Native's Android `Modal`
 * animates its dialog window on show regardless of `animationType="none"` (and toggling `visible`
 * on a mounted Modal re-triggers it), which read as a slide-down. An in-app overlay simply
 * appears/disappears. It must be mounted in the top-most layer to cover the app — the root alert
 * host (`FlareAlertHost`) is rendered last under the app root; inline usages cover their screen.
 */
export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmDestructive,
  /** Dark mode: page primary fill and label. Height stays the dialog size. */
  matchPagePrimary,
  /** True red fill (`MOBILE_DESTRUCTIVE_FILL`) — account delete only; other confirms stay cadet. */
  confirmDanger,
  /** Security delete-account only. Matches the delete-question window. */
  calmDelete = false,
  /** Single primary button (OK / dismiss) — same card as confirm flows. */
  notice = false,
  icon,
  labelSize,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  confirmDestructive?: boolean;
  matchPagePrimary?: boolean;
  confirmDanger?: boolean;
  calmDelete?: boolean;
  notice?: boolean;
  /** Optional mark above the title. */
  icon?: React.ReactNode;
  /** Label size for both buttons. Shared dialogs stay at 15. */
  labelSize?: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const c = useFlareColors();
  const m3 = todayMaterial3(c.isDark);
  const calmFill = c.isDark ? CALM_DELETE.dark : CALM_DELETE.light;
  const calmLabel = c.isDark ? CALM_DELETE.onDark : CALM_DELETE.onLight;

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onCancel();
      return true;
    });
    return () => sub.remove();
  }, [visible, onCancel]);

  const confirmVariant = confirmDanger ? "danger" : confirmDestructive ? "destructive" : "default";

  // Keep Portal mounted while host is mounted — sync `null` into the outlet on dismiss so the
  // absoluteFill Pressable cannot linger and block the verification TextInput (unmount races /
  // Fast Refresh left ghost overlays in the registry).
  return (
    <Portal>
      {visible ? (
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            onPress={onCancel}
            style={[StyleSheet.absoluteFillObject, { backgroundColor: c.modalBackdrop }]}
          />
          <View
            style={[
              styles.card,
              title === "Saved" && { borderRadius: CONFIRM_MODAL_SAVED_RADIUS },
              calmDelete
                ? {
                    borderRadius: 28,
                    padding: 20,
                    backgroundColor: m3.surface,
                    shadowOpacity: 0,
                    elevation: 0,
                  }
                : {
                    backgroundColor: c.card,
                    borderColor: c.cardBorder,
                    shadowColor: c.cardShadow.shadowColor,
                    shadowOpacity: c.isDark ? 0.2 : c.cardShadow.shadowOpacity,
                    shadowRadius: c.cardShadow.shadowRadius,
                    shadowOffset: c.cardShadow.shadowOffset,
                    elevation: c.cardShadow.elevation,
                  },
            ]}
          >
            {icon ? <View style={styles.icon}>{icon}</View> : null}
            <Text style={[styles.title, calmDelete && styles.calmTitle, { color: calmDelete ? m3.onSurface : c.text }]}>{title}</Text>
            {message ? (
              typeof message === "string" ? (
                <Text style={[styles.message, { color: c.textMuted }]}>{message}</Text>
              ) : (
                <View style={styles.message}>{message}</View>
              )
            ) : null}
            {calmDelete ? (
              <View style={styles.calmActions}>
                <Pressable accessibilityRole="button" accessibilityLabel={cancelLabel} onPress={onCancel} style={styles.calmCancel}>
                  <Text style={[styles.calmCancelLabel, { color: m3.onSurface }]}>{cancelLabel}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={confirmLabel}
                  onPress={onConfirm}
                  style={[styles.calmConfirm, { backgroundColor: calmFill }]}
                >
                  <Text style={[styles.calmConfirmLabel, { color: calmLabel }]}>{confirmLabel}</Text>
                </Pressable>
              </View>
            ) : (
            <View style={styles.actions}>
              {!notice ? (
                <View style={styles.actionSlot}>
                  <SecondaryButton noTopMargin dialog title={cancelLabel} onPress={onCancel} labelSize={labelSize} />
                </View>
              ) : null}
              <View style={styles.actionSlot}>
                <PrimaryButton
                  noTopMargin
                  dialog
                  matchPagePrimary={matchPagePrimary}
                  title={confirmLabel}
                  onPress={onConfirm}
                  variant={confirmVariant}
                  labelSize={labelSize}
                />
              </View>
            </View>
            )}
          </View>
        </View>
      ) : null}
    </Portal>
  );
}
