import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import {
  TRACKER_THUMB_FAB_SIZE,
  trackerThumbFabBottom,
  trackerThumbFabInsetRight,
  trackerThumbFabScrollPadding,
} from "../lib/layoutConstants";
import { useFlareColors } from "../theme";

export function useTrackerThumbFabLayout(tabBarClearance = 0) {
  const insets = useSafeAreaInsets();
  const fabBottom = trackerThumbFabBottom(insets.bottom, { tabBarClearance });
  const fabInsetRight = trackerThumbFabInsetRight(insets.right);
  const scrollBottomPad = trackerThumbFabScrollPadding(fabBottom);
  return { fabBottom, fabInsetRight, scrollBottomPad };
}

/**
 * Thumb-reach + on tracker hubs. Sits on the shared thumb position as soon as the screen is shown.
 */
export function TrackerThumbFab({
  accessibilityLabel,
  onPress,
  tabBarClearance = 0,
  bottom,
  right,
}: {
  accessibilityLabel: string;
  onPress: () => void;
  tabBarClearance?: number;
  /** Screen-bottom offset. Omit to keep the shared thumb position. */
  bottom?: number;
  /** Screen-right offset. Omit to keep the shared thumb position. */
  right?: number;
}) {
  const c = useFlareColors();
  const layout = useTrackerThumbFabLayout(tabBarClearance);
  const fabBottom = bottom ?? layout.fabBottom;
  const fabInsetRight = right ?? layout.fabInsetRight;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.fabWrap,
        {
          bottom: fabBottom,
          right: fabInsetRight,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: c.cta,
            opacity: pressed ? 0.92 : 1,
            ...Platform.select({
              ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: c.isDark ? 0.35 : 0.18,
                shadowRadius: 8,
              },
              android: { elevation: 6 },
            }),
          },
        ]}
      >
        <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.add} size={30} color={c.onCta} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fabWrap: {
    position: "absolute",
    zIndex: 21,
  },
  fab: {
    width: TRACKER_THUMB_FAB_SIZE,
    height: TRACKER_THUMB_FAB_SIZE,
    borderRadius: TRACKER_THUMB_FAB_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
