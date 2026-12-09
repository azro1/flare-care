import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { APPOINTMENT_SHEET, FLARE_FONT_FAMILY, FLARE_FONT_SIZE } from "../lib/layoutConstants";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { SLATE_SAGE, TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";

/** Shared by primary/secondary buttons and appearance toggles on Settings. */
export const FLARE_BUTTON_BORDER_RADIUS = RADIUS.button;
export const FLARE_BUTTON_MIN_HEIGHT = APPOINTMENT_SHEET.saveHeight;
/** Dialog actions. Shorter than a page CTA so the label isn't floating in a 54-tall pill. */
export const FLARE_BUTTON_DIALOG_MIN_HEIGHT = 40;
export const FLARE_BUTTON_PADDING_H = 12;
/** Label size for all primary/secondary CTAs — 16 (`navTitle`), not body 14. */
export const FLARE_BUTTON_FONT_SIZE = TYPOGRAPHY.fontSize.cardTitle;

/**
 * Entry / orientation CTAs (welcome, auth, wizard landings).
 * Same type scale and height as `PrimaryButton` — full-bleed width for stacked entry layouts.
 */
export const FLARE_ENTRY_BUTTON_BORDER_RADIUS = FLARE_BUTTON_BORDER_RADIUS;
export const FLARE_ENTRY_BUTTON_MIN_HEIGHT = FLARE_BUTTON_MIN_HEIGHT;
export const FLARE_ENTRY_BUTTON_PADDING_H = FLARE_BUTTON_PADDING_H;
export const FLARE_ENTRY_BUTTON_FONT_SIZE = FLARE_BUTTON_FONT_SIZE;

export const flareButtonStyles = StyleSheet.create({
  button: {
    borderRadius: FLARE_BUTTON_BORDER_RADIUS,
    minHeight: FLARE_BUTTON_MIN_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: FLARE_BUTTON_PADDING_H,
    marginTop: 6,
  },
  buttonText: { fontFamily: TYPOGRAPHY.fontFamily.semibold, fontSize: 15 },
  entryButton: {
    borderRadius: FLARE_ENTRY_BUTTON_BORDER_RADIUS,
    minHeight: FLARE_ENTRY_BUTTON_MIN_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: FLARE_ENTRY_BUTTON_PADDING_H,
    marginTop: 6,
    alignSelf: "stretch",
    width: "100%",
  },
  entryButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 15,
  },
  buttonSecondary: {
    borderRadius: FLARE_BUTTON_BORDER_RADIUS,
    minHeight: FLARE_BUTTON_MIN_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: FLARE_BUTTON_PADDING_H,
    marginTop: 6,
  },
  buttonSecondaryContent: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  buttonSecondaryText: { fontFamily: TYPOGRAPHY.fontFamily.semibold, fontSize: 15 },
});

/** Optional denser label (14) — height stays `FLARE_BUTTON_MIN_HEIGHT`. */

export function PrimaryButton({
  title,
  onPress,
  disabled,
  loading,
  fitContent,
  variant,
  leftIcon,
  noTopMargin,
  compact,
  labelSize,
  labelFontFamily,
  roomy,
  dialog,
  evenPadding,
  minHeight,
  matchPagePrimary,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** Width follows label + padding instead of stretching full row. */
  fitContent?: boolean;
  variant?: "default" | "onPrimary" | "destructive" | "danger";
  leftIcon?: React.ReactNode;
  /** Use when parent layout already sets spacing above the button (e.g. confirm modals). */
  noTopMargin?: boolean;
  /** Keep label at 14 while using shared button height (e.g. auth landing). */
  compact?: boolean;
  /** Label size for this button. Shared buttons stay at 15. */
  labelSize?: number;
  /** Label face for this button. Shared buttons stay semibold. */
  labelFontFamily?: string;
  /** Extra horizontal padding inside the button. */
  roomy?: boolean;
  /** Shared side padding on all four sides, instead of the tall fixed height. */
  evenPadding?: boolean;
  /** Floor for the button height. Wins over the even-padding reset. */
  minHeight?: number;
  /** Confirm and notice modals. 40 tall, not the 54 page CTA. */
  dialog?: boolean;
  /** Dark mode uses the page primary fill and label, same as Start now and Add appointment. */
  matchPagePrimary?: boolean;
}) {
  const c = useFlareColors();
  const onPrimary = variant === "onPrimary";
  const destructive = variant === "destructive";
  const danger = variant === "danger";
  const inactive = disabled || loading;
  const labelOnFill = danger ? c.white : c.onCta;
  const spinnerColor = onPrimary ? (inactive ? c.primaryHover : c.primary) : inactive ? c.primaryHover : labelOnFill;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      hitSlop={dialog ? { top: 4, bottom: 4 } : undefined}
      style={[
        flareButtonStyles.button,
        dialog ? { minHeight: FLARE_BUTTON_DIALOG_MIN_HEIGHT } : null,
        roomy ? { paddingHorizontal: SPACING.xl } : null,
        evenPadding ? { padding: FLARE_BUTTON_PADDING_H, minHeight: 0 } : null,
        minHeight != null ? { minHeight } : null,
        noTopMargin ? { marginTop: 0 } : null,
        fitContent ? { alignSelf: "flex-start" } : null,
        onPrimary
          ? { backgroundColor: inactive ? "rgba(255,255,255,0.78)" : c.white }
          : danger
            ? { backgroundColor: c.destructiveFill, opacity: inactive ? 0.5 : 1 }
            : dialog
              ? {
                  backgroundColor: c.isDark
                    ? matchPagePrimary
                      ? SLATE_SAGE.accent
                      : TILE_CHIP.dark.circle
                    : TILE_CHIP.light.circle,
                  opacity: inactive ? 0.5 : 1,
                }
              : destructive
                ? { backgroundColor: c.cta, opacity: inactive ? 0.5 : 1 }
                : { backgroundColor: inactive ? c.primaryDisabledBg : c.cta },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <View style={flareButtonStyles.buttonSecondaryContent}>
          {leftIcon ? leftIcon : null}
          <Text
            style={[
              flareButtonStyles.buttonText,
              compact ? { fontSize: FLARE_FONT_SIZE.body } : null,
              labelSize != null ? { fontSize: labelSize } : null,
              labelFontFamily != null ? { fontFamily: labelFontFamily } : null,
              onPrimary
                ? { color: inactive ? c.primaryHover : c.primary }
                : dialog && !danger
                  ? {
                      color: c.isDark
                        ? matchPagePrimary
                          ? SLATE_SAGE.onAccent
                          : TILE_CHIP.dark.icon
                        : TILE_CHIP.light.icon,
                    }
                  : { color: inactive ? c.primaryHover : labelOnFill },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/**
 * Primary CTA for entry / orientation screens (welcome intro, auth, wizard landings).
 * Same label size/height as `PrimaryButton`; stretches full width for stacked entry layouts.
 */
export function EntryPrimaryButton({
  title,
  onPress,
  disabled,
  loading,
  variant,
  leftIcon,
  noTopMargin,
  /** Optional denser label (14) — default is the shared 16px CTA size. */
  compactLabel,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "default" | "onPrimary";
  leftIcon?: React.ReactNode;
  noTopMargin?: boolean;
  compactLabel?: boolean;
}) {
  const c = useFlareColors();
  const onPrimary = variant === "onPrimary";
  const inactive = disabled || loading;
  const spinnerColor = onPrimary ? (inactive ? c.primaryHover : c.primary) : inactive ? c.primaryHover : c.onCta;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={[
        flareButtonStyles.entryButton,
        noTopMargin ? { marginTop: 0 } : null,
        onPrimary
          ? { backgroundColor: inactive ? "rgba(255,255,255,0.78)" : c.white }
          : { backgroundColor: inactive ? c.primaryDisabledBg : c.cta },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <View style={flareButtonStyles.buttonSecondaryContent}>
          {leftIcon ? leftIcon : null}
          <Text
            style={[
              flareButtonStyles.entryButtonText,
              compactLabel ? { fontSize: FLARE_FONT_SIZE.body } : null,
              onPrimary
                ? { color: inactive ? c.primaryHover : c.primary }
                : { color: inactive ? c.primaryHover : c.onCta },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/** Secondary CTA matching `EntryPrimaryButton` scale (auth method / email / OTP stacks). */
export function EntrySecondaryButton({
  title,
  onPress,
  disabled,
  leftIcon,
  variant,
  noTopMargin,
  compactLabel,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  variant?: "default" | "onPrimary";
  noTopMargin?: boolean;
  compactLabel?: boolean;
}) {
  const c = useFlareColors();
  const onPrimary = variant === "onPrimary";
  const labelColor = onPrimary
    ? disabled
      ? "rgba(255,255,255,0.72)"
      : c.white
    : c.secondaryBtnText;
  const outline = onPrimary
    ? { borderWidth: 1, borderColor: "rgba(255,255,255,0.55)" }
    : { borderWidth: 1, borderColor: c.secondaryBtnBorder };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        flareButtonStyles.entryButton,
        noTopMargin ? { marginTop: 0 } : null,
        onPrimary
          ? {
              backgroundColor: disabled ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.12)",
              ...outline,
            }
          : {
              backgroundColor: c.secondaryBtnBg,
              ...outline,
            },
        !onPrimary && disabled ? { opacity: 0.55 } : null,
      ]}
    >
      <View style={flareButtonStyles.buttonSecondaryContent}>
        {leftIcon ? leftIcon : null}
        <Text
          style={[
            flareButtonStyles.entryButtonText,
            compactLabel ? { fontSize: FLARE_FONT_SIZE.body } : null,
            { color: labelColor },
          ]}
        >
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  onPress,
  disabled,
  leftIcon,
  variant,
  titleColor,
  softOutline,
  borderless,
  borderlessFill = "card",
  noTopMargin,
  compact,
  dialog,
  labelSize,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  variant?: "default" | "onPrimary";
  titleColor?: "default" | "primary" | "destructive";
  /** Lighter edge (e.g. dashboard Recent logs) — still bordered, not as heavy as default. */
  softOutline?: boolean;
  /** No border — e.g. Mark as taken vs filled Taken state. */
  borderless?: boolean;
  /** `borderless` fill — `card` on screen bg; `surfaceSubtle` inside a white card. */
  borderlessFill?: "card" | "surfaceSubtle";
  /** Use when parent layout already sets spacing above the button (e.g. confirm modals). */
  noTopMargin?: boolean;
  /** Keep label at 14 while using shared button height (e.g. auth landing). */
  compact?: boolean;
  /** Confirm and notice modals. 40 tall, not the 54 page CTA. */
  dialog?: boolean;
  /** Label size for this button. Shared buttons stay at 15. */
  labelSize?: number;
}) {
  const c = useFlareColors();
  const onPrimary = variant === "onPrimary";
  const labelColor = onPrimary
    ? disabled
      ? "rgba(255,255,255,0.72)"
      : c.white
    : titleColor === "primary"
      ? c.link
      : titleColor === "destructive"
        ? c.destructiveFill
        : dialog
          ? c.primary
          : c.secondaryBtnText;
  const outline = borderless
    ? null
    : onPrimary
      ? softOutline
        ? { borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.28)" }
        : { borderWidth: 1, borderColor: "rgba(255,255,255,0.55)" }
      : softOutline
        ? { borderWidth: StyleSheet.hairlineWidth, borderColor: c.cardBorder }
        : { borderWidth: 1, borderColor: c.secondaryBtnBorder };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={dialog ? { top: 4, bottom: 4 } : undefined}
      style={[
        flareButtonStyles.buttonSecondary,
        dialog ? { minHeight: FLARE_BUTTON_DIALOG_MIN_HEIGHT } : null,
        noTopMargin ? { marginTop: 0 } : null,
        onPrimary
          ? {
              backgroundColor: disabled ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.12)",
              ...(outline ?? null),
            }
          : dialog
            ? {
                backgroundColor: "transparent",
                borderWidth: 0,
              }
            : {
                backgroundColor: borderless
                  ? borderlessFill === "surfaceSubtle"
                    ? c.surfaceSubtle
                    : c.card
                  : c.secondaryBtnBg,
                ...(outline ?? null),
              },
        !onPrimary && disabled ? { opacity: 0.55 } : null,
      ]}
    >
      <View style={flareButtonStyles.buttonSecondaryContent}>
        {leftIcon ? leftIcon : null}
        <Text
          style={[
            flareButtonStyles.buttonSecondaryText,
            compact ? { fontSize: FLARE_FONT_SIZE.body } : null,
            labelSize != null ? { fontSize: labelSize } : null,
            { color: labelColor },
          ]}
        >
          {title}
        </Text>
      </View>
    </Pressable>
  );
}
