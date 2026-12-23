import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Keyboard,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Portal } from "../lib/overlayPortal";
import { useFlareColors } from "../theme";

const OPEN_MS = 280;
const CLOSE_MS = 200;
const DRAG_CLOSE_DISTANCE = 90;
const DRAG_CLOSE_VELOCITY = 0.8;

/**
 * Card-colored bottom sheet that slides up from the bottom over a dimmed backdrop.
 * Renders through the top-level `Portal` so it floats above the whole app. Dismiss via backdrop
 * tap or swipe-down. Content defines the height (capped at `maxHeightFraction` of the screen);
 * the sheet lifts above the keyboard when an input inside it is focused.
 */
export function SlideUpSheet({
  visible,
  onClose,
  children,
  maxHeightFraction = 0.9,
  /** When set, the sheet will not shrink below this fraction of the screen height. */
  minHeightFraction,
  /** When set, the sheet opens to this fraction of the screen height. */
  heightFraction,
  /** Drag up to this fraction. Drag down returns to `heightFraction`. */
  expandedHeightFraction,
  /** Sheet fill. Defaults to the card colour. */
  backgroundColor,
  /** Round only the top corners. */
  topRadius,
  /** Drag handle colour. Defaults to the card border colour. */
  grabberColor,
  /** Space above the drag handle. Defaults to 10. */
  grabberTopInset,
  /** Inset the sheet from the left/right screen edges (outside the card). */
  sideInset = 0,
  /** Inset the sheet from the bottom screen edge (outside the card). */
  bottomInset = 0,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxHeightFraction?: number;
  minHeightFraction?: number;
  heightFraction?: number;
  expandedHeightFraction?: number;
  backgroundColor?: string;
  topRadius?: number;
  grabberColor?: string;
  grabberTopInset?: number;
  sideInset?: number;
  bottomInset?: number;
}) {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();

  const [mounted, setMounted] = useState(visible);
  const mountedRef = useRef(visible);
  const translateY = useRef(new Animated.Value(winH)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const keyboard = useRef(new Animated.Value(0)).current;
  const heightAnim = useRef(new Animated.Value(winH * (heightFraction ?? maxHeightFraction))).current;
  const expandedRef = useRef(false);
  const heightRef = useRef(winH * (heightFraction ?? maxHeightFraction));
  const dragMetrics = useRef({
    collapsedH: winH * (heightFraction ?? maxHeightFraction),
    expandedH: winH * (expandedHeightFraction ?? heightFraction ?? maxHeightFraction),
    expandable: expandedHeightFraction != null,
  });
  dragMetrics.current = {
    collapsedH: winH * (heightFraction ?? maxHeightFraction),
    expandedH: winH * (expandedHeightFraction ?? heightFraction ?? maxHeightFraction),
    expandable: expandedHeightFraction != null,
  };

  const animateOut = useRef((finished?: () => void) => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: winH,
        duration: CLOSE_MS,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(backdrop, { toValue: 0, duration: CLOSE_MS, useNativeDriver: false }),
    ]).start(({ finished: done }) => {
      if (done) finished?.();
    });
  }).current;

  useEffect(() => {
    if (visible) {
      mountedRef.current = true;
      setMounted(true);
      expandedRef.current = false;
      const startH = winH * (heightFraction ?? maxHeightFraction);
      heightRef.current = startH;
      heightAnim.setValue(startH);
      translateY.setValue(winH);
      backdrop.setValue(0);
      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 0,
            duration: OPEN_MS,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
          Animated.timing(backdrop, { toValue: 1, duration: OPEN_MS, useNativeDriver: false }),
        ]).start();
      });
      return;
    }
    if (!mountedRef.current) return;
    animateOut(() => {
      mountedRef.current = false;
      setMounted(false);
    });
  }, [visible, winH, heightFraction, maxHeightFraction, translateY, backdrop, heightAnim, animateOut]);

  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, (e) => {
      Animated.timing(keyboard, {
        toValue: e.endCoordinates?.height ?? 0,
        duration: Platform.OS === "ios" ? e.duration || 250 : 200,
        useNativeDriver: false,
      }).start();
    });
    const hideSub = Keyboard.addListener(hideEvt, (e) => {
      Animated.timing(keyboard, {
        toValue: 0,
        duration: Platform.OS === "ios" ? (e as { duration?: number }).duration || 250 : 200,
        useNativeDriver: false,
      }).start();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboard]);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_evt, g) => {
        const { collapsedH, expandedH, expandable } = dragMetrics.current;
        if (!expandable) {
          if (g.dy > 0) translateY.setValue(g.dy);
          return;
        }
        const base = expandedRef.current ? expandedH : collapsedH;
        const next = base - g.dy;
        if (next < collapsedH) {
          heightAnim.setValue(collapsedH);
          heightRef.current = collapsedH;
          translateY.setValue(collapsedH - next);
          return;
        }
        translateY.setValue(0);
        const clamped = Math.min(expandedH, next);
        heightAnim.setValue(clamped);
        heightRef.current = clamped;
      },
      onPanResponderRelease: (_evt, g) => {
        const { collapsedH, expandedH, expandable } = dragMetrics.current;
        if (!expandable) {
          if (g.dy > DRAG_CLOSE_DISTANCE || g.vy > DRAG_CLOSE_VELOCITY) {
            onClose();
            return;
          }
          Animated.spring(translateY, { toValue: 0, useNativeDriver: false, bounciness: 0 }).start();
          return;
        }
        const mid = (collapsedH + expandedH) / 2;
        const expand = g.vy < -DRAG_CLOSE_VELOCITY || (g.vy < DRAG_CLOSE_VELOCITY && heightRef.current > mid);
        if (expand) {
          expandedRef.current = true;
          translateY.setValue(0);
          heightRef.current = expandedH;
          Animated.spring(heightAnim, { toValue: expandedH, useNativeDriver: false, bounciness: 0 }).start();
          return;
        }
        if (expandedRef.current || heightRef.current > collapsedH + 8) {
          expandedRef.current = false;
          translateY.setValue(0);
          heightRef.current = collapsedH;
          Animated.spring(heightAnim, { toValue: collapsedH, useNativeDriver: false, bounciness: 0 }).start();
          return;
        }
        if (g.dy > DRAG_CLOSE_DISTANCE || g.vy > DRAG_CLOSE_VELOCITY) {
          onClose();
          return;
        }
        translateY.setValue(0);
        heightRef.current = collapsedH;
        Animated.spring(heightAnim, { toValue: collapsedH, useNativeDriver: false, bounciness: 0 }).start();
      },
    }),
  ).current;

  if (!mounted) return null;

  const composedTranslate = Animated.subtract(translateY, keyboard);
  const floating = sideInset > 0 || bottomInset > 0;
  const sheetHeight = expandedHeightFraction != null
    ? heightAnim
    : heightFraction
      ? winH * heightFraction
      : undefined;

  return (
    <Portal>
      <View style={StyleSheet.absoluteFillObject}>
        <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: c.modalBackdrop, opacity: backdrop }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={onClose} style={StyleSheet.absoluteFillObject} />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheet,
            {
              backgroundColor: backgroundColor ?? c.card,
              maxHeight: winH * (expandedHeightFraction ?? heightFraction ?? maxHeightFraction),
              ...(minHeightFraction != null ? { minHeight: winH * minHeightFraction } : null),
              ...(sheetHeight != null ? { height: sheetHeight } : null),
              paddingBottom: Math.max(insets.bottom, 24),
              left: sideInset,
              right: sideInset,
              bottom: bottomInset,
              borderTopLeftRadius: topRadius ?? (floating ? 22 : 0),
              borderTopRightRadius: topRadius ?? (floating ? 22 : 0),
              borderBottomLeftRadius: floating ? 22 : 0,
              borderBottomRightRadius: floating ? 22 : 0,
              transform: [{ translateY: composedTranslate }],
            },
          ]}
        >
          <View style={[styles.grabberWrap, grabberTopInset != null ? { paddingTop: grabberTopInset } : null]} {...pan.panHandlers}>
            <View style={[styles.grabber, { backgroundColor: grabberColor ?? c.cardBorder }]} />
          </View>
          {children}
        </Animated.View>
      </View>
    </Portal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    overflow: "hidden",
    zIndex: 10000,
    elevation: 10000,
  },
  grabberWrap: { alignItems: "center", paddingTop: 10, paddingBottom: 8 },
  grabber: { width: 40, height: 4, borderRadius: 2 },
});
