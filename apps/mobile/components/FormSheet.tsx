import React, { useLayoutEffect, useRef } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SPACING, RADIUS, TYPOGRAPHY } from "../designTokens";
import { FlareLucideIcon, FLARE_CHROME_LUCIDE } from "../lib/flareLucideIcons";
import { APPOINTMENT_SHEET, FLARE_FONT_SIZE } from "../lib/layoutConstants";
import { useFlareColors, type FlareColors } from "../theme";
import { Brown_separator } from "../lib/brown_separator";

const SHEET_DISMISS_DRAG = 120;
const SHEET_DISMISS_FLICK = 0.8;

export function SheetFieldLabel({ children }: { children: string }) {
  const c = useFlareColors();
  const required = children.endsWith(" *");
  const text = (required ? children.slice(0, -2) : children).toUpperCase();
  return (
    <Text style={[formSheetStyles.fieldLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.medium }]}>
      {text}
      {required ? <Text style={{ color: c.link }}> *</Text> : null}
    </Text>
  );
}

export function formFieldStyle(c: FlareColors) {
  return {
    height: APPOINTMENT_SHEET.fieldHeight,
    borderRadius: RADIUS.tile,
    paddingHorizontal: SPACING.card,
    marginTop: 0,
    backgroundColor: (c.isDark ? c.raised.onHero : c.raised.onBg).bg,
    borderColor: (c.isDark ? c.raised.onHero : c.raised.onBg).border,
    color: c.text,
    fontSize: FLARE_FONT_SIZE.subhead,
  };
}

export function FormSheet({
  visible,
  title,
  saveLabel,
  busyLabel = "Saving…",
  saving = false,
  onClose,
  onSave,
  children,
  dock,
  support,
}: {
  visible: boolean;
  title: string;
  saveLabel: string;
  busyLabel?: string;
  saving?: boolean;
  onClose: () => void;
  onSave: () => void;
  children: React.ReactNode;
  /** Short line above the title. */
  support?: string;
  /** Date and time pickers, kept inside the sheet under the buttons. */
  dock?: React.ReactNode;
}) {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const statusBarHeight = Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0;
  const sheetTop = Math.max(insets.top, statusBarHeight) + SPACING.md;
  const dragY = useRef(new Animated.Value(0)).current;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const closing = useRef(false);

  useLayoutEffect(() => {
    if (!visible) return;
    closing.current = false;
    dragY.setValue(0);
  }, [visible, dragY]);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        !closing.current && gesture.dy > SPACING.sm && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderMove: (_event, gesture) => {
        dragY.setValue(Math.max(0, gesture.dy));
      },
      onPanResponderRelease: (_event, gesture) => {
        const dismiss = gesture.dy > SHEET_DISMISS_DRAG || gesture.vy > SHEET_DISMISS_FLICK;
        if (!dismiss) {
          Animated.spring(dragY, { toValue: 0, useNativeDriver: true, bounciness: 0, speed: 20 }).start();
          return;
        }
        closing.current = true;
        Animated.timing(dragY, { toValue: 640, duration: 180, useNativeDriver: true }).start(() => {
          onCloseRef.current();
        });
      },
      onPanResponderTerminate: () => {
        if (closing.current) return;
        Animated.spring(dragY, { toValue: 0, useNativeDriver: true, bounciness: 0, speed: 20 }).start();
      },
    }),
  ).current;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={formSheetStyles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={[formSheetStyles.backdrop, { backgroundColor: c.sheetBackdrop }]}
        />
        <Animated.View
          style={[
            formSheetStyles.sheet,
            {
              backgroundColor: c.isDark ? c.tray : c.screen,
              marginTop: sheetTop,
              transform: [{ translateY: dragY }],
            },
          ]}
        >
        <KeyboardAvoidingView style={formSheetStyles.sheetBody} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View {...pan.panHandlers} style={formSheetStyles.handleWrap}>
            <View style={[formSheetStyles.handle, { backgroundColor: c.cardBorder }]} />
          </View>
          <View
            {...pan.panHandlers}
            style={formSheetStyles.header}
          >
            <View style={formSheetStyles.titleRow}>
            <Text style={[formSheetStyles.title, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={[
                formSheetStyles.close,
                c.raised.shadow,
                {
                  backgroundColor: (c.isDark ? c.raised.onHero : c.raised.onBg).bg,
                  borderColor: (c.isDark ? c.raised.onHero : c.raised.onBg).border,
                },
              ]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.close} size={FLARE_FONT_SIZE.navTitle} color={c.text} />
            </Pressable>
            </View>
            {support ? (
              <Text style={[formSheetStyles.support, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {support}
              </Text>
            ) : null}
          </View>

          <ScrollView
            style={formSheetStyles.scrollView}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={formSheetStyles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>

          <Brown_separator />
          <View
            style={[
              formSheetStyles.footer,
              { paddingBottom: Math.max(insets.bottom, APPOINTMENT_SHEET.footerBottom) },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={saveLabel}
              onPress={onSave}
              disabled={saving}
              style={[formSheetStyles.saveButton, { backgroundColor: c.cta, opacity: saving ? 0.7 : 1 }]}
            >
              <Text style={[formSheetStyles.saveLabel, { color: c.onCta, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                {saving ? busyLabel : saveLabel}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={onClose} style={formSheetStyles.cancelButton}>
              <Text style={[formSheetStyles.cancelLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
          {dock}
        </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
}

export const formSheetStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: APPOINTMENT_SHEET.radius,
    borderTopRightRadius: APPOINTMENT_SHEET.radius,
    overflow: "hidden",
  },
  sheetBody: {
    flex: 1,
    paddingTop: APPOINTMENT_SHEET.pairGap,
  },
  handleWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xs,
  },
  handle: {
    width: APPOINTMENT_SHEET.handleWidth,
    height: APPOINTMENT_SHEET.handleHeight,
    borderRadius: APPOINTMENT_SHEET.handleRadius,
  },
  header: {
    paddingHorizontal: APPOINTMENT_SHEET.padH,
    marginBottom: SPACING.screen,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  support: {
    fontSize: TYPOGRAPHY.fontSize.stat,
    lineHeight: 28,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  close: {
    width: APPOINTMENT_SHEET.closeSize,
    height: APPOINTMENT_SHEET.closeSize,
    borderRadius: APPOINTMENT_SHEET.closeSize / 2,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: FLARE_FONT_SIZE.pageTitle,
    flex: 1,
    marginRight: SPACING.md,
  },
  scrollView: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: APPOINTMENT_SHEET.padH,
    paddingBottom: SPACING.card,
    gap: SPACING.card,
  },
  fieldLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.06,
    marginBottom: APPOINTMENT_SHEET.labelGap,
  },
  whenRow: {
    flexDirection: "row",
    gap: APPOINTMENT_SHEET.pairGap,
  },
  whenCol: {
    flex: 1,
  },
  whenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: APPOINTMENT_SHEET.pairGap,
    borderWidth: 1,
  },
  whenPillText: {
    flex: 1,
    fontSize: FLARE_FONT_SIZE.subhead,
  },
  notesInput: {
    height: APPOINTMENT_SHEET.notesHeight,
    minHeight: APPOINTMENT_SHEET.notesHeight,
    paddingTop: SPACING.card,
    textAlignVertical: "top",
  },
  footer: {
    paddingHorizontal: SPACING.card,
    paddingTop: SPACING.card,
  },
  saveButton: {
    height: APPOINTMENT_SHEET.saveHeight,
    borderRadius: RADIUS.button,
    alignItems: "center",
    justifyContent: "center",
  },
  saveLabel: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
  },
  cancelButton: {
    marginTop: SPACING.card,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelLabel: {
    fontSize: FLARE_FONT_SIZE.subhead,
  },
});
