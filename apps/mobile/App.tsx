import "react-native-gesture-handler";
import { Image as ExpoImage } from "expo-image";
import { Brain, Cigarette, Gauge, PillBottle, RefreshCw, Tablets, Wine } from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import Constants from "expo-constants";
import { makeRedirectUri } from "expo-auth-session";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useFonts } from "expo-font";
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import { Nunito_400Regular, Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold } from "@expo-google-fonts/nunito";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path, Rect } from "react-native-svg";
import {
  NavigationContainer,
  useFocusEffect,
  useNavigation,
  useNavigationContainerRef,
  useRoute,
  type NavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  Animated,
  Appearance,
  AppState,
  Easing,
  Image,
  InteractionManager,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  DeviceEventEmitter,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TextInput,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import { SLATE_SAGE, SLATE_SAGE_LIGHT, TILE_CHIP } from "./lib/slateSage";
import { todayMaterial3 } from "./lib/todayMaterial3";
import { ScrollView } from "./lib/scrollViews";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, initialWindowMetrics, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FLARE_BUTTON_BORDER_RADIUS,
  FLARE_BUTTON_MIN_HEIGHT,
  FLARE_BUTTON_PADDING_H,
  PrimaryButton,
  SecondaryButton,
} from "./components/FlareButton";
import { HydrationProgressRing } from "./components/HydrationProgressRing";
import { HydrationStepper } from "./components/HydrationStepper";
import { HydrationTargetSheet } from "./components/HydrationTargetSheet";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "./components/FormSheet";
import DateTimePicker from "@react-native-community/datetimepicker";
import { InstructionScreenShell } from "./components/InstructionScreenShell";
import { flareFieldErrorStyle, FlareTextInput, LabeledInput, flareInputStyles } from "./components/FlareInput";
import { flareCardSectionStyles, FlareScreenSectionTitle } from "./components/FlareScreenSectionTitle";
import { HeaderOverflowMenu } from "./components/HeaderOverflowMenu";
import { SuccessNoticeScreen } from "./components/SuccessNoticeScreen";
import { ConfirmModal } from "./components/ConfirmModal";
import { FlareAlertHost, showFlareAlert } from "./components/FlareAlertHost";
import { OverlayOutlet } from "./lib/overlayPortal";
import { BiometricLockScreen } from "./components/BiometricLockScreen";
import {
  authenticate,
  biometricTypeLabel,
  hydrateBioLockCacheFromStorage,
  isAppLockExternalUiActive,
  isBiometricAvailable,
  loadBioLockSnapshot,
  peekBioLockSnapshot,
  readLockEnabled,
  setLockEnabled,
} from "./lib/biometricLock";
import { clearRememberedSession, readRememberedSession, rememberSession } from "./lib/rememberedSession";
import { readAuthLegalAccepted, setAuthLegalAccepted } from "./lib/authLegalAcceptance";
import { AuroraBackground } from "./components/AuroraBackground";
import { CollapsingTitleScrollScreen } from "./components/CollapsingTitleScrollScreen";
import { Card, cardSurfaceStyle } from "./components/MidnightLagoonCard";
import { TrayRow } from "./components/MidnightLagoonTray";
import { MidnightLagoonLogList } from "./components/MidnightLagoonLogList";
import { SectionLabel } from "./components/MidnightLagoonSectionLabel";
import { FlareThemeProvider, useFlareColors, useFlareTheme } from "./theme";
import { DIMENSIONS, OPACITY, RADIUS, SPACING, TYPOGRAPHY, smallTextTracking } from "./designTokens";
import { Brown_separator } from "./lib/brown_separator";
import { type as textRoles } from "./theme/typography";
import { formatUkDate, formatUkDateShort, formatUkGreetingDate } from "./lib/formatUkDate";
import { formatUkTimeFromOccurred, todayYmd } from "./lib/bowelMovementShared";
import { handleListExpansionNavigationRouteChange } from "./lib/listExpansionNavigation";
import { prefetchHubListCaches } from "./lib/prefetchHubListCaches";
import { ListSelectionChromeProvider, useListSelectionChrome } from "./lib/listSelectionChrome";
import { useLogListSelection } from "./lib/useLogListSelection";
import { useDeferredListLoading } from "./lib/useDeferredListLoading";
import { TRACK_MEDICATIONS_ICON } from "./lib/medicationFeatureIcons";
import {
  FLARE_CHROME_LUCIDE,
  FLARE_FEATURE_LUCIDE,
  FLARE_TAB_LUCIDE,
  FLARE_WEATHER_LUCIDE,
  FlareLucideIcon,
  owmIconIdToLucide,
  type LucideIcon,
} from "./lib/flareLucideIcons";
import { fetchMedicationsForUser } from "./lib/medicationShared";
import { recordRecentActivityEvent } from "./lib/recentActivityEvents";
import {
  NUTRITION_CATEGORIES,
  NUTRITION_GUIDE_INTRO,
  NUTRITION_GUIDE_NOTE,
  NUTRITION_HELPFUL_TIPS,
  NUTRITION_IBD_AVOID_FLARE,
  NUTRITION_IBD_CAREFUL,
  NUTRITION_IBD_SAFE,
  NUTRITION_QUICK_TIPS,
} from "./lib/nutritionGuideCopy";
import {
  IBD_AT_WORK_INTRO,
  IBD_AT_WORK_NOTE,
  IBD_AT_WORK_TOPICS,
} from "./lib/ibdAtWorkCopy";
import {
  HYDRATION_TARGET,
  fetchHydrationTarget,
  getHydrationGlassesSnapshot,
  getHydrationTargetSnapshot,
  hasHydrationTargetSnapshot,
  saveHydrationReset,
  saveHydrationTarget,
  setHydrationGlassesSnapshot,
} from "./lib/hydrationShared";
import { EMPTY_ACTIVITY_INSIGHT } from "./lib/activityInsights";
import {
  bottomTabBarHeight,
  TAB_BAR,
  ACCOUNT_LIST_ROW_PADDING,
  CARD_INNER_PADDING,
  TRAY_ROW_PADDING_H,
  TRAY_ROW_PADDING_Y,
  bottomTabBarScrollInset,
  FLARE_FONT_FAMILY,
  FLARE_FONT_SIZE,
  FLARE_CAPTION_HINT,
  FLARE_INLINE_ACTION_LINK,
  FLARE_LINE_HEIGHT,
  HELP_NAV_LINK_LABEL,
  HELP_NAV_LINK_PRESS,
  HOME_FEATURE_TILE_ICON_SIZE,
  HOME_TILE_GAP,
  DASHBOARD_SHELF_AFTER_CARD,
  DASHBOARD_SHELF_TITLE_BLOCK,
  STACKED_LINE_GAP,
  SCREEN_EDGE_PADDING,
  FULL_WIDTH_CTA_EDGE_PADDING,
  LANDING_CTA_SIDE_PAD,
  LANDING_BUTTON_LABEL_SIZE,
  NAV_ROW_CHEVRON_SIZE,
  HEADER_CHROME_ICON_SIZE,
  CONFIRM_MODAL_STACK_GAP,
  CONFIRM_MODAL_ACTIONS_GAP,
  SECTION_TITLE_MARGIN_BOTTOM,
  SECTION_TITLE_MARGIN_BOTTOM_PRIORITIES,
  SECTION_TITLE_MARGIN_TOP,
  PLAIN_GREETING_CARD,
  WIZARD_LANDING_BELOW_SAFE_TOP,
  WIZARD_LANDING_BLOCK_PADDING_BOTTOM,
  wizardLandingMinHeight,
  TRACK_TILES,
  APPOINTMENT_DETAIL,
  LOG_ENTRY_CARD,
  REVIEW_LOG_CARD,
} from "./lib/layoutConstants";
import { LAUNCH_SPLASH } from "./lib/launchSplash";
import {
  formatOtpCountdown,
  OTP_MAX_RESENDS,
  otpRemainingSeconds,
  otpResendErrorMessage,
  otpVerifyErrorMessage,
} from "./lib/otpAuth";
import { LegalDocumentView, type LegalDocumentKind } from "./components/LegalDocumentView";
import { NumberedAccordion } from "./components/NumberedAccordion";
import {
  LogHistoryList,
  LogHistoryPreviewList,
  LogHistoryListLoading,
  LogHistoryListQuietPlaceholder,
  LogHistoryCard,
  LogHistoryEmptyState,
  buildBrowseLogRowItem,
  logHistoryCardStyles,
  logHistoryListStyles,
} from "./components/LogHistoryList";
import { DetailNotesBody } from "./components/MidnightLagoonDetailSection";
import { formatAddedAtHeader } from "./lib/logDisplay";
import { LogDetailHeroHeader } from "./components/LogDetailHeroHeader";
import { useWizardLogHistory } from "./lib/wizardLogHistory";
import { openAppNotificationSettings } from "./lib/openAppNotificationSettings";
import { hydrateCareCardCache } from "./lib/careCardCache";
import { hydrateTodayStillCache } from "./lib/todayStillCache";
import {
  clearCachedReminderStatus,
  getCachedReminderStatus,
  hydrateReminderStatusCache,
  setCachedReminderStatus,
} from "./lib/reminderStatusCache";
import {
  REMINDERS_READY_BODY,
  REMINDERS_READY_NONE,
  REMINDERS_SETUP_INTRO_OFF,
} from "./lib/reminderSetupCopy";
import { clearLocalSupabaseSession, supabase, TABLES } from "./lib/supabase";
import { fetchWeatherMeta } from "./lib/weatherShared";
import {
  dashboardSnapshotByUserId,
  dedupeNewsItems,
  EMPTY_TODAY_SUMMARY,
  invalidateDashboardSnapshot,
  logsHubPreviewByUserId,
  setLogsHubPreview,
  type DashboardNewsItem,
  type DashboardSnapshot,
  type DashboardTodaySummary,
} from "./lib/dashboardSnapshotCache";
import {
  DASHBOARD_NEWS_HOME_SHELF_MAX,
  DASHBOARD_NEWS_SHELF_PEEK,
  dashboardNewsShelfCardWidth,
  mapNewsItems,
  newsApiBase,
  SHOW_DASHBOARD_NEWS,
} from "./lib/newsShared";
import {
  clearNewUserIntroState,
  isNewAuthUser,
  markNewUserIntroDismissed,
  resolveNewUserIntroPending,
} from "./lib/newUserIntro";
import { markNewAccountInstructionTipsEligible } from "./lib/newAccountInstructionTips";
import { NewUserIntroScreen } from "./components/NewUserIntroScreen";
/** Bowel UI lives in `screens/BowelScreen.tsx` — do not re-declare `BowelScreen` in this file. */
import { BristolGuideScreen } from "./screens/BristolGuideScreen";
import { BowelLogDetailScreen } from "./screens/BowelLogDetailScreen";
import { BowelScreen } from "./screens/BowelScreen";
import { MedicationDetailScreen } from "./screens/MedicationDetailScreen";
import { MedicationsScreen } from "./screens/MedicationsScreen";
import { WeightLogDetailScreen } from "./screens/WeightLogDetailScreen";
import { WeightScreen } from "./screens/WeightScreen";
import { TodayScreen } from "./screens/TodayScreen";
import { TrackScreen } from "./screens/TrackScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { ActivityScreen } from "./screens/ActivityScreen";
import { CareScreen } from "./screens/CareScreen";
import { MeScreen } from "./screens/MeScreen";
import { OutputLogDetailScreen } from "./screens/OutputLogDetailScreen";
import { OutputScreen } from "./screens/OutputScreen";
import { IntakeLogDetailScreen } from "./screens/IntakeLogDetailScreen";
import { IntakeScreen } from "./screens/IntakeScreen";
import { TrendsScreen } from "./screens/TrendsScreen";
import { WellbeingScreen } from "./screens/WellbeingScreen";
import { WellbeingLogDetailScreen } from "./screens/WellbeingLogDetailScreen";
import { WellbeingWizardScreen } from "./screens/WellbeingWizardScreen";
import { LatestNewsScreen } from "./screens/LatestNewsScreen";
import { InfoHintButton } from "./components/InfoHintButton";
import { clearAllHubTipsDismissed } from "./lib/hubTipDismiss";
import { AppointmentBriefChangesScreen } from "./screens/appointments/summary/AppointmentBriefChangesScreen";
import { AppointmentBriefCustomRangeScreen } from "./screens/appointments/summary/AppointmentBriefCustomRangeScreen";
import { AppointmentBriefHealthScreen } from "./screens/appointments/summary/AppointmentBriefHealthScreen";
import { AppointmentBriefNextScreen } from "./screens/appointments/summary/AppointmentBriefNextScreen";
import { AppointmentBriefResultScreen } from "./screens/appointments/summary/AppointmentBriefResultScreen";
import { AppointmentBriefScreen } from "./screens/appointments/summary/AppointmentBriefScreen";
import { AppointmentDetailScreen } from "./screens/appointments/detail/AppointmentDetailScreen";
import { AppointmentsPastScreen } from "./screens/appointments/list/AppointmentsPastScreen";
import { AppointmentsScreen } from "./screens/appointments/AppointmentsScreen";
import { MedicalSuppliesScreen } from "./screens/MedicalSuppliesScreen";
import { MedicalSupplyOrderScreen } from "./screens/MedicalSupplyOrderScreen";
import { MedicalSupplyRequestScreen } from "./screens/MedicalSupplyRequestScreen";
import { MedicalSuppliesSetupRoute } from "./screens/MedicalSuppliesSetupScreen";
import { OutAboutScreen } from "./screens/OutAboutScreen";
import { GoingOutScreen } from "./screens/GoingOutScreen";
import { FindToiletScreen } from "./screens/FindToiletScreen";
import { MyIbdCardRedesignScreen } from "./screens/MyIbdCardRedesignScreen";
import { MyToolsScreen } from "./screens/MyToolsScreen";
import { MY_TOOLS_HINT } from "./lib/myToolsShared";
import {
  clearMedicationNotificationsForUser,
  ensureLocalReminderNotificationsReady,
  getLocalReminderScheduledCount,
  rescheduleLocalRemindersIfGranted,
} from "./lib/medicationNotifications";
import {
  consumeReminderNotificationResponse,
  markReminderNotificationResponseHandled,
  navigateFromReminderNotification,
  wasReminderNotificationResponseHandled,
} from "./lib/reminderNotificationNavigation";
import { MedicationTrackingWizardScreen } from "./screens/MedicationTrackingWizardScreen";
import { SymptomLogWizardScreen } from "./screens/SymptomLogWizardScreen";

WebBrowser.maybeCompleteAuthSession();
let Notifications: any = null;
let Device: any = null;
try {
  const isExpoGo = Constants.appOwnership === "expo";
  if (!isExpoGo) {
    Notifications = require("expo-notifications");
    Device = require("expo-device");
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    void ensureLocalReminderNotificationsReady();
  }
} catch {
  // Expo Go on Android SDK53+ does not support remote push API.
}

/** Olive pulse. Light pages and dark pages. Same 436×237 frame. */
const COCOA_PULSE = require("./assets/putty logo/new olive pallette & assets/putty icons/icon-light.png");
const SAND_PULSE = require("./assets/putty logo/new olive pallette & assets/putty icons/icon-dark.png");
function pulseLogo(isDark: boolean) {
  return isDark ? SAND_PULSE : COCOA_PULSE;
}
/**
 * Decode the mark before any screen paints it. expo-image loads the bitmap after the first
 * frame, so the wordmark was showing and the logo popped in a moment later.
 */
const pulseLogoLoaded = Promise.all([
  ExpoImage.loadAsync(COCOA_PULSE),
  ExpoImage.loadAsync(SAND_PULSE),
]).then(
  () => undefined,
  () => undefined,
);
/** pulse.png is 436×237. The slot stays 80 tall and the width follows the file. */
const PULSE_FILE = { width: 436, height: 237 } as const;
const PULSE_WAVE_DP = 80;
const PULSE_WAVE_SCALE = PULSE_WAVE_DP / PULSE_FILE.height;

/** Landing titles are Fredoka. Landing body is Nunito. Landing buttons are Nunito 600. */
const LANDING_TITLE_FONT = "Fredoka_600SemiBold";
const LANDING_BODY_FONT = "Nunito_400Regular";
const LANDING_BUTTON_FONT = "Nunito_600SemiBold";
const OFF_LANDING = {
  titleSize: 36,
  taglineSize: 18,
  buttonHeight: 56,
  radius: 16,
  side: 24,
  icon: 22,
  buttonLabel: LANDING_BUTTON_LABEL_SIZE,
  termsSize: 12.5,
} as const;

function BrandMascot({ style }: { style?: StyleProp<ViewStyle> }) {
  const { isDark } = useFlareColors();
  return (
    <View style={[styles.offLogoSlot, style]}>
      <ExpoImage
        pointerEvents="none"
        source={pulseLogo(isDark)}
        accessibilityElementsHidden
        importantForAccessibility="no"
        contentFit="fill"
        transition={0}
        priority="high"
        cachePolicy="memory-disk"
        style={styles.offLogo}
      />
    </View>
  );
}

type SessionUser = {
  id: string;
  email?: string | null;
  displayName?: string | null;
  accountCreatedAt?: string | null;
  signInMethodLabel?: string | null;
};

const AUTH_PROVIDER_LABELS: Record<string, string> = {
  google: "Google",
  apple: "Apple",
  email: "Email OTP",
};

function signInMethodLabelFromAuthUser(u: {
  identities?: { provider: string }[] | null;
  app_metadata?: Record<string, unknown> | null;
}): string | null {
  const providers = new Set((u.identities ?? []).map((i) => i.provider).filter(Boolean));
  const legacy = typeof u.app_metadata?.provider === "string" ? u.app_metadata.provider : null;
  if (legacy) providers.add(legacy);

  const ordered = ["google", "apple", "email"] as const;
  const labels = ordered.filter((p) => providers.has(p)).map((p) => AUTH_PROVIDER_LABELS[p]);
  if (labels.length) return labels.join(", ");

  const fallback = [...providers][0];
  return fallback ? fallback.charAt(0).toUpperCase() + fallback.slice(1) : null;
}

function sessionUserFromSupabaseAuthUser(u: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
  created_at?: string | null;
  identities?: { provider: string }[] | null;
  app_metadata?: Record<string, unknown> | null;
}): SessionUser {
  return {
    id: u.id,
    email: u.email ?? null,
    displayName: (u.user_metadata?.full_name as string | undefined) || (u.user_metadata?.name as string | undefined) || null,
    accountCreatedAt: u.created_at ?? null,
    signInMethodLabel: signInMethodLabelFromAuthUser(u),
  };
}

function profileDisplayName(user: SessionUser | null | undefined): string | null {
  const name = user?.displayName?.trim();
  return name || null;
}

function profileNeedsSetup(user: SessionUser): boolean {
  return !profileDisplayName(user);
}

function firstNameFromSessionUser(user: SessionUser): string {
  const name = profileDisplayName(user);
  if (!name) return "there";
  return name.split(/\s+/).filter(Boolean)[0] ?? "there";
}

function accountIdentityFirstLine(user: SessionUser): string {
  const first = firstNameFromSessionUser(user);
  return first === "there" ? "You" : first;
}

async function deleteUserLogRow(
  table: string,
  id: string,
  userId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!id) return { ok: false, message: "Missing entry id." };
  const { error } = await supabase.from(table).delete().eq("id", id).eq("user_id", userId);
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

async function deleteUserLogRows(
  table: string,
  ids: string[],
  userId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (ids.length === 0) return { ok: true };
  const { error } = await supabase.from(table).delete().eq("user_id", userId).in("id", ids);
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

function DetailDeleteHeaderButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Delete entry"
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={styles.headerDeleteButton}
    >
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={HEADER_CHROME_ICON_SIZE} color={c.text} />
    </Pressable>
  );
}

function SplashScreen() {
  const c = useFlareColors();
  const { appearanceHydrated } = useFlareTheme();
  const bootDark = Appearance.getColorScheme() === "dark";
  return (
    <View
      style={[
        styles.splashScreen,
        { backgroundColor: appearanceHydrated ? c.screenSolid : bootDark ? SLATE_SAGE.screen : SLATE_SAGE_LIGHT.screen },
      ]}
    />
  );
}

/** Light and dark launch pictures. The only in-app splash. */
function LaunchSplash() {
  const { appearancePreference, appearanceHydrated } = useFlareTheme();
  // The phone's night setting is only a guess. Showing the sand picture before the
  // saved light or dark setting is read flashes the wrong splash on reload.
  if (!appearanceHydrated) {
    const waiting = appearancePreference === "dark" ? LAUNCH_SPLASH.dark : LAUNCH_SPLASH.light;
    return <View style={[styles.splashScreen, { backgroundColor: waiting.background }]} />;
  }
  const splash = appearancePreference === "dark" ? LAUNCH_SPLASH.dark : LAUNCH_SPLASH.light;
  return (
    <View style={[styles.splashScreen, { backgroundColor: splash.background }]}>
      <Image
        source={splash.source}
        fadeDuration={0}
        style={{ width: LAUNCH_SPLASH.width, height: LAUNCH_SPLASH.height }}
        resizeMode="contain"
        accessibilityLabel="FlareCare"
      />
    </View>
  );
}

type SignOutReason = "logout" | "account_deleted";

const SIGN_OUT_COPY: Record<SignOutReason, { title: string; message: string }> = {
  logout: {
    title: "You've been logged out",
    message: "Your session has ended.",
  },
  account_deleted: {
    title: "Account deleted",
    message: "Your account and all your data have been permanently deleted.",
  },
};

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
      }),
    ]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

/** Best-effort Expo push token + server subscribe — local reminders do not depend on this. */
async function registerExpoPushTokenBestEffort(): Promise<void> {
  if (!Notifications) return;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const tokenResult = await withTimeout<{ data: string }>(
    projectId
      ? Notifications.getExpoPushTokenAsync({ projectId })
      : Notifications.getExpoPushTokenAsync(),
    15000,
    "Push token",
  );
  const pushToken = tokenResult.data;
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  const base = process.env.EXPO_PUBLIC_WEB_API_BASE_URL;
  if (accessToken && base) {
    const response = await withTimeout(
      fetch(`${base}/api/push/subscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          expo_push_token: pushToken,
          user_agent: `expo-${Platform.OS}`,
        }),
      }),
      10000,
      "Push subscribe",
    );
    if (!response.ok) {
      throw new Error(`Push subscribe failed (${response.status})`);
    }
  }
  await AsyncStorage.setItem("flarecare.pushToken", pushToken);
}

function AuthOtpCountdown({
  sentAt,
  color,
  onExpire,
  /** Keep the timer row mounted (e.g. while verifying) so the form doesn’t jump up. */
  freeze = false,
  style,
}: {
  sentAt: number;
  color: string;
  onExpire: () => void;
  freeze?: boolean;
  style?: StyleProp<TextStyle>;
}) {
  const [remaining, setRemaining] = useState(() => otpRemainingSeconds(sentAt, Date.now()));
  const expiredRef = useRef(false);

  useEffect(() => {
    expiredRef.current = false;
    const tick = () => {
      const next = otpRemainingSeconds(sentAt, Date.now());
      setRemaining(next);
      if (next <= 0 && !expiredRef.current && !freeze) {
        expiredRef.current = true;
        onExpire();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [sentAt, onExpire, freeze]);

  if (remaining <= 0 && !freeze) return null;
  return (
    <Text style={[styles.authOtpCountdown, style, { color }]}>
      Code expires in {formatOtpCountdown(Math.max(0, remaining))}
    </Text>
  );
}

/**
 * Fixed top inset for the auth content block (brand → CTAs) on Auth + Almost there.
 * Places the method stack slightly above vertical centre (optical balance above fingerprint).
 * Same offset on every step so the brand never jumps.
 */
const AUTH_METHOD_STACK_HEIGHT = 270;
const AUTH_BOTTOM_CLUSTER_RESERVE = 150;

function authLockupTopSpacer(windowHeight: number, topChrome: number): number {
  const usable = windowHeight - topChrome - AUTH_BOTTOM_CLUSTER_RESERVE;
  const targetCenter = usable * 0.42;
  const top = Math.round(targetCenter - AUTH_METHOD_STACK_HEIGHT / 2);
  return Math.max(40, top);
}

function OffEnvelope({ color }: { color: string }) {
  return (
    <Svg width={OFF_LANDING.icon} height={OFF_LANDING.icon} viewBox="0 0 24 24" fill="none">
      <Rect
        x={2.5}
        y={4.5}
        width={19}
        height={15}
        rx={3}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4 7.5 L12 13 L20 7.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function OffGoogleMark() {
  return (
    <Svg width={OFF_LANDING.icon} height={OFF_LANDING.icon} viewBox="0 0 48 48">
      <Path
        fill="#FBBC05"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <Path
        fill="#EA4335"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <Path
        fill="#34A853"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <Path
        fill="#4285F4"
        d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </Svg>
  );
}

function NewVisitorLanding({
  topInset,
  bottomInset,
  busy,
  onEmail,
  onGoogle,
  actions,
}: {
  topInset: number;
  bottomInset: number;
  busy: boolean;
  onEmail: () => void;
  onGoogle: () => void;
  /** Replaces the email and Google buttons. Logo, title, tagline, and terms stay. */
  actions?: React.ReactNode;
}) {
  const colors = useFlareColors();
  const page = colors.screenSolid;
  const titleColor = colors.text;
  const taglineColor = colors.textSecondary;
  const termsColor = colors.textSecondary;
  const linkColor = colors.link;
  const googleLabel = colors.text;

  return (
    <View style={[styles.offScreen, { backgroundColor: page, paddingTop: topInset }]}>
      <StatusBar style={colors.isDark ? "light" : "dark"} translucent backgroundColor="transparent" />
      <View style={styles.offBrand}>
        <View style={styles.offLogoSlot}>
          <ExpoImage
            source={pulseLogo(colors.isDark)}
            accessibilityElementsHidden
            importantForAccessibility="no"
            contentFit="fill"
            transition={0}
            priority="high"
            cachePolicy="memory-disk"
            style={styles.offLogo}
          />
        </View>
        <Text style={[styles.offTitle, { color: titleColor }]}>FlareCare</Text>
        <Text style={[styles.offTagline, { color: taglineColor }]}>
          {"Your Health. Your IBD.\nYour Control."}
        </Text>
      </View>
      <View style={[styles.offActions, { paddingBottom: 32 + bottomInset }]}>
        {actions ?? (
        <View style={styles.offButtons}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue with email"
          onPress={onEmail}
          disabled={busy}
          android_ripple={null}
          style={({ pressed }) => [
            styles.offButton,
            { backgroundColor: colors.cta },
            pressed || busy ? { opacity: 0.85 } : null,
          ]}
        >
          <OffEnvelope color={colors.onCta} />
          <Text style={[styles.offEmailLabel, { color: colors.onCta }]}>Continue with email</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          onPress={onGoogle}
          disabled={busy}
          android_ripple={null}
          style={({ pressed }) => [
            styles.offButton,
            { backgroundColor: colors.surfaceRaised },
            pressed || busy ? { opacity: 0.85 } : null,
          ]}
        >
          <OffGoogleMark />
          <Text style={[styles.offGoogleLabel, { color: googleLabel }]}>Continue with Google</Text>
        </Pressable>
        </View>
        )}
        <Text style={[styles.offTerms, { color: termsColor }]}>By continuing you agree to our</Text>
        <Text style={[styles.offTermsLine, { color: termsColor }]}>
          <Text style={[styles.offTermsLink, { color: linkColor }]}>Terms of Service</Text>
          {" and "}
          <Text style={[styles.offTermsLink, { color: linkColor }]}>Privacy Policy</Text>
          .
        </Text>
      </View>
    </View>
  );
}

/**
 * Return-visitor fingerprint sign-in. Spec: off-screens/return visitor with fingerprint/.
 * Subtitle uses the new-visitor landing body (offTagline). Email and Google stay in NewVisitorLanding.
 * Colours below are this screen’s spec values. They are not the shared theme tokens.
 */
const RETURN_VISITOR_TITLE_SIZE = 28;
const RETURN_VISITOR_CAPTION_SIZE = 15;
const RETURN_VISITOR_FINGERPRINT = 48;

function ReturnVisitorLanding({
  topInset,
  bottomInset,
  busy,
  onUnlock,
  onSignOut,
}: {
  topInset: number;
  bottomInset: number;
  busy: boolean;
  onUnlock: () => void;
  onSignOut: () => void;
}) {
  const colors = useFlareColors();
  const dark = colors.isDark;
  const page = dark ? "#13140D" : "#FDF9F3";
  const titleColor = dark ? "#E7E5D6" : "#1B1B16";
  const captionColor = dark ? "#CAC8B9" : "#464541";
  const fingerprintColor = dark ? "#C8C7AF" : "#5E5F48";

  return (
    <View style={[styles.offScreen, { backgroundColor: page, paddingTop: topInset }]}>
      <StatusBar style={dark ? "light" : "dark"} translucent backgroundColor="transparent" />
      <View style={styles.offBrand}>
        <BrandMascot />
        <Text style={[styles.returnVisitorTitle, { color: titleColor }]}>Welcome back</Text>
        <Text style={[styles.offTagline, { color: colors.textSecondary }]}>Unlock to continue.</Text>
      </View>
      <View style={[styles.returnVisitorActions, { paddingBottom: bottomInset }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Unlock with fingerprint"
          onPress={onUnlock}
          disabled={busy}
          collapsable={false}
          android_ripple={null}
          style={({ pressed }) => [
            styles.returnVisitorFingerprint,
            pressed || busy ? { opacity: 0.85 } : null,
          ]}
        >
          <FlareLucideIcon
            icon={FLARE_CHROME_LUCIDE.fingerprint}
            size={RETURN_VISITOR_FINGERPRINT}
            color={fingerprintColor}
          />
        </Pressable>
        <Text
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[styles.returnVisitorCaption, { color: captionColor }]}
        >
          Tap to unlock with fingerprint
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={onSignOut}
          disabled={busy}
          hitSlop={{ top: 17, bottom: 17, left: 16, right: 16 }}
          android_ripple={null}
          style={({ pressed }) => [
            styles.returnVisitorSignOut,
            pressed || busy ? { opacity: 0.85 } : null,
          ]}
        >
          <Text style={[styles.returnVisitorSignOutLabel, { color: captionColor }]}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

function AuthScreen({
  onSignedIn,
  onAuthBusy,
  onBeginSessionHandoff,
  onCancelSessionHandoff,
}: {
  /** Optional handoff skips the post-auth splash blink (intro already resolved). */
  onSignedIn: (
    u: SessionUser,
    handoff?: { newUserIntroPending: boolean; brandSplash?: boolean },
  ) => void;
  /** Hide login while OAuth completes after browser closes (avoids flash). */
  onAuthBusy?: (busy: boolean) => void;
  /** Ignore onAuthStateChange setUser until onSignedIn finishes (prevents splash blink). */
  onBeginSessionHandoff?: () => void;
  /** Clear handoff guard if sign-in aborts after the session was created. */
  onCancelSessionHandoff?: () => void;
}) {
  const cAuth = useFlareColors();
  const insets = useSafeAreaInsets();
  const [activeAuthAction, setActiveAuthAction] = useState<"email" | "code" | "google" | "resend" | null>(null);
  const [step, setStep] = useState<"method" | "email" | "code">("method");
  const [otpSentAt, setOtpSentAt] = useState<number | null>(null);
  const [otpResendCount, setOtpResendCount] = useState(0);
  /** Plain state — RHF Controller + parent 1s tick was fighting the TextInput. */
  const [otpCode, setOtpCode] = useState("");
  const [otpCodeError, setOtpCodeError] = useState<string | undefined>();
  const [otpExpired, setOtpExpired] = useState(false);
  const otpInputRef = useRef<TextInput>(null);
  const [legalAccepted, setLegalAccepted] = useState(false);
  /** false until we've read whether this install already agreed — avoids enabling CTAs too early. */
  const [legalHydrated, setLegalHydrated] = useState(false);
  /** True when email or Google opened the full-height sheet and Accept is still required. */
  const [legalGate, setLegalGate] = useState(false);
  /** Provider they tapped before the consent sheet — Accept continues that action. */
  const pendingAuthActionRef = useRef<"email" | "google" | null>(null);

  const emailSchema = useMemo(
    () =>
      yup.object({
        email: yup.string().required("Email is required").email("Enter a valid email"),
      }),
    [],
  );

  const {
    control: emailControl,
    handleSubmit: handleEmailSubmit,
    getValues: getEmailValues,
    formState: { errors: emailErrors },
  } = useForm<{ email: string }>({
    defaultValues: { email: "" },
    resolver: yupResolver(emailSchema),
    mode: "onSubmit",
  });

  const clearOtpSession = useCallback(() => {
    setOtpSentAt(null);
    setOtpResendCount(0);
    setOtpCode("");
    setOtpCodeError(undefined);
    setOtpExpired(false);
  }, []);

  const sendOtpToEmail = useCallback(async (email: string) => {
    const redirectTo = makeRedirectUri({ path: "auth/callback" });
    return supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
  }, []);

  const focusOtpInput = useCallback(() => {
    InteractionManager.runAfterInteractions(() => {
      otpInputRef.current?.focus();
    });
  }, []);

  const markOtpExpired = useCallback(() => setOtpExpired(true), []);

  const canResendOtp = otpExpired && otpResendCount < OTP_MAX_RESENDS && activeAuthAction === null;
  const resendLimitReached = otpExpired && otpResendCount >= OTP_MAX_RESENDS;

  const sendMagicLink = async ({ email }: { email: string }) => {
    setActiveAuthAction("email");
    const { error } = await sendOtpToEmail(email);
    setActiveAuthAction(null);
    if (error) {
      showFlareAlert("Sign in failed", otpResendErrorMessage(error.message));
      return;
    }
    setOtpResendCount(0);
    setOtpCode("");
    setOtpCodeError(undefined);
    setOtpExpired(false);
    setOtpSentAt(Date.now());
    setStep("code");
    showFlareAlert(
      "Check your email",
      "We've sent a 6-digit code to the email you entered. It may take a minute to arrive.",
      [{ text: "OK", onPress: focusOtpInput }],
    );
  };

  const resendOtpCode = async () => {
    if (!canResendOtp) return;
    const email = getEmailValues("email");
    if (!email) {
      showFlareAlert("Missing email", "Please enter your email first.");
      setStep("email");
      clearOtpSession();
      return;
    }
    setActiveAuthAction("resend");
    const { error } = await sendOtpToEmail(email);
    setActiveAuthAction(null);
    if (error) {
      showFlareAlert("Could not resend code", otpResendErrorMessage(error.message));
      return;
    }
    setOtpResendCount((n) => n + 1);
    setOtpCode("");
    setOtpCodeError(undefined);
    setOtpExpired(false);
    setOtpSentAt(Date.now());
    showFlareAlert("New code sent", "We've sent a new 6-digit code to your email.", [
      { text: "OK", onPress: focusOtpInput },
    ]);
  };

  const finishAuthAsSignedIn = useCallback(
    async (
      authUser: {
        id: string;
        email?: string | null;
        created_at?: string | null;
        user_metadata?: Record<string, unknown> | null;
        identities?: { provider: string }[] | null;
        app_metadata?: Record<string, unknown> | null;
      },
      opts?: { brandSplash?: boolean },
    ) => {
      await setAuthLegalAccepted(true);
      if (isNewAuthUser(authUser)) {
        await markNewAccountInstructionTipsEligible(authUser.id);
      }
      const sessionUser = sessionUserFromSupabaseAuthUser(authUser);
      // Resolve intro before leaving Auth so AppRoot can mount welcome after the brand beat.
      const newUserIntroPending = await resolveNewUserIntroPending(
        sessionUser.id,
        sessionUser.accountCreatedAt,
      );
      // Profile setup ("Almost there") is the next step — don't cover it with a brand fade.
      const needsProfileSetup = profileNeedsSetup(sessionUser);
      onSignedIn(sessionUser, {
        newUserIntroPending,
        // Fingerprint quick-unlock skips the celebratory splash (already on the auth landing).
        brandSplash: opts?.brandSplash !== false && !needsProfileSetup,
      });
    },
    [onSignedIn],
  );

  const verifyOtpCode = async () => {
    const trimmed = otpCode.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setOtpCodeError(trimmed ? "Code must be 6 digits" : "Code is required");
      return;
    }
    setOtpCodeError(undefined);
    const email = getEmailValues("email");
    if (!email) {
      showFlareAlert("Missing email", "Please enter your email first.");
      setStep("email");
      clearOtpSession();
      return;
    }
    setActiveAuthAction("code");
    onBeginSessionHandoff?.();
    otpInputRef.current?.blur();
    Keyboard.dismiss();
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: trimmed,
      type: "email",
    });
    if (error) {
      setActiveAuthAction(null);
      onCancelSessionHandoff?.();
      showFlareAlert("Code verification failed", otpVerifyErrorMessage(error.message));
      return;
    }
    // Keep code + timer on screen until Auth unmounts — clearing them mid-handoff jumps the layout up.
    const user = data.user;
    if (user) {
      try {
        await finishAuthAsSignedIn(user);
      } catch (e) {
        setActiveAuthAction(null);
        onCancelSessionHandoff?.();
        showFlareAlert(
          "Sign in failed",
          e instanceof Error ? e.message : "Something went wrong. Please try again.",
        );
      }
    } else {
      setActiveAuthAction(null);
      onCancelSessionHandoff?.();
    }
  };

  const signInGoogle = async () => {
    setActiveAuthAction("google");
    const redirectTo = makeRedirectUri({ path: "auth/callback" });
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error) {
      setActiveAuthAction(null);
      showFlareAlert("Google sign in failed", error.message);
      return;
    }
    if (!data?.url) {
      setActiveAuthAction(null);
      showFlareAlert("Google sign in failed", "Missing auth URL.");
      return;
    }
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo, {
      toolbarColor: cAuth.screen,
      secondaryToolbarColor: cAuth.card,
      controlsColor: cAuth.text,
    });
    if (result.type === "success" && result.url) {
      onAuthBusy?.(true);
      onBeginSessionHandoff?.();
      try {
        // Supabase may return either ?code=... or #access_token=...&refresh_token=...
        const parsedUrl = new URL(result.url);
        const queryCode = parsedUrl.searchParams.get("code");

        const hash = (parsedUrl.hash || "").replace(/^#/, "");
        const hashParams = new URLSearchParams(hash);
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (queryCode) {
          await supabase.auth.exchangeCodeForSession(queryCode);
        } else if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
        const { data: sessionData } = await supabase.auth.getSession();
        const sessionUser = sessionData.session?.user;
        if (sessionUser) {
          // Keep the brand cover up until handoff finishes, then postSignInSplash holds it.
          await finishAuthAsSignedIn(sessionUser);
          onAuthBusy?.(false);
        } else {
          onCancelSessionHandoff?.();
          onAuthBusy?.(false);
          showFlareAlert("Google sign in incomplete", "No session returned. Please try again.");
        }
      } catch (e) {
        onCancelSessionHandoff?.();
        onAuthBusy?.(false);
        showFlareAlert(
          "Google sign in failed",
          e instanceof Error ? e.message : "Something went wrong. Please try again.",
        );
      }
    }
    setActiveAuthAction(null);
  };

  /**
   * First visit: the terms sheet must be accepted before email or Google.
   * Closing the sheet does not accept. After Accept, the sheet never returns.
   */
  const beginAuthAction = (action: "email" | "google") => {
    if (!legalAccepted) {
      pendingAuthActionRef.current = action;
      setLegalGate(true);
      return;
    }
    if (action === "email") setStep("email");
    else void signInGoogle();
  };

  const closeLegalSheet = () => {
    setLegalGate(false);
    pendingAuthActionRef.current = null;
  };

  const acceptLegalAndContinue = () => {
    const pending = pendingAuthActionRef.current;
    pendingAuthActionRef.current = null;
    setLegalAccepted(true);
    setLegalGate(false);
    void setAuthLegalAccepted(true);
    if (pending === "email") setStep("email");
    else if (pending === "google") void signInGoogle();
  };

  // Bank-style quick login: if a remembered session exists and biometric unlock is on, show the
  // fingerprint control on landing. Do NOT auto-prompt — user taps when ready (e.g. after Sign in
  // from the logout notice).
  const [quickUnlock, setQuickUnlock] = useState<{ label: string } | null>(null);
  const [unlockBusy, setUnlockBusy] = useState(false);
  /** Hold first paint until legal + unlock checks finish — avoids title jump when fingerprint mounts. */
  const [landingReady, setLandingReady] = useState(false);
  /** Soft title motion for email / code only — never opacity-animate the TextInput block (blinks on Android/iOS). */
  const authTitleAnim = useRef(new Animated.Value(0)).current;
  /** Landing: stagger cascade — brand → tagline → buttons (slow). */
  const authBrandAnim = useRef(new Animated.Value(0)).current;
  const authTaglineAnim = useRef(new Animated.Value(0)).current;
  const authActionsAnim = useRef(new Animated.Value(0)).current;
  const authStepPrev = useRef(step);
  // Zero before this paint when entering email/code — otherwise one frame flashes at opacity 1.
  if (authStepPrev.current !== step && (step === "email" || step === "code")) {
    authTitleAnim.setValue(0);
  }

  const authCascadeMotion = useCallback((anim: Animated.Value) => {
    return {
      opacity: anim,
      transform: [
        {
          translateY: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [16, 0],
          }),
        },
      ],
    };
  }, []);

  const snapLandingCascadeVisible = useCallback(() => {
    authBrandAnim.stopAnimation();
    authTaglineAnim.stopAnimation();
    authActionsAnim.stopAnimation();
    authBrandAnim.setValue(1);
    authTaglineAnim.setValue(1);
    authActionsAnim.setValue(1);
  }, [authBrandAnim, authTaglineAnim, authActionsAnim]);

  const prepareAuthStepEntrance = useCallback(() => {
    authTitleAnim.stopAnimation();
    authTitleAnim.setValue(0);
  }, [authTitleAnim]);

  /** First landing only — do not re-cascade when returning from email (can leave CTAs at opacity 0). */
  useEffect(() => {
    if (!landingReady) return;
    authBrandAnim.setValue(0);
    authTaglineAnim.setValue(0);
    authActionsAnim.setValue(0);
    Animated.stagger(180, [
      Animated.timing(authBrandAnim, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(authTaglineAnim, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(authActionsAnim, {
        toValue: 1,
        duration: 560,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [landingReady, authBrandAnim, authTaglineAnim, authActionsAnim]);

  // useLayoutEffect: zero title opacity before paint; field/buttons stay static (no TextInput blink).
  useLayoutEffect(() => {
    if (authStepPrev.current === step) return;
    const prev = authStepPrev.current;
    authStepPrev.current = step;

    // Leave / return to landing: snap cascade fully on so CTAs never remount at opacity 0
    // (native-driver stagger + unmount mid-flight was hiding Email/Google).
    if (prev === "method" && step !== "method") {
      snapLandingCascadeVisible();
    }
    if (step === "method") {
      snapLandingCascadeVisible();
      return;
    }

    prepareAuthStepEntrance();
    Animated.timing(authTitleAnim, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [step, authTitleAnim, snapLandingCascadeVisible, prepareAuthStepEntrance]);

  const leaveQuickUnlock = useCallback(() => {
    void clearRememberedSession().then(() => setQuickUnlock(null));
  }, []);

  const runQuickUnlock = useCallback(async () => {
    const remembered = await readRememberedSession();
    if (!remembered) {
      setQuickUnlock(null);
      return;
    }
    setUnlockBusy(true);
    const ok = await authenticate("Unlock with fingerprint");
    if (!ok) {
      setUnlockBusy(false);
      return;
    }
    const { data, error } = await supabase.auth.refreshSession({ refresh_token: remembered.refreshToken });
    const sessionUser = data?.session?.user;
    if (error || !sessionUser) {
      await clearRememberedSession();
      setUnlockBusy(false);
      setQuickUnlock(null);
      showFlareAlert("Couldn't unlock", "Please sign in again to continue.");
      return;
    }
    onBeginSessionHandoff?.();
    onAuthBusy?.(true);
    try {
      await finishAuthAsSignedIn(sessionUser, { brandSplash: false });
    } catch {
      onCancelSessionHandoff?.();
    }
    onAuthBusy?.(false);
  }, [finishAuthAsSignedIn, onAuthBusy, onBeginSessionHandoff, onCancelSessionHandoff]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [accepted, remembered, available, enabled] = await Promise.all([
        readAuthLegalAccepted(),
        readRememberedSession(),
        isBiometricAvailable(),
        readLockEnabled(),
      ]);
      if (cancelled) return;
      const already = accepted || remembered != null;
      if (already && !accepted) {
        void setAuthLegalAccepted(true);
      }
      setLegalAccepted(already);
      setLegalHydrated(true);

      if (remembered && available && enabled) {
        const label = await biometricTypeLabel();
        if (cancelled) return;
        setQuickUnlock({ label });
      }
      if (!cancelled) setLandingReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const legalSheet = (
    <Modal
      visible={legalGate}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeLegalSheet}
    >
      <View style={[styles.legalModalRoot, { backgroundColor: cAuth.screen, paddingTop: insets.top }]}>
        <View style={styles.legalModalHeader}>
          <Text style={[styles.legalModalTitle, { color: cAuth.text }]}>Terms of Use</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={closeLegalSheet}
            hitSlop={12}
          >
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.close} size={HEADER_CHROME_ICON_SIZE} color={cAuth.text} />
          </Pressable>
        </View>
        <Brown_separator />
        <ScrollView
          style={styles.legalModalScroll}
          contentContainerStyle={[styles.legalModalScrollContent, { paddingBottom: Math.max(insets.bottom, 24) }]}
        >
          <LegalDocumentView kind="terms" />
          <Text style={[styles.legalModalTitle, { color: cAuth.text }]}>Privacy Policy</Text>
          <LegalDocumentView kind="privacy" />
          <PrimaryButton title="Accept" onPress={acceptLegalAndContinue} />
        </ScrollView>
      </View>
    </Modal>
  );

  const offTitleColor = cAuth.text;
  const offMuted = cAuth.textSecondary;
  const offLink = cAuth.link;
  const offFieldBg = cAuth.surfaceRaised;
  const formBusy = activeAuthAction !== null;

  const emailActions = (
    <View style={styles.offButtons}>
      <Controller
        control={emailControl}
        name="email"
        render={({ field: { onChange, value } }) => (
          <View>
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder="Email"
              placeholderTextColor={offMuted}
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              accessibilityLabel="Email"
              editable={!formBusy}
              style={[styles.offField, { backgroundColor: offFieldBg, color: offTitleColor }]}
            />
            {emailErrors.email?.message ? (
              <Text style={[styles.offFieldError, { color: cAuth.danger }]}>{emailErrors.email.message}</Text>
            ) : null}
          </View>
        )}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continue"
        onPress={handleEmailSubmit(sendMagicLink)}
        disabled={formBusy}
        android_ripple={null}
        style={({ pressed }) => [
          styles.offButton,
          { backgroundColor: cAuth.cta },
          pressed || formBusy ? { opacity: 0.85 } : null,
        ]}
      >
        <Text style={[styles.offEmailLabel, { color: cAuth.onCta }]}>Continue</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => setStep("method")}
        disabled={formBusy}
        android_ripple={null}
        hitSlop={8}
        style={({ pressed }) => [styles.offBack, pressed || formBusy ? { opacity: 0.85 } : null]}
      >
        <Text style={[styles.offBackLabel, { color: offLink }]}>Back</Text>
      </Pressable>
    </View>
  );

  const codeActions = (
    <View style={styles.offButtons}>
      <View>
        <TextInput
          ref={otpInputRef}
          value={otpCode}
          onChangeText={(text) => {
            setOtpCode(text);
            if (otpCodeError) setOtpCodeError(undefined);
          }}
          placeholder="6-digit code"
          placeholderTextColor={offMuted}
          keyboardType="number-pad"
          maxLength={6}
          editable={!formBusy}
          accessibilityLabel="Verification code"
          style={[styles.offField, { backgroundColor: offFieldBg, color: offTitleColor }]}
        />
        {otpCodeError ? (
          <Text style={[styles.offFieldError, { color: cAuth.danger }]}>{otpCodeError}</Text>
        ) : null}
      </View>
      {otpSentAt != null ? (
        <AuthOtpCountdown
          sentAt={otpSentAt}
          color={offMuted}
          style={styles.offHint}
          onExpire={markOtpExpired}
          freeze={activeAuthAction === "code"}
        />
      ) : null}
      {canResendOtp ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Resend code"
          onPress={resendOtpCode}
          hitSlop={8}
          style={styles.offBack}
        >
          <Text style={[styles.offBackLabel, { color: offLink }]}>Resend code</Text>
        </Pressable>
      ) : null}
      {resendLimitReached ? (
        <Text style={[styles.offHint, { color: offMuted }]}>
          Too many code requests. Wait a few minutes or try a different email.
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Verify code"
        onPress={() => void verifyOtpCode()}
        disabled={formBusy}
        android_ripple={null}
        style={({ pressed }) => [
          styles.offButton,
          { backgroundColor: cAuth.cta },
          pressed || formBusy ? { opacity: 0.85 } : null,
        ]}
      >
        <Text style={[styles.offEmailLabel, { color: cAuth.onCta }]}>Verify code</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => {
          clearOtpSession();
          setStep("email");
        }}
        disabled={formBusy}
        android_ripple={null}
        hitSlop={8}
        style={({ pressed }) => [styles.offBack, pressed || formBusy ? { opacity: 0.85 } : null]}
      >
        <Text style={[styles.offBackLabel, { color: offLink }]}>Back</Text>
      </Pressable>
    </View>
  );

  if (!landingReady) {
    return (
      <View
        style={[
          styles.offScreen,
          { backgroundColor: cAuth.screenSolid },
        ]}
      />
    );
  }

  return (
    <>
      <KeyboardAvoidingView style={styles.offScreen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {quickUnlock && step === "method" ? (
          // Outside the dismiss Pressable. On Android that parent eats the first tap of a nested Pressable.
          <ReturnVisitorLanding
            topInset={insets.top}
            bottomInset={insets.bottom}
            busy={unlockBusy}
            onUnlock={() => void runQuickUnlock()}
            onSignOut={leaveQuickUnlock}
          />
        ) : (
          <Pressable accessible={false} onPress={Keyboard.dismiss} style={styles.offScreen}>
            <NewVisitorLanding
              topInset={insets.top}
              bottomInset={insets.bottom}
              busy={formBusy || !legalHydrated}
              onEmail={() => beginAuthAction("email")}
              onGoogle={() => beginAuthAction("google")}
              actions={step === "email" ? emailActions : step === "code" ? codeActions : undefined}
            />
          </Pressable>
        )}
      </KeyboardAvoidingView>
      {legalSheet}
    </>
  );
}

/** One-time after email (or other) sign-in when `user_metadata.full_name` is missing. */
function ProfileSetupScreen({ user, onComplete }: { user: SessionUser; onComplete: (u: SessionUser) => void }) {
  const cAuth = useFlareColors();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const authTopChrome = insets.top + 24;
  const lockupTop = authLockupTopSpacer(windowHeight, authTopChrome);
  const authBlue = !cAuth.isDark;
  const onPrimaryChrome = authBlue;
  const [saving, setSaving] = useState(false);

  const profileSchema = useMemo(
    () =>
      yup.object({
        fullName: yup.string().trim().required("Full name is required").min(2, "Enter at least 2 characters"),
      }),
    [],
  );

  const {
    control,
    handleSubmit,
    formState: { errors: profileErrors },
  } = useForm<{ fullName: string }>({
    defaultValues: { fullName: "" },
    resolver: yupResolver(profileSchema),
    mode: "onSubmit",
  });

  const saveProfile = async ({ fullName }: { fullName: string }) => {
    const trimmed = fullName.trim();
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ data: { full_name: trimmed } });
    if (error) {
      setSaving(false);
      showFlareAlert("Could not save profile", error.message);
      return;
    }
    const { data: sessionData } = await supabase.auth.getSession();
    setSaving(false);
    const refreshed = sessionData.session?.user;
    if (refreshed) {
      onComplete(sessionUserFromSupabaseAuthUser(refreshed));
      return;
    }
    onComplete({ ...user, displayName: trimmed });
  };

  return (
    <Pressable
      accessible={false}
      onPress={Keyboard.dismiss}
      style={[
        styles.authScreenFill,
        {
          backgroundColor: authBlue ? cAuth.primary : cAuth.screen,
          paddingTop: authTopChrome,
          paddingBottom: Math.max(insets.bottom, 16),
          paddingHorizontal: FULL_WIDTH_CTA_EDGE_PADDING,
        },
      ]}
    >
      <View style={styles.authInlineBody}>
        <View style={{ height: lockupTop }} />
        <View style={[styles.authInlinePanel, styles.authMethodPanel]}>
          <Text style={[styles.authPromptTitle, { color: onPrimaryChrome ? cAuth.white : cAuth.text }]}>
            Almost there!
          </Text>
          <View style={styles.authStepBody}>
            <Text
              style={[
                styles.authPromptSub,
                styles.authEmailHelperSub,
                { color: onPrimaryChrome ? "rgba(255,255,255,0.88)" : cAuth.textMuted },
              ]}
            >
              Help us personalise your experience — what should we call you?
            </Text>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <View style={flareInputStyles.fieldBlock}>
                  <FlareTextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Full name"
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    accessibilityLabel="Full name"
                    onPrimary={onPrimaryChrome}
                  />
                  {profileErrors.fullName?.message ? (
                    <Text style={flareFieldErrorStyle(cAuth, "input")}>{profileErrors.fullName.message}</Text>
                  ) : null}
                </View>
              )}
            />
            <View style={styles.authMethodActions}>
              <PrimaryButton
                title={saving ? "Saving…" : "Continue"}
                onPress={handleSubmit(saveProfile)}
                disabled={saving}
                variant={onPrimaryChrome ? "onPrimary" : "default"}
                noTopMargin
              />
            </View>
          </View>
        </View>
        <View style={styles.authLockupBottomFill} />
      </View>
    </Pressable>
  );
}

/** Default home grid / check-in tile height (`styles.homeDashboardTile`). */
const HOME_DASHBOARD_TILE_HEIGHT = 116;

/** Show bottom shortcuts on tab roots + reminder-adjacent hubs; hide on wizard/detail flows, etc. */
const BOTTOM_BAR_VISIBLE_ROUTES = new Set([
  "Today",
  "Track",
  "Care",
  "Me",
  "Dashboard",
  "Account",
  "Logs",
  "Trends",
  "SymptomHistory",
  "MedicationTrackingHistory",
  "History",
  "Activity",
  "Wellbeing",
  "Reminders",
  "Meds",
  "Hydration",
  "Weight",
  "Output",
  "Intake",
  "Bowel",
  "Appointments",
  "AppointmentsPast",
  "Reports",
  "LatestNews",
  "MedicalSupplies",
  "MedicalSupplyRequest",
]);

/** Padding uses this screen’s route—not the globally focused route—so the exiting page doesn’t jump during transitions. */
function useBottomTabScrollInset() {
  const route = useRoute();
  const insets = useSafeAreaInsets();
  return BOTTOM_BAR_VISIBLE_ROUTES.has(route.name) ? bottomTabBarScrollInset(insets.bottom) : 0;
}

function formatHistoryBrowseSubtitle(count: number): string {
  if (count === 0) return "No entries";
  if (count === 1) return "1 entry";
  return `${count} entries`;
}

async function loadLogsHubPreview(userId: string) {
  const [symptomHistoryCountRes, medicationHistoryCountRes, wellbeingHistoryCountRes] = await Promise.all([
    supabase.from(TABLES.LOG_SYMPTOMS).select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from(TABLES.LOG_MEDICATIONS).select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from(TABLES.DAILY_WELLBEING).select("id", { count: "exact", head: true }).eq("user_id", userId),
  ]);
  const next = {
    symptomCount: symptomHistoryCountRes.count ?? 0,
    medicationCount: medicationHistoryCountRes.count ?? 0,
    wellbeingCount: wellbeingHistoryCountRes.count ?? 0,
  };
  setLogsHubPreview(userId, next);
  return next;
}

type MedicationLogDetailItem = {
  medication: string;
  date: string;
  timeOfDay: string;
  dosage?: string;
};

function parseMedicationLogList(raw: unknown, withDosage: boolean): MedicationLogDetailItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const r = entry as Record<string, unknown>;
      const medication = String(r.medication ?? "").trim();
      if (!medication) return null;
      let date = "";
      const rawDate = r.date;
      if (typeof rawDate === "string" && rawDate.trim()) {
        const iso = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
        date = iso ? iso[1] : rawDate;
      } else if (rawDate != null) {
        const parsed = new Date(String(rawDate));
        if (!Number.isNaN(parsed.getTime())) {
          date = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
        }
      }
      const dosageRaw = String(r.dosage ?? "").trim();
      const item: MedicationLogDetailItem = {
        medication,
        date,
        timeOfDay: String(r.timeOfDay ?? r.time_of_day ?? "").trim(),
      };
      if (withDosage) {
        item.dosage = dosageRaw || "N/A";
      }
      return item;
    })
    .filter((item): item is MedicationLogDetailItem => item != null);
}

/** Old tiled home. If a swipe still lands here, leave immediately for Today. */
function RetiredDashboardRedirect() {
  const navigation = useNavigation<any>();
  useLayoutEffect(() => {
    navigation.reset({ index: 0, routes: [{ name: "Today" }] });
  }, [navigation]);
  return null;
}


function LogsScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const [historyPreview, setHistoryPreview] = useState(
    () =>
      logsHubPreviewByUserId[user.id] ?? {
        symptomCount: 0,
        medicationCount: 0,
        wellbeingCount: 0,
      },
  );
  const [previewReady, setPreviewReady] = useState(() => Boolean(logsHubPreviewByUserId[user.id]));

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const seed = logsHubPreviewByUserId[user.id];
      if (seed) {
        setHistoryPreview(seed);
        setPreviewReady(true);
      }
      void (async () => {
        try {
          const next = await loadLogsHubPreview(user.id);
          if (cancelled) return;
          setHistoryPreview(next);
          setPreviewReady(true);
        } catch {
          if (!cancelled) setPreviewReady(true);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [user.id]),
  );

  return (
    <InstructionScreenShell
      showInstruction={false}
      contentPaddingBottom={bottomScrollInset + 24}
      instruction={null}
    >
      <View
        style={[
          logHistoryCardStyles.trackerCard,
          { backgroundColor: c.card, opacity: previewReady ? 1 : 0 },
        ]}
        pointerEvents={previewReady ? "auto" : "none"}
      >
        <LogHistoryList
          items={[
            buildBrowseLogRowItem({
              id: "symptom",
              title: "Symptom Logs",
              subtitle: formatHistoryBrowseSubtitle(historyPreview.symptomCount),
              accessibilityLabel: "Browse symptom history",
            }),
            buildBrowseLogRowItem({
              id: "medication",
              title: "Medication Logs",
              subtitle: formatHistoryBrowseSubtitle(historyPreview.medicationCount),
              accessibilityLabel: "Browse medication tracking history",
            }),
            buildBrowseLogRowItem({
              id: "wellbeing",
              title: "Wellbeing Logs",
              subtitle: formatHistoryBrowseSubtitle(historyPreview.wellbeingCount),
              accessibilityLabel: "Browse wellbeing history",
            }),
          ]}
          rowTextLayout="default"
          onPressItem={(rowId) => {
            if (rowId === "symptom") navigation.navigate("SymptomHistory");
            else if (rowId === "medication") navigation.navigate("MedicationTrackingHistory");
            else navigation.navigate("Wellbeing");
          }}
        />
      </View>
    </InstructionScreenShell>
  );
}

function SymptomHistoryScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();
  const { rows, visibleCount, hasMore, loading, loadingMore, loadMore, refresh, syncExpandedFromCache } =
    useWizardLogHistory(user.id, TABLES.LOG_SYMPTOMS);
  const listInitialLoad = loading && rows.length === 0;
  const showListLoading = useDeferredListLoading(listInitialLoad);
  const symptomLogItemIds = useMemo(() => rows.map((row) => String(row.id)), [rows]);
  const {
    selectionMode,
    selectedIds,
    bulkDeleteOpen,
    setBulkDeleteOpen,
    bulkDeleting,
    enterSelectionWith,
    toggleSelect,
    runBulkDelete,
  } = useLogListSelection({
    routeName: "SymptomHistory",
    itemIds: symptomLogItemIds,
    navigation,
    headerTitle: "Symptom Logs",
  });
  const selectionBarInset = selectionMode ? bottomTabBarHeight(insets.bottom) : 0;

  useFocusEffect(
    useCallback(() => {
      syncExpandedFromCache();
      void refresh();
    }, [refresh, syncExpandedFromCache]),
  );
  const symptomLogItems = rows.map((row) => ({
    id: String(row.id),
    label: formatUkDateShort(row.created_at),
    value: formatUkTimeFromOccurred(row.created_at),
  }));

  const handleBulkDeleteConfirm = useCallback(() => {
    void runBulkDelete(async (ids) => {
      const result = await deleteUserLogRows(TABLES.LOG_SYMPTOMS, ids, user.id);
      if (!result.ok) {
        showFlareAlert("Could not delete", result.message);
        throw new Error(result.message);
      }
      await recordRecentActivityEvent(user.id, "symptom-deleted");
      invalidateDashboardSnapshot(user.id);
      await refresh();
    });
  }, [refresh, runBulkDelete, user.id]);

  return (
    <>
      <MidnightLagoonLogList
        items={symptomLogItems}
        iconDisc
        matchMedsCard
        visibleCount={visibleCount}
        hasMore={hasMore}
        loading={loading}
        loadingMore={loadingMore}
        icon={FLARE_FEATURE_LUCIDE.symptoms}
        emptyText="No symptom logs yet."
        onPressItem={(logId) => navigation.navigate("SymptomDetail", { id: logId })}
        onLoadMore={() => void loadMore()}
        onLongPressItem={enterSelectionWith}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
      />
      <ConfirmModal
        visible={bulkDeleteOpen}
        title={selectedIds.size === 1 ? "Delete symptom log?" : `Delete ${selectedIds.size} symptom logs?`}
        message="This action cannot be undone."
        confirmLabel={bulkDeleting ? "Deleting…" : "Delete"}
        confirmDestructive
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </>
  );
}

/** Symptom detail — align with web `src/app/symptoms/[id]/page.js` field logic. */
function parseSymptomMealArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
}

function getMealFieldsForDetail(meal: unknown): { food: string; quantity: string } {
  if (typeof meal === "string") return { food: meal, quantity: "" };
  if (meal && typeof meal === "object") {
    const m = meal as Record<string, unknown>;
    const qty = typeof m.quantity === "string" ? m.quantity.trim() : "";
    return { food: typeof m.food === "string" ? m.food : "", quantity: qty };
  }
  return { food: "", quantity: "" };
}

function pickSymptomField(row: Record<string, unknown>, snake: string, camel?: string): unknown {
  if (row[snake] !== undefined && row[snake] !== null) return row[snake];
  if (camel !== undefined && row[camel] !== undefined && row[camel] !== null) return row[camel];
  return undefined;
}

function formatSymptomScoreDisplay(raw: unknown): string {
  if (raw === undefined || raw === null) return "Not set";
  const s = String(raw).trim();
  if (!s) return "Not set";
  if (/^\d+$/.test(s)) return `${s}/10`;
  return s;
}

function symptomDetailIcon(label: string): LucideIcon {
  switch (label) {
    case "Severity":
      return Gauge;
    case "Stress Level":
      return Brain;
    case "Frequency":
      return FLARE_FEATURE_LUCIDE.bowel;
    case "Frequency Changed":
      return RefreshCw;
    case "Change Description":
      return FLARE_CHROME_LUCIDE.notes;
    case "Start Date":
    case "End Date":
      return FLARE_CHROME_LUCIDE.calendar;
    case "Smoked":
    case "Smoker":
    case "Smoking Habits":
      return Cigarette;
    case "Alcohol":
    case "Alcohol Units Consumed":
    case "Alcohol Habits (on average)":
      return Wine;
    default:
      return FLARE_FEATURE_LUCIDE.intake;
  }
}

function SymptomDetailFact({
  icon,
  label,
  value,
  follow,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  follow?: boolean;
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const [wraps, setWraps] = useState(false);
  return (
    <View
      style={[
        symptomDetailStyles.fact,
        symptomDetailStyles.factInCard,
        follow ? symptomDetailStyles.factFollow : null,
        wraps ? symptomDetailStyles.factAlignStart : null,
      ]}
    >
      <View style={[symptomDetailStyles.disc, { backgroundColor: chip.circle }]}>
        <FlareLucideIcon icon={icon} size={TRACK_TILES.iconSize} color={chip.icon} />
      </View>
      <View style={symptomDetailStyles.factText}>
        <Text style={[symptomDetailStyles.factLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{label}</Text>
        <Text
          style={[textRoles.row, { color: c.text }]}
          onTextLayout={(event) => {
            const next = event.nativeEvent.lines.length > 1;
            setWraps((prev) => (prev === next ? prev : next));
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

function SymptomDetailSectionCard({ children }: { children: React.ReactNode }) {
  const c = useFlareColors();
  return (
    <View
      style={[
        symptomDetailStyles.sectionCard,
        { backgroundColor: c.isDark ? LOG_ENTRY_CARD.fillDark : LOG_ENTRY_CARD.fillLight },
        { marginHorizontal: 0 },
        c.isDark ? { paddingHorizontal: SPACING.card } : null,
      ]}
    >
      {children}
    </View>
  );
}

function SymptomDetailGroup({
  title,
  fields,
  first,
}: {
  title: string;
  fields: { label: string; value: string }[];
  first?: boolean;
}) {
  const visible = fields.filter((field) => field.value !== "");
  if (!visible.length) return null;
  return (
    <View>
      <SectionLabel style={first ? symptomDetailStyles.groupLabelFirst : symptomDetailStyles.groupLabel}>{title}</SectionLabel>
      <SymptomDetailSectionCard>
        {visible.map((field, index) => (
          <SymptomDetailFact
            key={field.label}
            icon={symptomDetailIcon(field.label)}
            label={field.label}
            value={field.value}
            follow={index > 0}
          />
        ))}
      </SymptomDetailSectionCard>
    </View>
  );
}

function medicationEntryFields(
  item: MedicationLogDetailItem,
  icon: LucideIcon,
  withDose: boolean,
): { label: string; value: string; icon: LucideIcon }[] {
  return [
    { label: "Medication", value: item.medication, icon },
    ...(withDose
      ? [{ label: "Dose", value: item.dosage && item.dosage !== "N/A" ? item.dosage : "Not set", icon: FLARE_CHROME_LUCIDE.dose }]
      : []),
    { label: "Date", value: item.date ? formatUkDate(item.date) : "Not set", icon: FLARE_CHROME_LUCIDE.calendar },
    { label: "Time", value: item.timeOfDay || "Not set", icon: FLARE_CHROME_LUCIDE.time },
  ].filter((field) => field.value !== "");
}

function MedicationEntryCard({ fields }: { fields: { label: string; value: string; icon: LucideIcon }[] }) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  if (!fields.length) return null;
  return (
    <View
      style={[
        medicationEntryStyles.card,
        { backgroundColor: c.isDark ? LOG_ENTRY_CARD.fillDark : LOG_ENTRY_CARD.fillLight },
        { marginHorizontal: 0 },
        c.isDark ? { paddingHorizontal: SPACING.card } : null,
      ]}
    >
      {fields.map((field, index) => (
        <View key={`${field.label}-${index}`} style={[medicationEntryStyles.row, index > 0 && medicationEntryStyles.rowFollow]}>
          <View style={[symptomDetailStyles.disc, { backgroundColor: chip.circle }]}>
            <FlareLucideIcon icon={field.icon} size={TRACK_TILES.iconSize} color={chip.icon} />
          </View>
          <View style={symptomDetailStyles.factText}>
            <Text style={[symptomDetailStyles.factLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{field.label}</Text>
            <Text style={[textRoles.row, { color: c.text }]}>{field.value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function MedicationDetailSection({
  title,
  items,
  icon,
  withDose,
  first,
}: {
  title: string;
  items: MedicationLogDetailItem[];
  icon: LucideIcon;
  withDose: boolean;
  first?: boolean;
}) {
  if (!items.length) return null;
  return (
    <View>
      <SectionLabel style={first ? medicationEntryStyles.headingFirst : medicationEntryStyles.heading}>{title}</SectionLabel>
      {items.map((item, index) => (
        <View key={`${item.medication}-${item.date}-${index}`} style={index > 0 ? medicationEntryStyles.cardFollow : undefined}>
          <MedicationEntryCard fields={medicationEntryFields(item, icon, withDose)} />
        </View>
      ))}
    </View>
  );
}

function SymptomDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const id = String((route.params as { id?: string })?.id ?? "");
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<Record<string, unknown> | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const deleteInFlight = useRef(false);
  const load = useCallback(async () => {
    if (!id) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.from(TABLES.LOG_SYMPTOMS).select("*").eq("user_id", user.id).eq("id", id).maybeSingle();
    if (error) {
      setRow(null);
    } else {
      setRow((data as Record<string, unknown>) ?? null);
    }
    setLoading(false);
  }, [user.id, id]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (deleteInFlight.current || !id) return;
    deleteInFlight.current = true;
    setDeleting(true);
    setDeleteConfirmOpen(false);
    const result = await deleteUserLogRow(TABLES.LOG_SYMPTOMS, id, user.id);
    setDeleting(false);
    deleteInFlight.current = false;
    if (!result.ok) {
      showFlareAlert("Could not delete", result.message);
      return;
    }
    await recordRecentActivityEvent(user.id, "symptom-deleted");
    invalidateDashboardSnapshot(user.id);
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate("SymptomHistory");
  }, [id, navigation, user.id]);

  useLayoutEffect(() => {
    if (loading || !row) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <DetailDeleteHeaderButton onPress={() => setDeleteConfirmOpen(true)} disabled={deleting} />
      ),
    });
    return () => {
      navigation.setOptions({ headerRight: undefined });
    };
  }, [deleting, loading, navigation, row]);

  const createdRaw = pickSymptomField(row ?? {}, "created_at", "createdAt");
  const createdIso = createdRaw != null ? String(createdRaw) : "";
  const symptomStart = pickSymptomField(row ?? {}, "symptom_start_date", "symptomStartDate");
  const symptomEnd = pickSymptomField(row ?? {}, "symptom_end_date", "symptomEndDate");
  const isOngoing = Boolean(pickSymptomField(row ?? {}, "is_ongoing", "isOngoing")) || !String(symptomEnd ?? "").trim();

  const severityRaw = row ? pickSymptomField(row, "severity") : undefined;
  const stressRaw = row ? pickSymptomField(row, "stress_level") : undefined;

  const bathroomChanged = row ? pickSymptomField(row, "bathroom_frequency_changed") : undefined;
  const bathroomChangeDetails = String(pickSymptomField(row ?? {}, "bathroom_frequency_change_details") ?? "").trim();
  const normalBathroom = String(pickSymptomField(row ?? {}, "normal_bathroom_frequency") ?? "").trim();

  const smoker = row ? pickSymptomField(row, "smoker") : undefined;
  const smokingHabits = String(pickSymptomField(row ?? {}, "smoking_habits") ?? pickSymptomField(row ?? {}, "smoking_details") ?? "").trim();
  const smokedOnDay = row ? pickSymptomField(row, "smoked_on_symptom_day") : undefined;
  const smokedAmount = String(pickSymptomField(row ?? {}, "smoked_amount_on_symptom_day") ?? "").trim();

  const alcohol = row ? pickSymptomField(row, "alcohol") : undefined;
  const averageAlcohol = String(pickSymptomField(row ?? {}, "average_alcohol_units_pw") ?? pickSymptomField(row ?? {}, "alcohol_habits") ?? "").trim();
  const drankOnDay = row ? pickSymptomField(row, "drank_on_symptom_day") : undefined;
  const alcoholUnits = String(pickSymptomField(row ?? {}, "alcohol_units_on_symptom_day") ?? "").trim();

  const breakfast = parseSymptomMealArray(row ? pickSymptomField(row, "breakfast") : undefined);
  const lunch = parseSymptomMealArray(row ? pickSymptomField(row, "lunch") : undefined);
  const dinner = parseSymptomMealArray(row ? pickSymptomField(row, "dinner") : undefined);

  const notesText = String(pickSymptomField(row ?? {}, "notes") ?? "").trim();

  const startStr = String(symptomStart ?? "").trim();
  const timelineStart =
    (startStr ? formatUkDate(startStr) : "") || (createdIso ? formatUkDate(createdIso) : "") || "Not set";
  const timelineEnd = String(symptomEnd ?? "").trim();

  const isFirstTimeLifestyle = typeof smokedOnDay !== "boolean" && typeof drankOnDay !== "boolean";

  const showLifestyleCard =
    isFirstTimeLifestyle ||
    typeof smokedOnDay === "boolean" ||
    typeof drankOnDay === "boolean";

  const mealDetailEntries = (() => {
    const entries: { label: string; items: { food: string; quantity: string }[] }[] = [];
    const add = (label: string, items: unknown[]) => {
      const parsed = items.map(getMealFieldsForDetail).filter((i) => i.food.trim());
      if (parsed.length) entries.push({ label, items: parsed });
    };
    add("Breakfast", breakfast);
    add("Lunch", lunch);
    add("Dinner", dinner);
    return entries;
  })();

  if (loading) {
    return (
      <View style={[styles.centered, { flex: 1, backgroundColor: c.screen, paddingBottom: bottomScrollInset }]}>
        <ActivityIndicator color={c.primary} />
        <Text style={[styles.muted, { color: c.textMuted, marginTop: 12 }]}>Loading…</Text>
      </View>
    );
  }

  if (!row) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: c.screen }}
        contentContainerStyle={{ paddingHorizontal: SPACING.screen, paddingTop: SPACING.lg, paddingBottom: bottomScrollInset + 24 }}
      >
        <Text style={[styles.muted, { color: c.textMuted }]}>Could not load this entry.</Text>
      </ScrollView>
    );
  }

  const smokedReviewValue =
    typeof smokedOnDay === "boolean"
      ? smokedOnDay
        ? smokedAmount || "Yes"
        : "No"
      : smoker === true
        ? "Yes"
        : smoker === false
          ? "No"
          : "Not recorded";

  const alcoholUnitsReviewValue =
    typeof drankOnDay === "boolean"
      ? drankOnDay
        ? alcoholUnits
          ? `${alcoholUnits} units`
          : "Yes"
        : "No"
      : alcohol === true
        ? "Yes"
        : alcohol === false
          ? "No"
          : "Not recorded";

  const durationFields = [
    { label: "Start Date", value: timelineStart },
    { label: "Status", value: isOngoing ? "Ongoing" : "Ended" },
    ...(!isOngoing && timelineEnd ? [{ label: "End Date", value: formatUkDate(timelineEnd) }] : []),
  ];
  const severityFields = [
    { label: "Severity", value: formatSymptomScoreDisplay(severityRaw) },
    { label: "Stress Level", value: formatSymptomScoreDisplay(stressRaw) },
  ];

  const bathroomFields = [
    { label: "Frequency", value: normalBathroom ? `${normalBathroom} times/day` : "Not set" },
    ...(bathroomChanged
      ? [{ label: "Frequency Changed", value: bathroomChanged === "yes" ? "Yes" : "No" }]
      : []),
    ...(bathroomChanged === "yes" && bathroomChangeDetails
      ? [{ label: "Change Description", value: bathroomChangeDetails }]
      : []),
  ];

  const lifestyleFields: { label: string; value: string }[] = [];
  if (showLifestyleCard) {
    if (isFirstTimeLifestyle && (smoker === true || smoker === false)) {
      lifestyleFields.push({ label: "Smoker", value: smoker === true ? "Yes" : "No" });
    }
    if (isFirstTimeLifestyle && smoker === true && smokingHabits) {
      lifestyleFields.push({ label: "Smoking Habits", value: smokingHabits });
    }
    if (!isFirstTimeLifestyle && typeof smokedOnDay === "boolean") {
      lifestyleFields.push({ label: "Smoked", value: smokedReviewValue });
    }
    if (isFirstTimeLifestyle && smoker === true && smokedAmount) {
      lifestyleFields.push({ label: "Smoked", value: smokedAmount });
    }
    if (isFirstTimeLifestyle && (alcohol === true || alcohol === false)) {
      lifestyleFields.push({ label: "Alcohol", value: alcohol === true ? "Yes" : "No" });
    }
    if (isFirstTimeLifestyle && alcohol === true && averageAlcohol) {
      lifestyleFields.push({ label: "Alcohol Habits (on average)", value: `${averageAlcohol} units/week` });
    }
    if (!isFirstTimeLifestyle && typeof drankOnDay === "boolean") {
      lifestyleFields.push({ label: "Alcohol Units Consumed", value: alcoholUnitsReviewValue });
    }
    if (isFirstTimeLifestyle && alcohol === true && alcoholUnits) {
      lifestyleFields.push({ label: "Alcohol Units Consumed", value: `${alcoholUnits} units` });
    }
  }

  const mealFields = mealDetailEntries.map((entry) => ({
    label: entry.label,
    value: entry.items.map((item) => `${item.food}${item.quantity ? ` (${item.quantity})` : ""}`).join("\n"),
  }));

  const startDateValue = startStr ? formatUkDate(startStr) : "";
  const endDateValue = durationFields.find((field) => field.label === "End Date")?.value ?? "";
  const statusWord = isOngoing ? "Ongoing" : "Ended";
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const detailGroups = [
    { title: "Severity & stress", fields: severityFields },
    { title: "Bathroom frequency", fields: bathroomFields },
    { title: "Lifestyle", fields: lifestyleFields },
    { title: "Meals", fields: mealFields },
  ];
  const addedLine = formatAddedAtHeader(createdIso);

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: c.screen }}
        contentContainerStyle={{ paddingHorizontal: SPACING.screen, paddingTop: SPACING.screen, paddingBottom: bottomScrollInset + 24 }}
      >
        <LogDetailHeroHeader title="Symptom" statusLabel={statusWord} />

        <Card noPadding style={symptomDetailStyles.detailsCard}>
          {startDateValue || endDateValue ? (
            <>
              <SectionLabel style={symptomDetailStyles.groupLabelFirst}>Duration</SectionLabel>
              <SymptomDetailSectionCard>
                {startDateValue ? (
                  <SymptomDetailFact icon={symptomDetailIcon("Start Date")} label="Start Date" value={startDateValue} />
                ) : null}
                {endDateValue ? (
                  <SymptomDetailFact
                    icon={symptomDetailIcon("End Date")}
                    label="End Date"
                    value={endDateValue}
                    follow={Boolean(startDateValue)}
                  />
                ) : null}
              </SymptomDetailSectionCard>
            </>
          ) : null}
          {detailGroups
            .filter((group) => group.fields.some((field) => field.value !== ""))
            .map((group, index) => (
              <SymptomDetailGroup key={group.title} title={group.title} fields={group.fields} first={index === 0 && !startDateValue && !endDateValue} />
            ))}
          {notesText ? (
            <View>
              <SectionLabel
                style={
                  startDateValue || endDateValue || detailGroups.some((group) => group.fields.some((field) => field.value !== ""))
                    ? symptomDetailStyles.groupLabel
                    : symptomDetailStyles.groupLabelFirst
                }
              >
                Notes
              </SectionLabel>
              <SymptomDetailSectionCard>
                <DetailNotesBody notes={notesText} />
              </SymptomDetailSectionCard>
            </View>
          ) : null}
        </Card>

        {addedLine ? (
          <Text style={[symptomDetailStyles.added, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{addedLine}</Text>
        ) : null}
      </ScrollView>
      <ConfirmModal
        visible={deleteConfirmOpen}
        title="Delete symptom log"
        message="Are you sure you want to delete this symptom log? This action cannot be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDestructive
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}

const symptomDetailStyles = StyleSheet.create({
  titleCard: {
    paddingTop: SPACING.xl,
    paddingBottom: APPOINTMENT_DETAIL.heroPadding,
    paddingHorizontal: APPOINTMENT_DETAIL.heroPadding,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    minWidth: 0,
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
  },
  pill: {
    flexShrink: 0,
    borderRadius: RADIUS.pill,
    paddingVertical: APPOINTMENT_DETAIL.pillPadY,
    paddingHorizontal: APPOINTMENT_DETAIL.pillPadX,
  },
  pillText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.04,
    textTransform: "uppercase",
  },
  detailsCard: {
    paddingTop: SPACING.md,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
    paddingBottom: SPACING.md,
    marginBottom: 0,
  },
  groupLabelFirst: {
    marginTop: 0,
    marginBottom: LOG_ENTRY_CARD.headingToCard,
    marginHorizontal: 0,
  },
  groupLabel: {
    marginTop: SPACING.lg,
    marginBottom: LOG_ENTRY_CARD.headingToCard,
    marginHorizontal: 0,
  },
  sectionCard: {
    marginHorizontal: LOG_ENTRY_CARD.cardMarginH,
    borderRadius: LOG_ENTRY_CARD.radius,
    paddingVertical: LOG_ENTRY_CARD.padV,
    paddingHorizontal: LOG_ENTRY_CARD.padH,
  },
  fact: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: 11,
    paddingHorizontal: SPACING.card,
  },
  factInCard: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    gap: REVIEW_LOG_CARD.iconToText,
  },
  factFollow: {
    marginTop: REVIEW_LOG_CARD.iconGap,
  },
  factAlignStart: {
    alignItems: "flex-start",
  },
  disc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  factText: {
    flex: 1,
    gap: APPOINTMENT_DETAIL.labelValueGap,
  },
  factLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
  notes: {
    paddingHorizontal: SPACING.card,
    paddingBottom: SPACING.md,
  },
  added: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: "center",
    marginTop: SPACING.md,
  },
});

const medicationEntryStyles = StyleSheet.create({
  outerCard: {
    paddingTop: SPACING.md,
  },
  headingFirst: {
    marginTop: 0,
    marginBottom: LOG_ENTRY_CARD.headingToCard,
    marginHorizontal: 0,
  },
  heading: {
    marginTop: LOG_ENTRY_CARD.cardToHeading,
    marginBottom: LOG_ENTRY_CARD.headingToCard,
    marginHorizontal: 0,
  },
  card: {
    marginHorizontal: LOG_ENTRY_CARD.cardMarginH,
    borderRadius: LOG_ENTRY_CARD.radius,
    paddingVertical: LOG_ENTRY_CARD.padV,
    paddingHorizontal: LOG_ENTRY_CARD.padH,
  },
  cardFollow: {
    marginTop: LOG_ENTRY_CARD.cardGap,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: REVIEW_LOG_CARD.iconToText,
  },
  rowFollow: {
    marginTop: REVIEW_LOG_CARD.iconGap,
  },
});

function MedicationTrackingHistoryScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();
  const { rows, visibleCount, hasMore, loading, loadingMore, loadMore, refresh, syncExpandedFromCache } =
    useWizardLogHistory(user.id, TABLES.LOG_MEDICATIONS);
  const listInitialLoad = loading && rows.length === 0;
  const showListLoading = useDeferredListLoading(listInitialLoad);
  const medicationLogItemIds = useMemo(() => rows.map((row) => String(row.id)), [rows]);
  const {
    selectionMode,
    selectedIds,
    bulkDeleteOpen,
    setBulkDeleteOpen,
    bulkDeleting,
    enterSelectionWith,
    toggleSelect,
    runBulkDelete,
  } = useLogListSelection({
    routeName: "MedicationTrackingHistory",
    itemIds: medicationLogItemIds,
    navigation,
    headerTitle: "Medication Logs",
  });
  const selectionBarInset = selectionMode ? bottomTabBarHeight(insets.bottom) : 0;

  useFocusEffect(
    useCallback(() => {
      syncExpandedFromCache();
      void refresh();
    }, [refresh, syncExpandedFromCache]),
  );
  const medicationLogItems = rows.map((row) => ({
    id: String(row.id),
    label: formatUkDateShort(row.created_at),
    value: formatUkTimeFromOccurred(row.created_at),
  }));

  const handleBulkDeleteConfirm = useCallback(() => {
    void runBulkDelete(async (ids) => {
      const result = await deleteUserLogRows(TABLES.LOG_MEDICATIONS, ids, user.id);
      if (!result.ok) {
        showFlareAlert("Could not delete", result.message);
        throw new Error(result.message);
      }
      await recordRecentActivityEvent(user.id, "medication-log-deleted");
      invalidateDashboardSnapshot(user.id);
      await refresh();
    });
  }, [refresh, runBulkDelete, user.id]);

  return (
    <>
      <MidnightLagoonLogList
        items={medicationLogItems}
        visibleCount={visibleCount}
        hasMore={hasMore}
        loading={loading}
        loadingMore={loadingMore}
        icon={FLARE_FEATURE_LUCIDE.meds}
        iconDisc
        matchMedsCard
        emptyText="No medication logs yet."
        onPressItem={(logId) => navigation.navigate("MedicationLogDetail", { id: logId })}
        onLoadMore={() => void loadMore()}
        onLongPressItem={enterSelectionWith}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
      />
      <ConfirmModal
        visible={bulkDeleteOpen}
        title={selectedIds.size === 1 ? "Delete medication log?" : `Delete ${selectedIds.size} medication logs?`}
        message="This action cannot be undone."
        confirmLabel={bulkDeleting ? "Deleting…" : "Delete"}
        confirmDestructive
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </>
  );
}

function MedicationLogDetailScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const id = String((route.params as { id?: string })?.id ?? "");
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<Record<string, unknown> | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const deleteInFlight = useRef(false);
  const load = useCallback(async () => {
    if (!id) {
      setRow(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.from(TABLES.LOG_MEDICATIONS).select("*").eq("user_id", user.id).eq("id", id).maybeSingle();
    if (error) {
      setRow(null);
    } else {
      setRow((data as Record<string, unknown>) ?? null);
    }
    setLoading(false);
  }, [user.id, id]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (deleteInFlight.current || !id) return;
    deleteInFlight.current = true;
    setDeleting(true);
    setDeleteConfirmOpen(false);
    const result = await deleteUserLogRow(TABLES.LOG_MEDICATIONS, id, user.id);
    setDeleting(false);
    deleteInFlight.current = false;
    if (!result.ok) {
      showFlareAlert("Could not delete", result.message);
      return;
    }
    await recordRecentActivityEvent(user.id, "medication-log-deleted");
    invalidateDashboardSnapshot(user.id);
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate("MedicationTrackingHistory");
  }, [id, navigation, user.id]);

  useLayoutEffect(() => {
    if (loading || !row) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <DetailDeleteHeaderButton onPress={() => setDeleteConfirmOpen(true)} disabled={deleting} />
      ),
    });
    return () => {
      navigation.setOptions({ headerRight: undefined });
    };
  }, [deleting, loading, navigation, row]);

  const createdIso = row?.created_at != null ? String(row.created_at) : "";

  const missedItems = parseMedicationLogList(row?.missed_medications_list, false);
  const nsaidItems = parseMedicationLogList(row?.nsaid_list, true);
  const antibioticItems = parseMedicationLogList(row?.antibiotic_list, true);

  if (loading) {
    return (
      <View style={[styles.centered, { flex: 1, backgroundColor: c.screen, paddingBottom: bottomScrollInset }]}>
        <ActivityIndicator color={c.primary} />
        <Text style={[styles.muted, { color: c.textMuted, marginTop: 12 }]}>Loading…</Text>
      </View>
    );
  }

  if (!row) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: c.screen }}
        contentContainerStyle={{ paddingHorizontal: SPACING.screen, paddingTop: SPACING.lg, paddingBottom: bottomScrollInset + 24 }}
      >
        <Text style={[styles.muted, { color: c.textMuted }]}>Could not load this entry.</Text>
      </ScrollView>
    );
  }

  const medGroups = [
    { title: "Missed medications", items: missedItems, icon: FLARE_FEATURE_LUCIDE.meds, withDose: false },
    { title: "NSAIDs", items: nsaidItems, icon: Tablets, withDose: true },
    { title: "Antibiotics", items: antibioticItems, icon: PillBottle, withDose: true },
  ].filter((group) => group.items.length > 0);
  const addedLine = formatAddedAtHeader(createdIso);

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: c.screen }}
        contentContainerStyle={{ paddingHorizontal: SPACING.screen, paddingTop: SPACING.screen, paddingBottom: bottomScrollInset + 24 }}
      >
        <LogDetailHeroHeader title="Medications" />

        {medGroups.length ? (
          <Card
            noPadding
            style={[symptomDetailStyles.detailsCard, medicationEntryStyles.outerCard]}
          >
            {medGroups.map((group, index) => (
              <MedicationDetailSection
                key={group.title}
                title={group.title}
                items={group.items}
                icon={group.icon}
                withDose={group.withDose}
                first={index === 0}
              />
            ))}
          </Card>
        ) : null}

        {addedLine ? (
          <Text style={[symptomDetailStyles.added, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{addedLine}</Text>
        ) : null}
      </ScrollView>
      <ConfirmModal
        visible={deleteConfirmOpen}
        title="Delete medication log"
        message="Are you sure you want to delete this medication log? This action cannot be undone."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        confirmDestructive
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}

function HydrationScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const bottomScrollInset = useBottomTabScrollInset();
  const today = todayYmd();
  const [glasses, setGlasses] = useState(() => {
    const day = todayYmd();
    const cached = getHydrationGlassesSnapshot(user.id, day);
    if (cached !== undefined) return cached;
    return dashboardSnapshotByUserId[user.id]?.todaySummary.hydration ?? 0;
  });
  const [glassesReady, setGlassesReady] = useState(
    () =>
      getHydrationGlassesSnapshot(user.id, todayYmd()) !== undefined ||
      dashboardSnapshotByUserId[user.id] !== undefined,
  );
  const [target, setTarget] = useState(() => getHydrationTargetSnapshot(user.id));
  const [targetReady, setTargetReady] = useState(() => hasHydrationTargetSnapshot(user.id));
  const [targetOpen, setTargetOpen] = useState(false);
  const [savingTarget, setSavingTarget] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [editTargetFocused, setEditTargetFocused] = useState(false);
  const glassesRef = useRef(glasses);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const atGoal = glasses >= target;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitleAlign: "center",
      headerTitleContainerStyle: undefined,
      headerTitle: "Fluid input",
      headerRight: () => (
        <InfoHintButton
          title="Fluid input"
          message="Track how much you drink throughout the day. Keep an eye on your progress to see how you're doing."
          accessibilityLabel="About Fluid input"
        />
      ),
    });
  }, [navigation]);

  useEffect(() => {
    glassesRef.current = glasses;
  }, [glasses]);

  useEffect(() => {
    return () => {
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    };
  }, []);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from(TABLES.DAILY_HYDRATION)
      .select("glasses")
      .eq("user_id", user.id)
      .eq("date", today)
      .maybeSingle();
    if (error) {
      setHydrationGlassesSnapshot(user.id, today, 0);
      setGlassesReady(true);
      setGlasses((prev) => (prev === 0 ? prev : 0));
    } else {
      const next = data?.glasses ?? 0;
      setHydrationGlassesSnapshot(user.id, today, next);
      setGlassesReady(true);
      setGlasses((prev) => (prev === next ? prev : next));
    }
  }, [today, user.id]);

  useFocusEffect(
    useCallback(() => {
      const cachedGlasses = getHydrationGlassesSnapshot(user.id, today);
      if (cachedGlasses !== undefined) {
        setGlassesReady(true);
        setGlasses((prev) => (prev === cachedGlasses ? prev : cachedGlasses));
      } else if (dashboardSnapshotByUserId[user.id] !== undefined) {
        const snap = dashboardSnapshotByUserId[user.id].todaySummary.hydration;
        setGlassesReady(true);
        setGlasses((prev) => (prev === snap ? prev : snap));
      }
      if (hasHydrationTargetSnapshot(user.id)) {
        const snapTarget = getHydrationTargetSnapshot(user.id);
        setTargetReady(true);
        setTarget((prev) => (prev === snapTarget ? prev : snapTarget));
      }
      let cancelled = false;
      void fetchHydrationTarget(user.id).then((next) => {
        if (cancelled) return;
        setTargetReady(true);
        setTarget((prev) => (prev === next ? prev : next));
      });
      const task = InteractionManager.runAfterInteractions(() => {
        void load();
      });
      return () => {
        cancelled = true;
        task.cancel();
      };
    }, [load, user.id]),
  );

  const persistGlasses = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(target, next));
      glassesRef.current = clamped;
      setHydrationGlassesSnapshot(user.id, today, clamped);
      setGlasses(clamped);
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
      persistTimerRef.current = setTimeout(() => {
        void (async () => {
          const toSave = glassesRef.current;
          const { error } = await supabase.from(TABLES.DAILY_HYDRATION).upsert(
            { user_id: user.id, date: today, glasses: toSave, updated_at: new Date().toISOString() },
            { onConflict: "user_id,date" },
          );
          if (error) {
            showFlareAlert("Could not update fluid input", error.message);
            void load();
            return;
          }
          invalidateDashboardSnapshot(user.id);
        })();
      }, 280);
    },
    [load, target, today, user.id],
  );

  const handleSaveTarget = useCallback(
    async (cups: number) => {
      setSavingTarget(true);
      try {
        await saveHydrationTarget(user.id, cups);
        setTarget(cups);
        setTargetOpen(false);
      } catch (error) {
        const message = error && typeof error === "object" && "message" in error ? String(error.message) : "Try again.";
        showFlareAlert("Could not save target", message);
      } finally {
        setSavingTarget(false);
      }
    },
    [user.id],
  );

  const handleResetConfirm = useCallback(async () => {
    setResetConfirmOpen(false);
    await saveHydrationReset(user.id, today);
    persistGlasses(0);
  }, [persistGlasses, today, user.id]);

  return (
    <InstructionScreenShell
      showInstruction={false}
      contentPaddingBottom={bottomScrollInset + 32}
      instruction={null}
      footer={
        <>
          <ConfirmModal
            visible={resetConfirmOpen}
            title="Reset progress"
            message="This will reset your fluid input progress for today and cannot be undone."
            confirmLabel="Reset"
            cancelLabel="Cancel"
            onCancel={() => setResetConfirmOpen(false)}
            onConfirm={handleResetConfirm}
          />
          <HydrationTargetSheet
            visible={targetOpen}
            value={target}
            saving={savingTarget}
            onClose={() => setTargetOpen(false)}
            onSave={(cups) => void handleSaveTarget(cups)}
          />
        </>
      }
      interactiveWhileInstruction={
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Daily Intake Guidelines for adults"
          onPress={() => navigation.navigate("AccountHelp", { expandSection: "hydration" })}
          style={({ pressed }) => [styles.hydrationHelpLinkPress, pressed && { opacity: 0.7 }]}
        >
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.book} size={16} color={c.textSecondary} />
          <Text style={[styles.hydrationHelpLink, { color: c.text }]}>Daily Intake Guidelines</Text>
        </Pressable>
      }
    >
      <LogHistoryCard style={styles.hydrationCard}>
        <View style={styles.hydrationCardBody}>
        <View
          pointerEvents="box-none"
          style={[
            styles.hydrationEditTargetSlot,
            editTargetFocused && {
              top: SPACING.md - HYDRATION_EDIT_TARGET_FOCUS * 2,
              right: SPACING.md - HYDRATION_EDIT_TARGET_FOCUS * 2,
              padding: HYDRATION_EDIT_TARGET_FOCUS,
              borderWidth: HYDRATION_EDIT_TARGET_FOCUS,
              borderColor: c.primary,
              borderRadius: RADIUS.pill,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit daily fluid target"
            onPress={() => setTargetOpen(true)}
            onFocus={() => setEditTargetFocused(true)}
            onBlur={() => setEditTargetFocused(false)}
            hitSlop={{ top: SPACING.sm, bottom: SPACING.sm }}
            style={[
              styles.hydrationEditTarget,
              { backgroundColor: c.isDark ? todayMaterial3(true).surface : todayMaterial3(false).onPrimary },
            ]}
          >
            {({ pressed }) => (
              <>
                {pressed ? (
                  <View
                    pointerEvents="none"
                    style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(94, 95, 72, 0.08)" }]}
                  />
                ) : null}
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.pencil} size={16} color={c.primary} />
                <Text style={[styles.hydrationEditTargetText, { color: c.primary }]}>Edit</Text>
              </>
            )}
          </Pressable>
        </View>
        <View style={styles.hydrationTrackerBody}>
          <HydrationProgressRing
            glasses={glasses}
            target={target}
            atGoal={atGoal}
            settled={glassesReady && targetReady}
          />

          <HydrationStepper
            value={glasses}
            min={0}
            max={Math.max(target, glasses)}
            onChange={persistGlasses}
            atGoal={atGoal}
            onReset={() => setResetConfirmOpen(true)}
          />
        </View>
        </View>
      </LogHistoryCard>
    </InstructionScreenShell>
  );
}

function reportRangeBounds(start: Date, end: Date): { from: Date; to: Date } {
  const from = new Date(start);
  from.setHours(0, 0, 0, 0);
  const to = new Date(end);
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

function reportStampInRange(raw: unknown, from: Date, to: Date): boolean {
  if (raw == null || raw === "") return false;
  const t = new Date(String(raw));
  if (Number.isNaN(t.getTime())) return false;
  return t >= from && t <= to;
}

function symptomLogInRange(row: { symptom_start_date?: string | null; symptom_end_date?: string | null; created_at?: string | null }, from: Date, to: Date): boolean {
  const startRaw = row.symptom_start_date;
  const start = startRaw ? new Date(startRaw) : null;
  if (!start || Number.isNaN(start.getTime())) return reportStampInRange(row.created_at, from, to);
  const end = row.symptom_end_date ? new Date(row.symptom_end_date) : new Date();
  if (Number.isNaN(end.getTime())) return start <= to && start >= from;
  return start <= to && end >= from;
}

function ReportsScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string>("");
  const [email, setEmail] = useState("");
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [startPickerOpen, setStartPickerOpen] = useState(false);
  const [endPickerOpen, setEndPickerOpen] = useState(false);
  const [pickerDraft, setPickerDraft] = useState<Date | null>(null);
  const [rangeError, setRangeError] = useState("");

  const onPickDate = (which: "start" | "end", event: { type?: string }, picked?: Date) => {
    if (which === "start") setStartPickerOpen(false);
    else setEndPickerOpen(false);
    setPickerDraft(null);
    if (event.type === "dismissed") return;
    if (Platform.OS === "android" && event.type !== "set") return;
    if (!picked) return;
    if (which === "start") setRangeStart(picked);
    else setRangeEnd(picked);
    setRangeError("");
  };

  const generate = async () => {
    if (!rangeStart || !rangeEnd) {
      setRangeError("Choose a start and end date.");
      return;
    }
    const { from, to } = reportRangeBounds(rangeStart, rangeEnd);
    if (from > to) {
      setRangeError("The end date needs to be on or after the start date.");
      return;
    }
    setRangeError("");
    setLoading(true);
    const [symptoms, meds, hydration, bowel, weight, appts] = await Promise.all([
      supabase.from(TABLES.LOG_SYMPTOMS).select("*").eq("user_id", user.id),
      supabase.from(TABLES.LOG_MEDICATIONS).select("*").eq("user_id", user.id),
      supabase.from(TABLES.DAILY_HYDRATION).select("*").eq("user_id", user.id),
      supabase.from(TABLES.BOWEL_MOVEMENTS).select("*").eq("user_id", user.id),
      supabase.from(TABLES.TRACK_WEIGHT).select("*").eq("user_id", user.id),
      supabase.from(TABLES.APPOINTMENTS).select("*").eq("user_id", user.id),
    ]);
    const symptomCount = (symptoms.data ?? []).filter((row) => symptomLogInRange(row, from, to)).length;
    const medCount = (meds.data ?? []).filter((row) => reportStampInRange(row.created_at, from, to)).length;
    const fluidCount = (hydration.data ?? []).filter((row) => reportStampInRange(row.date, from, to)).length;
    const bowelCount = (bowel.data ?? []).filter((row) => reportStampInRange(row.occurred_at, from, to)).length;
    const weightCount = (weight.data ?? []).filter((row) => reportStampInRange(row.date, from, to)).length;
    const apptCount = (appts.data ?? []).filter((row) => reportStampInRange(row.date, from, to)).length;
    const text = [
      `Period: ${formatUkDate(rangeStart)} to ${formatUkDate(rangeEnd)}`,
      `Symptoms: ${symptomCount}`,
      `Medication tracking logs: ${medCount}`,
      `Fluid input logs: ${fluidCount}`,
      `Bowel logs: ${bowelCount}`,
      `Weight logs: ${weightCount}`,
      `Appointments: ${apptCount}`,
    ].join("\n");
    setReport(text);
    setLoading(false);
  };

  const emailReport = async () => {
    const base = process.env.EXPO_PUBLIC_WEB_API_BASE_URL;
    if (!base) return showFlareAlert("Missing API base URL", "Set EXPO_PUBLIC_WEB_API_BASE_URL");
    const response = await fetch(`${base}/api/send-report-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clinicianEmail: email, reportText: report }),
    });
    if (!response.ok) {
      showFlareAlert("Email failed", "Could not send report email.");
      return;
    }
    showFlareAlert("Report sent", "Clinician email workflow completed.");
  };

  return (
    <>
    <InstructionScreenShell
      showInstruction={false}
      contentPaddingBottom={bottomScrollInset}
      instruction={null}
    >
      <Card style={styles.reportCard}>
        <View style={formSheetStyles.whenRow}>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>Start date</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start date"
              onPress={() => {
                setPickerDraft(rangeStart ?? new Date());
                setStartPickerOpen(true);
              }}
              style={[formSheetStyles.whenPill, fieldStyle]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.calendar} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
              <Text style={[formSheetStyles.whenPillText, { color: rangeStart ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {rangeStart ? formatUkDate(rangeStart) : "Select date"}
              </Text>
            </Pressable>
          </View>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>End date</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="End date"
              onPress={() => {
                setPickerDraft(rangeEnd ?? new Date());
                setEndPickerOpen(true);
              }}
              style={[formSheetStyles.whenPill, fieldStyle]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.calendar} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
              <Text style={[formSheetStyles.whenPillText, { color: rangeEnd ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {rangeEnd ? formatUkDate(rangeEnd) : "Select date"}
              </Text>
            </Pressable>
          </View>
        </View>
        {rangeError ? <Text style={[errTextStyle, styles.reportRangeError]}>{rangeError}</Text> : null}
        <View style={styles.reportGenerateWrap}>
          <PrimaryButton title={loading ? "Generating..." : "Generate report"} onPress={generate} noTopMargin />
        </View>
        <Text
          style={[styles.reportBox, { backgroundColor: c.reportBg, borderColor: c.reportBorder, color: c.text }]}
        >
          {report || "Generate to view summary."}
        </Text>
        <Text style={[flareInputStyles.label, styles.reportEmailLabel, { color: c.textSecondary }]}>Clinician email</Text>
        <FlareTextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Clinician email"
          autoCapitalize="none"
          style={styles.reportEmailInput}
        />
        <View style={styles.reportEmailButtonWrap}>
          <PrimaryButton title="Email report" onPress={emailReport} disabled={!report || !email} noTopMargin />
        </View>
      </Card>
    </InstructionScreenShell>
    {startPickerOpen && pickerDraft ? (
      <DateTimePicker
        value={pickerDraft}
        mode="date"
        display="default"
        maximumDate={rangeEnd ?? new Date()}
        onChange={(event, picked) => onPickDate("start", event, picked)}
      />
    ) : null}
    {endPickerOpen && pickerDraft ? (
      <DateTimePicker
        value={pickerDraft}
        mode="date"
        display="default"
        minimumDate={rangeStart ?? undefined}
        maximumDate={new Date()}
        onChange={(event, picked) => onPickDate("end", event, picked)}
      />
    ) : null}
    </>
  );
}

const NOTIFICATION_HELP_SECTIONS = [
  {
    label: "Phone settings",
    steps: [
      "Open your phone settings for Flare Care Mobile.",
      "Turn notifications on.",
    ],
  },
];

function NotificationHelpContent() {
  const c = useFlareColors();
  const [deviceSection] = NOTIFICATION_HELP_SECTIONS;

  return (
    <>
      <Text style={[logHistoryCardStyles.trackerIntro, styles.helpCardIntro, { color: c.textMuted }]}>
        If you&apos;re still not getting alerts, check that notifications are enabled for the app in your device settings.
      </Text>

      <View style={styles.remindersHelpPathItem}>
        <Text style={[styles.notificationHelpSectionTitle, { color: c.text }]}>{deviceSection.label}</Text>
        <View style={styles.notificationHelpStepList}>
          {deviceSection.steps.map((step) => (
            <View key={step} style={styles.notificationHelpStepRow}>
              <Text style={[styles.notificationHelpStepBullet, { color: c.primary }]}>•</Text>
              <Text style={[styles.text, styles.notificationHelpStepText, { color: c.textMuted }]}>{step}</Text>
            </View>
          ))}
        </View>
        <View style={styles.notificationHelpAction}>
          <PrimaryButton title="Open phone settings" onPress={() => void openAppNotificationSettings()} />
        </View>
      </View>
    </>
  );
}

function HydrationHelpContent() {
  const c = useFlareColors();
  const guidelineSteps = [
    `Aim for ${HYDRATION_TARGET} cups of fluid per day (around 250ml per cup).`,
    "Most adults need about 1.5–2 litres of fluid daily (roughly 6–8 cups).",
    "Water is usually the best choice, though other drinks also contribute to your fluid intake.",
    "You may need more fluids during hot weather, exercise, or a flare. Follow advice from your care team if it differs.",
  ];

  return (
    <>
      <Text style={[logHistoryCardStyles.trackerIntro, styles.helpCardIntro, { color: c.textMuted }]}>
        The guidelines below outline typical daily fluid intake recommendations for adults.
      </Text>
      <View style={styles.notificationHelpStepList}>
        {guidelineSteps.map((step) => (
          <View key={step} style={styles.notificationHelpStepRow}>
            <Text style={[styles.notificationHelpStepBullet, { color: c.primary }]}>•</Text>
            <Text style={[styles.text, styles.notificationHelpStepText, { color: c.textMuted }]}>{step}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.muted, styles.notificationHelpEmphasis, { color: c.textMuted, lineHeight: 20 }]}>
        This information is general guidance only and is not personal medical advice.
      </Text>
    </>
  );
}

function AppointmentSummaryHelpContent() {
  const c = useFlareColors();
  const steps = [
    "From Appointments, open the Summary tab.",
    "Choose a time period — a preset (2, 4, or 6 weeks) or a custom date range.",
    "Review each section: Health Overview, Next Appointment, and What Changed.",
    "Tap Share or Email to send your summary to your clinician.",
  ];

  return (
    <>
      <Text style={[logHistoryCardStyles.trackerIntro, styles.helpCardIntro, { color: c.textMuted }]}>
        Appointment Summary pulls together your recent logs so you can prepare for a visit.
      </Text>
      <View style={styles.notificationHelpStepList}>
        {steps.map((step) => (
          <View key={step} style={styles.notificationHelpStepRow}>
            <Text style={[styles.notificationHelpStepBullet, { color: c.primary }]}>•</Text>
            <Text style={[styles.text, styles.notificationHelpStepText, { color: c.textMuted }]}>{step}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.muted, styles.notificationHelpEmphasis, { color: c.textMuted, lineHeight: 20 }]}>
        Add upcoming appointments in Appointments so your summary can include your next visit.
      </Text>
    </>
  );
}

function NsaidHelpContent() {
  const c = useFlareColors();
  const examples = ["Ibuprofen", "Naproxen", "Aspirin"];

  return (
    <>
      <Text style={[logHistoryCardStyles.trackerIntro, styles.helpCardIntro, { color: c.textMuted }]}>
        NSAIDs are common painkillers. They’re useful to track because they can affect IBD symptoms for some people.
      </Text>
      <Text style={[styles.notificationHelpSectionTitle, { color: c.text }]}>Common examples</Text>
      <View style={styles.notificationHelpStepList}>
        {examples.map((name) => (
          <View key={name} style={styles.notificationHelpStepRow}>
            <Text style={[styles.notificationHelpStepBullet, { color: c.primary }]}>•</Text>
            <Text style={[styles.text, styles.notificationHelpStepText, { color: c.textMuted }]}>{name}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.muted, styles.notificationHelpEmphasis, { color: c.textMuted, lineHeight: 20 }]}>
        This is for your own records — not medical advice. Ask your clinician if you’re unsure about any medicine.
      </Text>
    </>
  );
}

function HelpSectionDropdown({
  title,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const c = useFlareColors();
  return (
    <Card style={{ marginBottom: SPACING.md }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={title}
        onPress={onToggle}
        style={[styles.helpSectionToggle, expanded && styles.helpSectionToggleExpanded]}
      >
        <Text style={[styles.helpSectionToggleTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
          {title}
        </Text>
        <Text
          style={[
            styles.helpSectionToggleMark,
            { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.regular },
          ]}
          accessibilityElementsHidden
        >
          {expanded ? "−" : "+"}
        </Text>
      </Pressable>
      {expanded ? <View style={styles.helpSectionBody}>{children}</View> : null}
    </Card>
  );
}

function AccountHelpScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hydrationOpen, setHydrationOpen] = useState(false);
  const [appointmentSummaryOpen, setAppointmentSummaryOpen] = useState(false);
  const [nsaidsOpen, setNsaidsOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const section = route.params?.expandSection;
      if (section === "notifications") {
        setNotificationsOpen(true);
        setHydrationOpen(false);
        setAppointmentSummaryOpen(false);
        setNsaidsOpen(false);
        navigation.setParams({ expandSection: undefined });
      } else if (section === "hydration") {
        setHydrationOpen(true);
        setNotificationsOpen(false);
        setAppointmentSummaryOpen(false);
        setNsaidsOpen(false);
        navigation.setParams({ expandSection: undefined });
      } else if (section === "appointmentSummary") {
        setAppointmentSummaryOpen(true);
        setNotificationsOpen(false);
        setHydrationOpen(false);
        setNsaidsOpen(false);
        navigation.setParams({ expandSection: undefined });
      } else if (section === "nsaids") {
        setNsaidsOpen(true);
        setNotificationsOpen(false);
        setHydrationOpen(false);
        setAppointmentSummaryOpen(false);
        navigation.setParams({ expandSection: undefined });
      }
    }, [navigation, route.params?.expandSection]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 24 }]}
      >
        <HelpSectionDropdown
          title="Notifications"
          expanded={notificationsOpen}
          onToggle={() => setNotificationsOpen((open) => !open)}
        >
          <NotificationHelpContent />
        </HelpSectionDropdown>
        <HelpSectionDropdown
          title="Daily Intake Guidelines"
          expanded={hydrationOpen}
          onToggle={() => setHydrationOpen((open) => !open)}
        >
          <HydrationHelpContent />
        </HelpSectionDropdown>
        <HelpSectionDropdown
          title="Appointments"
          expanded={appointmentSummaryOpen}
          onToggle={() => setAppointmentSummaryOpen((open) => !open)}
        >
          <AppointmentSummaryHelpContent />
        </HelpSectionDropdown>
        <HelpSectionDropdown
          title="NSAIDs"
          expanded={nsaidsOpen}
          onToggle={() => setNsaidsOpen((open) => !open)}
        >
          <NsaidHelpContent />
        </HelpSectionDropdown>
      </ScrollView>
    </View>
  );
}

function NotificationsScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const bottomScrollInset = useBottomTabScrollInset();
  const initialCache = getCachedReminderStatus();
  const [permissionGranted, setPermissionGranted] = useState(
    () => initialCache?.permissionGranted ?? false,
  );
  const [scheduled, setScheduled] = useState(() => initialCache?.scheduled ?? 0);
  const [statusReady, setStatusReady] = useState(() => initialCache !== null);
  const [lastError, setLastError] = useState("");

  useLayoutEffect(() => {
    let cancelled = false;
    void hydrateReminderStatusCache().then((cached) => {
      if (cancelled || !cached) return;
      setPermissionGranted(cached.permissionGranted);
      setScheduled(cached.scheduled);
      setStatusReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshReminderStatus = useCallback(async () => {
    if (!Notifications) return;
    try {
      await ensureLocalReminderNotificationsReady();
      let { status } = await Notifications.getPermissionsAsync();
      if (status === "undetermined") {
        const { status: nextStatus } = await Notifications.requestPermissionsAsync();
        status = nextStatus;
      }
      const granted = status === "granted";
      let scheduledCount = 0;
      if (granted) {
        await rescheduleLocalRemindersIfGranted(user.id);
        scheduledCount = await getLocalReminderScheduledCount();
        void registerExpoPushTokenBestEffort().catch(() => {});
      }
      await setCachedReminderStatus({ permissionGranted: granted, scheduled: scheduledCount });
      setPermissionGranted(granted);
      setScheduled(scheduledCount);
      setStatusReady(true);
      setLastError("");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not update reminder status.";
      setLastError(message);
      setStatusReady(true);
    }
  }, [user.id]);

  useFocusEffect(
    useCallback(() => {
      void refreshReminderStatus();
    }, [refreshReminderStatus]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void refreshReminderStatus();
      }
    });
    return () => subscription.remove();
  }, [refreshReminderStatus]);

  const reminderStatusSubtitle = !statusReady
    ? ""
    : !permissionGranted
      ? "Turn on notifications in your phone settings"
      : scheduled === 0
        ? "No reminders scheduled."
        : `You have ${scheduled} reminder${scheduled === 1 ? "" : "s"} scheduled`;

  const reminderStatusTitle = permissionGranted ? "Notifications on" : "Notifications off";

  const reminderStatusIcon = permissionGranted
    ? FLARE_CHROME_LUCIDE.notifications
    : FLARE_CHROME_LUCIDE.notificationsOff;
  const reminderChip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const reminderIconWell = 56;
  const reminderTitleLineHeight = FLARE_FONT_SIZE.pageTitle;
  const reminderTitleToSupportGap = SPACING.xs - (reminderIconWell - reminderTitleLineHeight) / 2;

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 16 }]}
      >
        <Card>
          <View style={styles.remindersStatusRow}>
            <View style={[styles.accountAvatarWell, { backgroundColor: reminderChip.circle }]}>
              <FlareLucideIcon
                icon={reminderStatusIcon}
                size={26}
                color={reminderChip.icon}
              />
            </View>
            <View style={styles.accountIdentityTextCol}>
              <View style={styles.remindersStatusTitleWrap}>
                <Text
                  style={{
                    color: c.text,
                    fontFamily: TYPOGRAPHY.fontFamily.bold,
                    fontSize: FLARE_FONT_SIZE.pageTitle,
                    lineHeight: reminderTitleLineHeight,
                  }}
                >
                  {reminderStatusTitle}
                </Text>
              </View>
              {reminderStatusSubtitle ? (
                <Text
                  style={[
                    styles.remindersStatusSubtitle,
                    {
                      color: c.textSecondary,
                      fontFamily: TYPOGRAPHY.fontFamily.regular,
                      marginTop: reminderTitleToSupportGap,
                    },
                  ]}
                >
                  {reminderStatusSubtitle}
                </Text>
              ) : null}
            </View>
          </View>

          {!statusReady ? (
            <View style={styles.remindersStatusLoading}>
              <ActivityIndicator size="small" color={c.primary} />
            </View>
          ) : !permissionGranted ? (
            <View style={styles.remindersSetupBlock}>
              <Text style={[styles.remindersBody, { color: c.textMuted, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {REMINDERS_SETUP_INTRO_OFF}
              </Text>
              <PrimaryButton title="Open phone settings" onPress={() => void openAppNotificationSettings()} />
            </View>
          ) : (
            <Text style={[styles.remindersBody, { color: c.textSecondary, marginTop: SPACING.lg, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              {scheduled > 0 ? REMINDERS_READY_BODY : REMINDERS_READY_NONE}
            </Text>
          )}

          {lastError ? (
            <Text style={[flareFieldErrorStyle(c, "wizard"), { marginTop: 12 }]}>{lastError}</Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notification help"
            onPress={() => navigation.navigate("AccountHelp", { expandSection: "notifications" })}
            style={({ pressed }) => [styles.remindersGuideLinkPress, pressed && { opacity: 0.7 }]}
          >
            <Text style={[styles.remindersGuideLink, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              Not getting alerts?
            </Text>
          </Pressable>
        </Card>
      </ScrollView>
    </View>
  );
}

const IBD_SYMPTOMS = [
  "Abdominal pain and cramping",
  "Diarrhea (sometimes bloody)",
  "Urgent need to have a bowel movement",
  "Feeling of incomplete bowel movement",
  "Nausea and vomiting",
  "Fatigue and low energy",
  "Unintended weight loss",
  "Loss of appetite",
  "Fever during flare-ups",
  "Joint pain and swelling",
];

const IBD_FLARECARE_HELPS = [
  "Log daily symptoms with severity ratings",
  "Record foods that may trigger symptoms",
  "Track patterns and trends over time",
  "Set medication and appointment reminders",
  "Track dosage and timing",
  "Generate reports for your doctor",
];

const IBD_TRIGGERS = [
  "Spicy foods, dairy, high-fiber foods, alcohol, and caffeine can trigger symptoms",
  "Emotional stress and anxiety can worsen symptoms and trigger flare-ups",
  "Viral or bacterial infections can trigger or worsen IBD symptoms",
];

function IbdBulletList({ items }: { items: string[] }) {
  const c = useFlareColors();
  return (
    <View style={styles.ibdBulletList}>
      {items.map((item) => (
        <View key={item} style={styles.ibdBulletRow}>
          <Text style={[styles.ibdBulletDot, { color: c.primary }]}>•</Text>
          <Text style={[styles.text, styles.ibdBulletText, { color: c.textMuted }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function IbdCheckList({ items }: { items: string[] }) {
  const c = useFlareColors();
  return (
    <View style={styles.ibdCheckList}>
      {items.map((item) => (
        <View key={item} style={styles.ibdCheckRow}>
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.check} size={16} color={c.primary} style={styles.ibdCheckIcon} />
          <Text style={[styles.text, styles.ibdCheckText, { color: c.textMuted }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function GuideBodyText({ children }: { children: string }) {
  const c = useFlareColors();
  return <Text style={[styles.text, styles.guideAccordionBodyText, { color: c.textMuted }]}>{children}</Text>;
}

function IbdScreen() {
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();

  return (
    <CollapsingTitleScrollScreen
      title="What is IBD?"
      titlePreset="informational"
      bottomInset={Math.max(insets.bottom, 16) + 48 + bottomScrollInset}
    >
      <NumberedAccordion
        numbered={false}
        intro="Inflammatory Bowel Disease (IBD) is a term used to describe disorders that involve chronic inflammation of your digestive tract. The two main types are Crohn's Disease and Ulcerative Colitis."
        sections={[
          {
            id: "crohns",
            title: "Crohn's Disease",
            body: (
              <IbdBulletList
                items={[
                  "Can affect any part of the digestive tract",
                  "Inflammation can be patchy with healthy areas in between",
                  "Can affect the full thickness of the bowel wall",
                  "May cause complications like fistulas and strictures",
                ]}
              />
            ),
          },
          {
            id: "ulcerative-colitis",
            title: "Ulcerative Colitis",
            body: (
              <IbdBulletList
                items={[
                  "Affects only the colon and rectum",
                  "Inflammation is continuous, starting from the rectum",
                  "Usually affects only the inner lining of the colon",
                  "May increase risk of colon cancer over time",
                ]}
              />
            ),
          },
          {
            id: "symptoms",
            title: "Common Symptoms",
            body: <IbdBulletList items={IBD_SYMPTOMS} />,
          },
          {
            id: "triggers",
            title: "Common Triggers",
            body: <IbdBulletList items={IBD_TRIGGERS} />,
          },
          {
            id: "flarecare-help",
            title: "How Flare Care Can Help",
            body: <IbdCheckList items={IBD_FLARECARE_HELPS} />,
          },
        ]}
      />
    </CollapsingTitleScrollScreen>
  );
}

function NutritionGuideScreen() {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();

  const categorySections = NUTRITION_CATEGORIES.map((category) => ({
    id: `category-${category.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    title: category.title,
    body: (
      <>
        <GuideBodyText>{category.description}</GuideBodyText>
        <View style={styles.guideAccordionListAfterSupport}>
          <IbdBulletList items={category.examples} />
        </View>
      </>
    ),
  }));

  return (
    <CollapsingTitleScrollScreen
      title="Nutrition Guide"
      titlePreset="informational"
      bottomInset={Math.max(insets.bottom, 16) + 48 + bottomScrollInset}
    >
      <NumberedAccordion
        numbered={false}
        intro={NUTRITION_GUIDE_INTRO}
        sections={[
          ...categorySections,
          {
            id: "ibd-foods",
            title: "IBD Foods",
            body: (
              <>
                <Text style={[styles.guideAccordionSubhead, { color: c.text }]}>Generally Safe</Text>
                <GuideBodyText>{NUTRITION_IBD_SAFE}</GuideBodyText>
                <Text style={[styles.guideAccordionSubhead, styles.guideAccordionIbdFoodGap, { color: c.text }]}>
                  Try Carefully
                </Text>
                <GuideBodyText>{NUTRITION_IBD_CAREFUL}</GuideBodyText>
                <Text style={[styles.guideAccordionSubhead, styles.guideAccordionIbdFoodGap, { color: c.text }]}>
                  Avoid During Flares
                </Text>
                <GuideBodyText>{NUTRITION_IBD_AVOID_FLARE}</GuideBodyText>
              </>
            ),
          },
          {
            id: "quick-tips",
            title: "Quick Food Tips",
            body: <IbdCheckList items={NUTRITION_QUICK_TIPS} />,
          },
          {
            id: "helpful-tips",
            title: "Helpful Tips",
            body: <IbdBulletList items={NUTRITION_HELPFUL_TIPS} />,
          },
          {
            id: "note",
            title: "Note",
            body: <GuideBodyText>{NUTRITION_GUIDE_NOTE}</GuideBodyText>,
          },
        ]}
      />
    </CollapsingTitleScrollScreen>
  );
}

/** Support — practical workplace topics (not a tracker / not legal advice). */
function IbdAtWorkScreen() {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();

  const sections = [
    ...IBD_AT_WORK_TOPICS.map((topic) => ({
      id: topic.id,
      title: topic.title,
      body: (
        <>
          <GuideBodyText>{topic.summary}</GuideBodyText>
          <View style={styles.guideAccordionListAfterSupport}>
            <IbdBulletList items={topic.points} />
          </View>
          <Text style={[styles.guideAccordionSubhead, styles.guideAccordionIbdFoodGap, { color: c.text }]}>
            Sources
          </Text>
          <View style={styles.guideAccordionListAfterSupport}>
            {topic.resources.map((resource) => (
              <Pressable
                key={resource.url}
                accessibilityRole="link"
                accessibilityLabel={`Open ${resource.label}`}
                onPress={() => Linking.openURL(resource.url).catch(() => {})}
                style={({ pressed }) => [styles.ibdAtWorkLinkRow, pressed && { opacity: 0.7 }]}
              >
                <Text style={[styles.ibdAtWorkLinkText, { color: c.link }]}>{resource.label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ),
    })),
    {
      id: "note",
      title: "Note",
      body: <GuideBodyText>{IBD_AT_WORK_NOTE}</GuideBodyText>,
    },
  ];

  return (
    <CollapsingTitleScrollScreen
      title="IBD at work"
      titlePreset="informational"
      bottomInset={Math.max(insets.bottom, 16) + 48 + bottomScrollInset}
    >
      <NumberedAccordion numbered={false} intro={IBD_AT_WORK_INTRO} sections={sections} />
    </CollapsingTitleScrollScreen>
  );
}

function AboutScreen() {
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();
  const version = Constants.expoConfig?.version ?? Constants.nativeApplicationVersion ?? "—";
  const nativeBuild = Constants.nativeBuildVersion;

  const aboutSupportEmail = () => {
    Linking.openURL("mailto:support@flarecare.app").catch(() => {});
  };

  return (
    <CollapsingTitleScrollScreen
      title="About"
      titlePreset="informational"
      bottomInset={Math.max(insets.bottom, 16) + 48 + bottomScrollInset}
    >
      <Text style={[styles.text, styles.aboutTagline, { color: c.textMuted }]}>
        A personal journey turned into a tool for the community
      </Text>

      <Text style={[styles.dashboardSectionTitleLeft, { color: c.text }]}>What is Flare Care?</Text>
      <Text style={[styles.text, styles.aboutBody, { color: c.textMuted }]}>
        Flare Care is a mobile app for IBD self-management. You can record symptoms, medications, fluid input, bowel
        movements, weight, and appointments; receive medication reminders; review summaries on your dashboard; prepare
        appointment briefs; and export reports to share with your clinician—all in one place on your device.
      </Text>
      <Text style={[styles.text, styles.aboutBody, { color: c.textMuted }]}>
        It is aimed at people living with IBD. The product was developed by Simon
        Sutherland, drawing on many years of personal experience managing Crohn&apos;s, to make consistent tracking simple
        enough to sustain between clinic visits.
      </Text>
      <Text style={[styles.text, styles.aboutBodyLast, { color: c.textMuted }]}>
        Flare Care does not provide medical advice, diagnosis, or treatment, and it is not a substitute for professional
        medical care. Always follow the advice of your qualified healthcare providers.
      </Text>

      <Text style={[styles.dashboardSectionTitleLeft, styles.aboutContactSectionTitle, { color: c.text }]}>Contact</Text>
      <Text style={[styles.text, styles.aboutBody, styles.aboutContactIntro, { color: c.textMuted }]}>
        For support, feedback, or feature requests, please email us using the address below.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Email Flare Care support"
        onPress={aboutSupportEmail}
        style={({ pressed }) => [styles.aboutSupportButton, pressed && styles.aboutSupportButtonPressed]}
      >
        <Text style={[styles.aboutSupportButtonText, { color: c.link }]}>support@flarecare.app</Text>
      </Pressable>

      <View style={styles.aboutFooter}>
        <Text style={[styles.muted, { color: c.textMuted, textAlign: "center" }]}>Version {version}</Text>
        {nativeBuild && nativeBuild !== version ? (
          <Text style={[styles.muted, { color: c.textMuted, textAlign: "center", marginTop: 4 }]}>Build {nativeBuild}</Text>
        ) : null}
      </View>
    </CollapsingTitleScrollScreen>
  );
}

const ACCOUNT_OPTION_ROUTES = [
  { label: "Information", route: "AccountInfo" as const },
  { label: "Security", route: "AccountSecurity" as const },
  { label: "Legal", route: "AccountLegal" as const },
  { label: "Help", route: "AccountHelp" as const },
];

function AccountInfoScreen({ user }: { user: SessionUser }) {
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 24 }]}
      >
        <Card>
          <View style={styles.personalFields}>
            <View style={styles.personalFieldRow}>
              <View style={styles.personalFieldText}>
                <Text
                  style={[
                    styles.personalFieldLabel,
                    { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                  ]}
                >
                  Account created
                </Text>
                <Text
                  style={[
                    styles.personalFieldValue,
                    { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
                  ]}
                >
                  {user.accountCreatedAt ? formatUkDate(user.accountCreatedAt) : "Not available"}
                </Text>
              </View>
            </View>
            <View style={styles.personalFieldRow}>
              <View style={styles.personalFieldText}>
                <Text
                  style={[
                    styles.personalFieldLabel,
                    { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                  ]}
                >
                  Sign-in method
                </Text>
                <Text
                  style={[
                    styles.personalFieldValue,
                    { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
                  ]}
                >
                  {user.signInMethodLabel ?? "Not available"}
                </Text>
              </View>
            </View>
            <View style={styles.personalFieldRow}>
              <View style={styles.personalFieldText}>
                <Text
                  style={[
                    styles.personalFieldLabel,
                    { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                  ]}
                >
                  Account ID
                </Text>
                <Text
                  selectable
                  style={[
                    styles.personalFieldValue,
                    { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
                  ]}
                >
                  {user.id}
                </Text>
              </View>
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

function AccountPersonalDetailsScreen({
  user,
  onUserUpdated,
}: {
  user: SessionUser;
  onUserUpdated: (next: SessionUser) => void;
}) {
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const displayName = user.displayName?.trim() || "Not set";
  const [nameOpen, setNameOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [emailStep, setEmailStep] = useState<"address" | "code">("address");
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const applyAuthUser = async (fallback?: Partial<SessionUser>) => {
    const { data } = await supabase.auth.getUser();
    if (data.user) onUserUpdated(sessionUserFromSupabaseAuthUser(data.user));
    else onUserUpdated({ ...user, ...fallback });
  };

  const openName = () => {
    setNameDraft(user.displayName?.trim() ?? "");
    setFieldError(null);
    setNameOpen(true);
  };

  const openEmail = () => {
    setEmailDraft(user.email?.trim() ?? "");
    setEmailStep("address");
    setCode("");
    setFieldError(null);
    setEmailOpen(true);
  };

  const saveName = async () => {
    const trimmed = nameDraft.trim();
    if (trimmed.length < 2) {
      setFieldError("Enter at least 2 characters");
      return;
    }
    setSaving(true);
    setFieldError(null);
    const { error } = await supabase.auth.updateUser({ data: { full_name: trimmed } });
    setSaving(false);
    if (error) {
      setFieldError(error.message);
      return;
    }
    await applyAuthUser({ displayName: trimmed });
    setNameOpen(false);
    showFlareAlert("Name saved", "Your name is updated on this account.");
  };

  const sendEmailChange = async () => {
    const next = emailDraft.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) {
      setFieldError("Enter a valid email");
      return;
    }
    if (next === (user.email ?? "").trim().toLowerCase()) {
      setFieldError("That is already your email");
      return;
    }
    setSaving(true);
    setFieldError(null);
    const { error } = await supabase.auth.updateUser({ email: next });
    setSaving(false);
    if (error) {
      setFieldError(error.message);
      return;
    }
    setCode("");
    setEmailStep("code");
  };

  const confirmEmailCode = async () => {
    const trimmed = code.trim();
    const next = emailDraft.trim().toLowerCase();
    if (!/^\d{6}$/.test(trimmed)) {
      setFieldError(trimmed ? "Code must be 6 digits" : "Code is required");
      return;
    }
    setSaving(true);
    setFieldError(null);
    let { error } = await supabase.auth.verifyOtp({
      email: next,
      token: trimmed,
      type: "email_change",
    });
    if (error && user.email) {
      const current = await supabase.auth.verifyOtp({
        email: user.email,
        token: trimmed,
        type: "email_change",
      });
      error = current.error;
    }
    if (error) {
      setSaving(false);
      setFieldError(error.message);
      return;
    }
    const { data } = await supabase.auth.getUser();
    const confirmed = data.user?.email?.trim().toLowerCase() === next;
    if (data.user) onUserUpdated(sessionUserFromSupabaseAuthUser(data.user));
    setSaving(false);
    setCode("");
    if (!confirmed) {
      setFieldError("That code is in. Enter the code from the other email.");
      return;
    }
    setEmailOpen(false);
    setEmailStep("address");
    showFlareAlert("Email updated", "This address is now the one on your account.");
  };

  const fieldStyle = formFieldStyle(c);

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 24 }]}
      >
        <Card>
          <View style={[styles.personalFields, styles.personalDetailsStack]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit full name"
            onPress={openName}
            style={styles.personalFieldRow}
          >
            <View style={styles.personalFieldText}>
              <Text
                style={[
                  styles.personalFieldLabel,
                  { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                ]}
              >
                Full name
              </Text>
              <Text
                numberOfLines={2}
                style={[
                  styles.personalFieldValue,
                  { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
                ]}
              >
                {displayName}
              </Text>
            </View>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={16} color={c.textSecondary} />
            <View pointerEvents="none" style={styles.personalNameDivider}>
              <Brown_separator />
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit email"
            onPress={openEmail}
            style={styles.personalFieldRow}
          >
            <View style={styles.personalFieldText}>
              <Text
                style={[
                  styles.personalFieldLabel,
                  { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                ]}
              >
                Email
              </Text>
              <Text
                numberOfLines={2}
                style={[
                  styles.personalFieldValue,
                  { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
                ]}
              >
                {user.email || "Not available"}
              </Text>
            </View>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={16} color={c.textSecondary} />
          </Pressable>
          </View>
        </Card>
      </ScrollView>

      <FormSheet
        visible={nameOpen}
        title="Full name"
        support="Choose the name you'd like displayed across your Flare Care app."
        saveLabel="Save"
        saving={saving}
        onClose={() => {
          if (!saving) setNameOpen(false);
        }}
        onSave={() => void saveName()}
      >
        <View>
          <SheetFieldLabel>Full name *</SheetFieldLabel>
          <FlareTextInput
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="Your name"
            placeholderTextColor={c.sheetPlaceholder}
            autoCapitalize="words"
            style={fieldStyle}
          />
          {fieldError ? <Text style={flareFieldErrorStyle(c, "input")}>{fieldError}</Text> : null}
        </View>
      </FormSheet>

      <FormSheet
        visible={emailOpen}
        title={emailStep === "code" ? "Enter code" : "Email"}
        support={
          emailStep === "code"
            ? `Enter the code sent to ${emailDraft.trim().toLowerCase()}. If your current address gets a code too, enter that one as well.`
            : "Enter your new email address. We'll send you a verification code to confirm the change."
        }
        saveLabel={emailStep === "code" ? "Confirm" : "Send code"}
        saving={saving}
        onClose={() => {
          if (saving) return;
          setEmailOpen(false);
          setEmailStep("address");
        }}
        onSave={() => void (emailStep === "code" ? confirmEmailCode() : sendEmailChange())}
      >
        {emailStep === "address" ? (
          <View>
            <SheetFieldLabel>Email *</SheetFieldLabel>
            <FlareTextInput
              value={emailDraft}
              onChangeText={setEmailDraft}
              placeholder="name@email.com"
              placeholderTextColor={c.sheetPlaceholder}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              style={fieldStyle}
            />
            {fieldError ? <Text style={flareFieldErrorStyle(c, "input")}>{fieldError}</Text> : null}
          </View>
        ) : (
          <View>
            <SheetFieldLabel>Code *</SheetFieldLabel>
            <FlareTextInput
              value={code}
              onChangeText={setCode}
              placeholder="6-digit code"
              placeholderTextColor={c.sheetPlaceholder}
              keyboardType="number-pad"
              style={fieldStyle}
            />
            {fieldError ? <Text style={flareFieldErrorStyle(c, "input")}>{fieldError}</Text> : null}
          </View>
        )}
      </FormSheet>
    </View>
  );
}

function AccountSecurityScreen({
  user,
  beginSignOutBlocking,
  endSignOutBlocking,
  finishSignOut,
  prepareSignOut,
  restoreAfterAbortedSignOut,
}: {
  user: SessionUser;
  beginSignOutBlocking: () => void;
  endSignOutBlocking: () => void;
  finishSignOut: () => Promise<void>;
  prepareSignOut: (reason: SignOutReason) => void;
  restoreAfterAbortedSignOut: () => Promise<void>;
}) {
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const [deleteAccountConfirmOpen, setDeleteAccountConfirmOpen] = useState(false);
  const deleteAccountInFlight = useRef(false);
  const seed = peekBioLockSnapshot();

  const [bioAvailable, setBioAvailable] = useState(() => seed?.available ?? false);
  const [bioOn, setBioOn] = useState(() => seed?.enabled ?? false);
  const [bioLabel, setBioLabel] = useState(() => seed?.label ?? "biometrics");
  const [bioReady, setBioReady] = useState(() => seed != null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const hydrated = await hydrateBioLockCacheFromStorage();
      if (!cancelled && hydrated) {
        setBioAvailable(hydrated.available);
        setBioOn(hydrated.enabled);
        setBioLabel(hydrated.label);
        setBioReady(true);
      }
      const snap = await loadBioLockSnapshot();
      if (cancelled) return;
      setBioAvailable((prev) => (prev === snap.available ? prev : snap.available));
      setBioOn((prev) => (prev === snap.enabled ? prev : snap.enabled));
      setBioLabel((prev) => (prev === snap.label ? prev : snap.label));
      setBioReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleBio = useCallback(
    async (next: boolean) => {
      if (next) {
        const ok = await authenticate("Unlock with fingerprint");
        if (!ok) return;
        await setLockEnabled(true);
        setBioOn(true);
      } else {
        await setLockEnabled(false);
        setBioOn(false);
      }
    },
    [bioLabel],
  );

  const handleDeleteAccountConfirm = useCallback(async () => {
    if (deleteAccountInFlight.current) return;
    deleteAccountInFlight.current = true;
    setDeleteAccountConfirmOpen(false);
    beginSignOutBlocking();
    try {
      const { error } = await supabase.rpc("delete_user_account");
      if (error) {
        await restoreAfterAbortedSignOut();
        showFlareAlert("Could not delete account", error.message);
        return;
      }
      prepareSignOut("account_deleted");
      await finishSignOut();
      await clearRememberedSession();
      await setAuthLegalAccepted(false);
      await clearNewUserIntroState(user.id);
      await clearAllHubTipsDismissed();
    } catch (e: unknown) {
      await restoreAfterAbortedSignOut();
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      showFlareAlert("Could not delete account", msg);
    } finally {
      deleteAccountInFlight.current = false;
      endSignOutBlocking();
    }
  }, [beginSignOutBlocking, endSignOutBlocking, finishSignOut, prepareSignOut, restoreAfterAbortedSignOut, user.id]);

  const unlockTitle = `Unlock with ${bioLabel === "biometrics" ? "biometrics" : bioLabel}`;
  const unlockHint = bioAvailable
    ? "Enable biometrics each time you open the app."
    : "Set up Face ID or fingerprint recognition in your device settings to use this.";

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 24 }]}
      >
        <Card>
          {bioReady ? (
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text
                  style={[
                    styles.settingTitle,
                    styles.settingCardTitle,
                    {
                      color: c.text,
                      fontFamily: TYPOGRAPHY.fontFamily.medium,
                      fontWeight: TYPOGRAPHY.fontWeight.medium,
                    },
                  ]}
                >
                  {unlockTitle}
                </Text>
                <Text
                  style={[
                    styles.settingHint,
                    styles.settingCardHint,
                    { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                  ]}
                >
                  {unlockHint}
                </Text>
              </View>
              <Pressable
                accessibilityRole="switch"
                accessibilityState={{ checked: bioOn, disabled: !bioAvailable }}
                accessibilityLabel={unlockTitle}
                disabled={!bioAvailable}
                android_ripple={null}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={() => void toggleBio(!bioOn)}
                style={styles.unlockSwitch}
              >
                <View
                  style={[
                    styles.unlockSwitchTrack,
                    {
                      backgroundColor: c.isDark ? c.surfaceSubtle : SLATE_SAGE_LIGHT.stillTrack,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.unlockSwitchThumb,
                    {
                      backgroundColor: c.isDark ? c.progressFill : c.primary,
                      left: bioOn ? 26 : 6,
                    },
                  ]}
                />
              </Pressable>
            </View>
          ) : (
            <View style={styles.securityTogglePlaceholder}>
              <ActivityIndicator color={c.primary} />
            </View>
          )}
        </Card>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete account"
          onPress={() => setDeleteAccountConfirmOpen(true)}
          android_ripple={null}
        >
          <Card style={{ marginTop: SPACING.lg }}>
            <View style={styles.settingRow}>
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={18} color={c.destructiveFill} />
              <Text
                style={[
                  styles.settingTitle,
                  styles.settingCardTitle,
                  {
                    color: c.text,
                    fontFamily: TYPOGRAPHY.fontFamily.medium,
                    fontWeight: TYPOGRAPHY.fontWeight.medium,
                    flex: 1,
                  },
                ]}
              >
                Delete account
              </Text>
            </View>
          </Card>
        </Pressable>

        <ConfirmModal
          visible={deleteAccountConfirmOpen}
          title="Delete account"
          calmDelete
          message={
            <>
              <Text
                style={{
                  color: todayMaterial3(c.isDark).onSurfaceVariant,
                  fontSize: TYPOGRAPHY.fontSize.md,
                  lineHeight: 20,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                }}
              >
                This will permanently delete your account and all your data. This can't be undone.
              </Text>
              <Text
                style={{
                  color: todayMaterial3(c.isDark).onSurfaceVariant,
                  fontSize: TYPOGRAPHY.fontSize.md,
                  lineHeight: 20,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                  marginTop: SPACING.sm,
                }}
              >
                Are you sure?
              </Text>
            </>
          }
          confirmLabel="Delete"
          cancelLabel="Cancel"
          confirmDanger
          onCancel={() => setDeleteAccountConfirmOpen(false)}
          onConfirm={() => void handleDeleteAccountConfirm()}
        />
      </ScrollView>
    </View>
  );
}

function LegalDiscRow({
  label,
  icon,
  onPress,
  showDivider,
}: {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  showDivider?: boolean;
}) {
  const c = useFlareColors();
  const m3 = todayMaterial3(c.isDark);
  const [wraps, setWraps] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.personalFieldRow, wraps ? styles.personalFieldRowAlignStart : null]}
    >
      <View style={[styles.legalIconDisc, { backgroundColor: m3.primary }]}>
        <FlareLucideIcon icon={icon} size={TRACK_TILES.iconSize} color={m3.onPrimary} />
      </View>
      <Text
        style={[
          styles.settingCardTitle,
          { flex: 1, color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
        ]}
        onTextLayout={(event) => {
          const next = event.nativeEvent.lines.length > 1;
          setWraps((prev) => (prev === next ? prev : next));
        }}
      >
        {label}
      </Text>
      <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={c.text} />
      {showDivider ? (
        <View pointerEvents="none" style={styles.personalNameDivider}>
          <Brown_separator />
        </View>
      ) : null}
    </Pressable>
  );
}

function AccountLegalScreen() {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 24 }]}
      >
        <Card style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg }}>
          <View style={styles.legalLinks}>
            <LegalDiscRow
              label="Privacy Policy"
              icon={FLARE_CHROME_LUCIDE.shield}
              showDivider
              onPress={() => navigation.navigate("LegalDocument", { document: "privacy" })}
            />
            <LegalDiscRow
              label="Terms of Use"
              icon={FLARE_CHROME_LUCIDE.card}
              onPress={() => navigation.navigate("LegalDocument", { document: "terms" })}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

/** Support links sit on the page as separate tiles. */
function SupportScreen() {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const supportTile = (icon: LucideIcon, label: string, support: string, onPress: () => void, spaced = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${support}`}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }, spaced ? { marginTop: SPACING.lg } : null]}
    >
      <Card>
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <View style={styles.settingTitleRow}>
              <FlareLucideIcon icon={icon} size={18} color={c.primary} />
              <Text
                style={[
                  styles.settingTitle,
                  styles.settingCardTitle,
                  {
                    color: c.text,
                    fontFamily: TYPOGRAPHY.fontFamily.medium,
                    fontWeight: TYPOGRAPHY.fontWeight.medium,
                    flex: 1,
                  },
                ]}
              >
                {label}
              </Text>
            </View>
            <Text
              style={[
                styles.settingHint,
                styles.settingHintWithIcon,
                styles.settingCardHint,
                { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
              ]}
            >
              {support}
            </Text>
          </View>
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={c.text} />
        </View>
      </Card>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 16 }]}
      >
        {supportTile(FLARE_CHROME_LUCIDE.book, "What is IBD?", "Understand Crohn's and ulcerative colitis", () => navigation.navigate("Ibd"))}
        {supportTile(
          FLARE_FEATURE_LUCIDE.intake,
          "Nutrition Guide",
          "Food categories and IBD diet tips",
          () => navigation.navigate("NutritionGuide"),
          true,
        )}
        <SectionLabel>Practical support</SectionLabel>
        {supportTile(
          FLARE_CHROME_LUCIDE.briefcase,
          "IBD at work",
          "Adjustments, toilet urgency, fatigue, and appointments",
          () => navigation.navigate("IbdAtWork"),
        )}
      </ScrollView>
    </View>
  );
}

function LegalDocumentScreen() {
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = useBottomTabScrollInset();
  const kind: LegalDocumentKind = route.params?.document === "terms" ? "terms" : "privacy";
  const title = kind === "terms" ? "Terms of Use" : "Privacy Policy";

  return (
    <CollapsingTitleScrollScreen
      title={title}
      titlePreset="informational"
      bottomInset={Math.max(insets.bottom, 16) + 48 + bottomScrollInset}
    >
      <LegalDocumentView kind={kind} />
    </CollapsingTitleScrollScreen>
  );
}

function SettingsScreen() {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const { appearancePreference, setAppearancePreference } = useFlareTheme();
  const darkOn = appearancePreference === "dark";

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomScrollInset + 16 },
        ]}
      >
        <Card>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <View style={styles.settingTitleRow}>
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.contrast} size={18} color={c.primary} />
                <Text
                  style={[
                    styles.settingTitle,
                    styles.settingCardTitle,
                    { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium, fontWeight: TYPOGRAPHY.fontWeight.medium, flex: 1 },
                  ]}
                >
                  Theme
                </Text>
              </View>
              <Text
                style={[
                  styles.settingHint,
                  styles.settingHintWithIcon,
                  styles.settingCardHint,
                  { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                ]}
              >
                Light or dark appearance
              </Text>
            </View>
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: darkOn }}
              accessibilityLabel="Theme"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => setAppearancePreference(darkOn ? "light" : "dark")}
              style={[
                styles.appearanceSwitchTrack,
                { backgroundColor: c.isDark ? c.surfaceSubtle : SLATE_SAGE_LIGHT.stillTrack },
              ]}
            >
              <View
                style={[
                  styles.appearanceSwitchIconSlot,
                  darkOn ? styles.appearanceSwitchIconLeft : styles.appearanceSwitchIconRight,
                ]}
                pointerEvents="none"
              >
                <FlareLucideIcon
                  icon={darkOn ? FLARE_CHROME_LUCIDE.moon : FLARE_CHROME_LUCIDE.sun}
                  size={12}
                  color={darkOn ? c.white : c.text}
                />
              </View>
              <View
                style={[
                  styles.appearanceSwitchThumb,
                  {
                    backgroundColor: c.isDark ? c.progressFill : c.primary,
                    alignSelf: darkOn ? "flex-end" : "flex-start",
                  },
                ]}
              />
            </Pressable>
          </View>
        </Card>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Push Notifications and Reminders"
          onPress={() => navigation.navigate("Reminders")}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <Card style={{ marginTop: SPACING.lg }}>
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <View style={styles.settingTitleRow}>
                  <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.notifications} size={18} color={c.primary} />
                  <Text
                    style={[
                      styles.settingTitle,
                      styles.settingCardTitle,
                      { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium, fontWeight: TYPOGRAPHY.fontWeight.medium, flex: 1 },
                    ]}
                  >
                    Push Notifications and Reminders
                  </Text>
                </View>
                <Text
                  style={[
                    styles.settingHint,
                    styles.settingHintWithIcon,
                    styles.settingCardHint,
                    { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
                  ]}
                >
                  Get reminders and updates.
                </Text>
              </View>
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={c.text} />
            </View>
          </Card>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function AccountScreen({
  user,
  beginSignOutBlocking,
  endSignOutBlocking,
  finishSignOut,
  prepareSignOut,
  restoreAfterAbortedSignOut,
}: {
  user: SessionUser;
  beginSignOutBlocking: () => void;
  endSignOutBlocking: () => void;
  finishSignOut: () => Promise<void>;
  prepareSignOut: (reason: SignOutReason) => void;
  restoreAfterAbortedSignOut: () => Promise<void>;
}) {
  const navigation = useNavigation<any>();
  const c = useFlareColors();
  const bottomScrollInset = useBottomTabScrollInset();
  const [deleteAccountConfirmOpen, setDeleteAccountConfirmOpen] = useState(false);
  const [nameWraps, setNameWraps] = useState(false);
  const [emailWraps, setEmailWraps] = useState(false);
  const identityWraps = nameWraps || emailWraps;
  const deleteAccountInFlight = useRef(false);

  const accountFirstName = useMemo(() => accountIdentityFirstLine(user), [user]);

  useEffect(() => {
    void loadBioLockSnapshot();
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadBioLockSnapshot();
    }, []),
  );

  const handleDeleteAccountConfirm = useCallback(async () => {
    if (deleteAccountInFlight.current) return;
    deleteAccountInFlight.current = true;
    setDeleteAccountConfirmOpen(false);
    // Cover the app while the delete RPC runs (blank, not Auth/dashboard).
    beginSignOutBlocking();
    try {
      const { error } = await supabase.rpc("delete_user_account");
      if (error) {
        await restoreAfterAbortedSignOut();
        showFlareAlert("Could not delete account", error.message);
        return;
      }
      const deletedUserId = user.id;
      // Set notice before session teardown so the next paint is SuccessNotice — not Auth.
      prepareSignOut("account_deleted");
      await finishSignOut();
      await clearRememberedSession();
      await setAuthLegalAccepted(false);
      await clearNewUserIntroState(deletedUserId);
      await clearAllHubTipsDismissed();
    } catch (e: unknown) {
      await restoreAfterAbortedSignOut();
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      showFlareAlert("Could not delete account", msg);
    } finally {
      deleteAccountInFlight.current = false;
      endSignOutBlocking();
    }
  }, [beginSignOutBlocking, endSignOutBlocking, finishSignOut, prepareSignOut, restoreAfterAbortedSignOut, user.id]);

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollInset + 24 }]}
      >
        <Card>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Personal Details, ${accountFirstName}, ${user.email || "Unknown user"}`}
            onPress={() => navigation.navigate("AccountPersonalDetails")}
            hitSlop={4}
            style={[styles.accountIdentityNavRow, c.isDark ? null : { backgroundColor: c.surfaceSubtle }]}
          >
            <View style={[styles.accountIdentityRow, identityWraps ? styles.accountIdentityRowAlignStart : null]}>
              <View style={[styles.accountAvatarWell, { backgroundColor: c.isDark ? c.iconDisc : c.tray }]}>
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.person} size={26} color={c.primary} />
              </View>
              <View style={styles.accountIdentityTextCol}>
                <Text
                  style={[styles.accountFirstName, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}
                  onTextLayout={(event) => {
                    const next = event.nativeEvent.lines.length > 1;
                    setNameWraps((prev) => (prev === next ? prev : next));
                  }}
                >
                  {accountFirstName}
                </Text>
                <Text
                  style={[styles.accountEmailLine, { color: c.textMuted, fontFamily: TYPOGRAPHY.fontFamily.regular }]}
                  onTextLayout={(event) => {
                    const next = event.nativeEvent.lines.length > 1;
                    setEmailWraps((prev) => (prev === next ? prev : next));
                  }}
                >
                  {user.email || "Unknown user"}
                </Text>
              </View>
            </View>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={c.text} />
          </Pressable>
        </Card>

        <View style={{ marginTop: SPACING.lg }}>
          {ACCOUNT_OPTION_ROUTES.map((item) => (
            <Card key={item.route} style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.label}
                onPress={() => navigation.navigate(item.route)}
                style={styles.personalFieldRow}
              >
                <Text
                  style={[
                    styles.settingCardTitle,
                    { flex: 1, color: c.text, fontFamily: TYPOGRAPHY.fontFamily.medium },
                  ]}
                >
                  {item.label}
                </Text>
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.forward} size={NAV_ROW_CHEVRON_SIZE} color={c.text} />
              </Pressable>
            </Card>
          ))}
        </View>

        <View style={styles.accountDeleteFooter}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete account"
            onPress={() => setDeleteAccountConfirmOpen(true)}
            hitSlop={8}
            style={styles.accountDeleteLink}
          >
            <Text style={[styles.accountDeleteLinkText, { color: c.destructiveFill, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              Delete account
            </Text>
          </Pressable>
          <Text style={[styles.accountDeleteHint, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            Permanently removes your account and data.
          </Text>
        </View>

        <ConfirmModal
          visible={deleteAccountConfirmOpen}
          title="Delete account"
          message={
            <>
              <Text
                style={{
                  color: c.textMuted,
                  fontSize: TYPOGRAPHY.fontSize.md,
                  lineHeight: 20,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                }}
              >
                This will permanently delete your account and all your data. This can't be undone.
              </Text>
              <Text
                style={{
                  color: c.textMuted,
                  fontSize: TYPOGRAPHY.fontSize.md,
                  lineHeight: 20,
                  fontFamily: TYPOGRAPHY.fontFamily.regular,
                  marginTop: SPACING.sm,
                }}
              >
                Are you sure?
              </Text>
            </>
          }
          confirmLabel="Delete"
          cancelLabel="Cancel"
          confirmDanger
          onCancel={() => setDeleteAccountConfirmOpen(false)}
          onConfirm={handleDeleteAccountConfirm}
        />
      </ScrollView>
    </View>
  );
}

const AppStack = createNativeStackNavigator();

/** Android native-stack turns the screen swipe off and waits for the system back event. */
const ANDROID_BACK_EDGE = 32;
const ANDROID_BACK_SWIPE = 72;

function AndroidBackEdge({ children }: { children: React.ReactElement }) {
  const claimed = useRef(false);
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gesture) =>
        gesture.x0 <= ANDROID_BACK_EDGE &&
        gesture.dx > 12 &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
      onPanResponderGrant: () => {
        claimed.current = true;
      },
      onPanResponderTerminate: () => {
        claimed.current = false;
      },
      onPanResponderRelease: (_, gesture) => {
        if (!claimed.current || gesture.dx < ANDROID_BACK_SWIPE) return;
        claimed.current = false;
        DeviceEventEmitter.emit("hardwareBackPress");
      },
    }),
  ).current;

  if (Platform.OS !== "android") return children;

  return (
    <View style={styles.androidBackEdge} {...pan.panHandlers}>
      {children}
    </View>
  );
}

/**
 * Progress modal → Meds/Hydration: land under a solid cover with no slide
 * (same idea as AppEntryShell / alert holdUntilDismissed — cover stays until paint).
 */
let suppressNextPushAnimation = false;

function MainBottomTabBar({
  routeName,
  navigationRef,
  onSelect,
}: {
  routeName: string;
  navigationRef: NavigationContainerRef<Record<string, object | undefined>> | null;
  onSelect: (target: "Today" | "Track" | "Care" | "Me") => void;
}) {
  const { colors } = useFlareTheme();
  const c = useFlareColors();
  const insets = useSafeAreaInsets();
  const { chrome } = useListSelectionChrome();
  const selectionChrome = chrome?.routeName === routeName ? chrome : null;
  const m3 = todayMaterial3(c.isDark);

  const tabIcon = (icon: typeof FLARE_TAB_LUCIDE.today, active: boolean) => (
    <View
      style={[
        styles.bottomTabIconSlot,
        active ? styles.bottomTabActiveIcon : null,
        active ? { backgroundColor: m3.primary } : null,
      ]}
    >
      <FlareLucideIcon
        icon={icon}
        size={TAB_BAR.iconSize}
        color={active ? m3.onPrimary : m3.onSurfaceVariant}
      />
    </View>
  );

  if (!BOTTOM_BAR_VISIBLE_ROUTES.has(routeName) && !selectionChrome) {
    return null;
  }

  const go = (target: "Today" | "Track" | "Care" | "Me") => {
    onSelect(target);
    navigationRef?.navigate(target as never);
  };

  const item = (
    target: "Today" | "Track" | "Care" | "Me",
    icon: ({ active }: { active: boolean }) => React.ReactNode,
    label: string,
  ) => {
    const active =
      routeName === target ||
      (target === "Today" &&
        (routeName === "Dashboard" ||
          routeName === "Meds" ||
          routeName === "Appointments" ||
          routeName === "AppointmentsPast" ||
          routeName === "LatestNews" ||
          routeName === "Hydration" ||
          routeName === "Weight" ||
          routeName === "Output" ||
          routeName === "Intake" ||
          routeName === "Bowel" ||
          routeName === "MedicalSupplies" ||
          routeName === "MedicalSuppliesSetup" ||
          routeName === "MedicalSupplyRequest" ||
          routeName === "MedicalSupplyOrder")) ||
      (target === "Care" && routeName === "Reports") ||
      (target === "Track" &&
        (routeName === "Trends" ||
          routeName === "SymptomHistory" ||
          routeName === "MedicationTrackingHistory" ||
          routeName === "History" ||
          routeName === "Activity" ||
          routeName === "Wellbeing")) ||
      (target === "Me" && routeName === "Account");
    const tone = active ? m3.onSurface : m3.onSurfaceVariant;
    return (
      <Pressable
        key={target}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => go(target)}
        style={styles.bottomTabItem}
      >
        {icon({ active })}
        <Text
          style={[
            styles.bottomTabLabel,
            {
              color: tone,
              fontFamily: active ? textRoles.navLabelActive.fontFamily : textRoles.navLabel.fontFamily,
              letterSpacing: smallTextTracking(c.isDark, TAB_BAR.labelFontSize),
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  const deleteSlot = selectionChrome ? (
    <Pressable
      key="delete-selected"
      accessibilityRole="button"
      accessibilityLabel="Delete selected"
      accessibilityState={{ disabled: selectionChrome.deleteDisabled }}
      disabled={selectionChrome.deleteDisabled}
      onPress={selectionChrome.onDelete}
      style={styles.bottomTabItem}
    >
      <View style={styles.bottomTabIconSlot}>
        <FlareLucideIcon
          icon={FLARE_TAB_LUCIDE.delete}
          size={TAB_BAR.iconSize}
          color={selectionChrome.deleteDisabled ? colors.navInactive : c.destructiveFill}
        />
      </View>
      <Text
        style={[
          styles.bottomTabLabel,
          { color: selectionChrome.deleteDisabled ? colors.navInactive : c.destructiveFill },
        ]}
      >
        Delete
      </Text>
    </Pressable>
  ) : (
    item(
      "Me",
      ({ active }) => tabIcon(FLARE_TAB_LUCIDE.me, active),
      "Profile",
    )
  );

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.bottomTabBarFloat,
        {
          paddingBottom: insets.bottom + TAB_BAR.insetBottom,
          paddingHorizontal: TAB_BAR.insetHorizontal,
        },
      ]}
    >
      <View
        style={[
          styles.bottomTabBarWrap,
          {
            backgroundColor: m3.surfaceContainerHighest,
            borderColor: c.cardBorder,
            height: TAB_BAR.height,
            borderRadius: TAB_BAR.borderRadius,
            borderWidth: TAB_BAR.borderWidth,
            shadowColor: m3.navShadow.shadowColor,
            shadowOpacity: m3.navShadow.shadowOpacity,
            shadowRadius: m3.navShadow.shadowRadius,
            shadowOffset: m3.navShadow.shadowOffset,
            elevation: m3.navShadow.elevation,
            paddingTop: TAB_BAR.padTop,
            paddingHorizontal: TAB_BAR.padHorizontal,
            paddingBottom: TAB_BAR.padBottom,
          },
        ]}
      >
        {item(
          "Today",
          ({ active }) => tabIcon(FLARE_TAB_LUCIDE.today, active),
          "Today",
        )}
        {item(
          "Track",
          ({ active }) => tabIcon(FLARE_TAB_LUCIDE.track, active),
          "Track",
        )}
        {item(
          "Care",
          ({ active }) => tabIcon(FLARE_TAB_LUCIDE.care, active),
          "Care",
        )}
        {deleteSlot}
      </View>
    </View>
  );
}
function AppTabs({
  user,
  onLogout,
  beginSignOutBlocking,
  endSignOutBlocking,
  prepareSignOut,
  finishSignOut,
  restoreAfterAbortedSignOut,
  onAppShellReady,
  onUserUpdated,
}: {
  user: SessionUser;
  onLogout: (reason?: SignOutReason) => void | Promise<void>;
  onUserUpdated: (next: SessionUser) => void;
  beginSignOutBlocking: () => void;
  endSignOutBlocking: () => void;
  prepareSignOut: (reason: SignOutReason) => void;
  finishSignOut: () => Promise<void>;
  restoreAfterAbortedSignOut: () => Promise<void>;
  /** Fires once the root navigator has laid out — use to hide the post-login entry blocker. */
  onAppShellReady?: () => void;
}) {
  const { nav, colors } = useFlareTheme();
  const navigationRef = useNavigationContainerRef<Record<string, object | undefined>>();
  const [focusRouteName, setFocusRouteName] = useState("Today");
  const pendingReminderNavRef = useRef<Awaited<ReturnType<typeof consumeReminderNotificationResponse>>>(null);
  const lastReminderNavKeyRef = useRef<string | null>(null);

  const clearStoredReminderNotificationResponse = useCallback(() => {
    Notifications?.clearLastNotificationResponse?.();
    void Notifications?.clearLastNotificationResponseAsync?.();
  }, []);

  const openReminderNotificationTarget = useCallback(
    (target: NonNullable<Awaited<ReturnType<typeof consumeReminderNotificationResponse>>>) => {
      const navKey =
        target.kind === "medication"
          ? `medication:${target.medicationId}`
          : target.kind === "appointment"
            ? `appointment:${target.appointmentId}`
            : `medicalSupply:${target.kitId}`;
      if (lastReminderNavKeyRef.current === navKey) return;
      lastReminderNavKeyRef.current = navKey;
      setTimeout(() => {
        if (lastReminderNavKeyRef.current === navKey) lastReminderNavKeyRef.current = null;
      }, 1500);
      if (navigationRef.isReady()) {
        navigateFromReminderNotification(navigationRef, target);
      } else {
        pendingReminderNavRef.current = target;
      }
    },
    [navigationRef],
  );

  const processReminderNotificationResponse = useCallback(
    (response: unknown) => {
      void (async () => {
        if (await wasReminderNotificationResponseHandled(response)) {
          clearStoredReminderNotificationResponse();
          return;
        }
        const target = await consumeReminderNotificationResponse(response);
        clearStoredReminderNotificationResponse();
        if (!target) return;
        openReminderNotificationTarget(target);
      })();
    },
    [clearStoredReminderNotificationResponse, openReminderNotificationTarget],
  );

  useEffect(() => {
    if (!Notifications?.addNotificationResponseReceivedListener) return;
    let subscription: { remove: () => void } | undefined;

    void (async () => {
      let ignoreNextListener = false;

      if (Notifications.getLastNotificationResponseAsync) {
        const response = await Notifications.getLastNotificationResponseAsync();
        if (response) {
          if (await wasReminderNotificationResponseHandled(response)) {
            clearStoredReminderNotificationResponse();
            ignoreNextListener = true;
          } else {
            const target = await consumeReminderNotificationResponse(response);
            clearStoredReminderNotificationResponse();
            if (target) {
              openReminderNotificationTarget(target);
              ignoreNextListener = true;
            }
          }
        } else {
          clearStoredReminderNotificationResponse();
        }
      }

      subscription = Notifications.addNotificationResponseReceivedListener((response: unknown) => {
        if (ignoreNextListener) {
          ignoreNextListener = false;
          void markReminderNotificationResponseHandled(response);
          clearStoredReminderNotificationResponse();
          return;
        }
        processReminderNotificationResponse(response);
      });
    })();

    return () => subscription?.remove();
  }, [
    clearStoredReminderNotificationResponse,
    openReminderNotificationTarget,
    processReminderNotificationResponse,
  ]);

  const MedsScreenRoute = useMemo(
    () =>
      function MedsScreenRoute() {
        return <MedicationsScreen user={user} />;
      },
    [user.id],
  );

  const syncFocusRoute = useCallback(() => {
    const name = navigationRef.getCurrentRoute()?.name;
    if (!name) return;
    handleListExpansionNavigationRouteChange(user.id, name);
    setFocusRouteName((prev) => (prev === name ? prev : name));
  }, [navigationRef, user.id]);

  const onNavigationReady = useCallback(() => {
    syncFocusRoute();
    const pending = pendingReminderNavRef.current;
    if (pending) {
      pendingReminderNavRef.current = null;
      navigateFromReminderNotification(navigationRef, pending);
      clearStoredReminderNotificationResponse();
    }
    // Two frames so the stack/header can settle before lifting the anti-drop cover
    // (especially after new-user intro → dashboard remount).
    requestAnimationFrame(() => {
      requestAnimationFrame(() => onAppShellReady?.());
    });
  }, [clearStoredReminderNotificationResponse, navigationRef, onAppShellReady, syncFocusRoute]);

  const headerOptions = ({ navigation, route }: { navigation: any; route: { name: string; params?: { document?: string } } }) => {
    const isDashboard = route.name === "Dashboard";
    const isTabRoot =
      route.name === "Today" || route.name === "Track" || route.name === "Care" || route.name === "Me";
    const isAbout = route.name === "About";
    const isIbd = route.name === "Ibd";
    const isNutritionGuide = route.name === "NutritionGuide";
    const isIbdAtWork = route.name === "IbdAtWork";
    const isLegalDocument = route.name === "LegalDocument";
    const isAccount = route.name === "Account";
    const isLogs = route.name === "Logs";
    const isAppointmentBrief = route.name === "AppointmentBrief";
    const isReminders = route.name === "Reminders";
    const isMyTools = route.name === "MyTools";
    const titleForRoute: Record<string, string> = {
      Logs: "Logs",
      History: "History",
      Activity: "Your activity",
      SymptomHistory: "Symptom Logs",
      SymptomDetail: "Log Details",
      MedicationTrackingHistory: "Medication Logs",
      MedicationLogDetail: "Log Details",
      SymptomLogWizard: "Log Symptoms",
      MedicationTrackingWizard: "Medications",
      WellbeingWizard: "My Wellbeing",
      AccountInfo: "Information",
      AccountPersonalDetails: "Personal details",
      AccountSecurity: "Security",
      AccountLegal: "Legal",
      AccountHelp: "Help",
      Settings: "Settings",
      Info: "Info",
      Support: "Support",
      OutAbout: "Out & About",
      GoingOut: "Going Out",
      FindToilet: "Find a Toilet",
      MyCard: "My IBD Card",
      MyTools: "My tools",
      Reminders: "Reminders",
      Hydration: "Fluid input",
      Meds: "My Meds",
      MedicationDetail: "Medication",
      Bowel: "",
      Wellbeing: "Wellbeing Logs",
      WellbeingLogDetail: "Log Details",
      BowelLogDetail: "Bowel Log",
      BristolGuide: "Bristol Stool Chart",
      Weight: "",
      WeightLogDetail: "Weight Log",
      Output: "",
      OutputLogDetail: "Fluid Output log",
      Intake: "",
      IntakeLogDetail: "Food & Drink",
      Appointments: "",
      AppointmentsPast: "",
      AppointmentDetail: "Appointment",
      AppointmentBrief: "Appointment Summary",
      AppointmentBriefCustomRange: "Custom Range",
      AppointmentBriefResult: "Your Summary",
      AppointmentBriefHealth: "Health Overview",
      AppointmentBriefNext: "Next Appointment",
      AppointmentBriefChanges: "What Changed",
      LatestNews: "Latest news",
      MedicalSupplies: "Supplies",
      MedicalSuppliesSetup: "",
      MedicalSupplyOrder: "Order",
      MedicalSupplyRequest: "Send request",
      Trends: "",
      Reports: "Reports",
    };
    const isSymptomLogWizard = route.name === "SymptomLogWizard";
    const isMedicationTrackingWizard = route.name === "MedicationTrackingWizard";
    const isWellbeingWizard = route.name === "WellbeingWizard";

    const headerHidesOverflowMenu =
      route.name === "Settings" ||
      route.name === "SymptomLogWizard" ||
      route.name === "MedicationTrackingWizard" ||
      route.name === "WellbeingWizard" ||
      route.name === "Meds" ||
      route.name === "MedicationDetail" ||
      route.name === "MedicalSupplyOrder" ||
      route.name === "Reports" ||
      route.name === "Trends" ||
      route.name === "Weight" ||
      route.name === "WeightLogDetail" ||
      route.name === "Output" ||
      route.name === "OutputLogDetail" ||
      route.name === "Intake" ||
      route.name === "IntakeLogDetail" ||
      route.name === "Appointments" ||
      route.name === "AppointmentsPast" ||
      route.name === "AppointmentDetail" ||
      route.name === "AppointmentBrief" ||
      route.name === "AppointmentBriefCustomRange" ||
      route.name === "AppointmentBriefResult" ||
      route.name === "AppointmentBriefHealth" ||
      route.name === "AppointmentBriefNext" ||
      route.name === "AppointmentBriefChanges" ||
      route.name === "Hydration" ||
      route.name === "Bowel" ||
      route.name === "Wellbeing" ||
      route.name === "WellbeingLogDetail" ||
      route.name === "BowelLogDetail" ||
      route.name === "BristolGuide" ||
      route.name === "History" ||
      route.name === "Activity" ||
      route.name === "SymptomHistory" ||
      route.name === "SymptomDetail" ||
      route.name === "MedicationTrackingHistory" ||
      route.name === "MedicationLogDetail" ||
      route.name === "MedicalSupplies" ||
      route.name === "MedicalSuppliesSetup" ||
      route.name === "MedicalSupplyRequest" ||
      route.name === "MyTools" ||
      route.name === "OutAbout" ||
      route.name === "GoingOut" ||
      route.name === "FindToilet";

    const headerRightContent = route.name === "BristolGuide" ? (
      <InfoHintButton
        title="Bristol Stool Chart"
        message="Types range from 1 (firmest) to 7 (loosest). Types 3–4 are often considered ideal. Types 1–2 are harder, while 5–7 are looser."
        accessibilityLabel="About Bristol Stool Chart"
      />
    ) : isMyTools ? (
      <InfoHintButton
        title="My tools"
        message={MY_TOOLS_HINT}
        accessibilityLabel="About My tools"
      />
    ) : isLogs ? (
      <View style={styles.headerRightCluster}>
        <InfoHintButton
          title="Your Logs"
          message="Your Logs hub keeps all your Check-in entries together in one place. Tap a row to view its history."
          accessibilityLabel="About Logs"
        />
        <HeaderOverflowMenu
          navigation={navigation}
          routeName={route.name}
          edgePadding={SCREEN_EDGE_PADDING}
          compact
        />
      </View>
    ) : isTabRoot ? (
      <HeaderOverflowMenu
        navigation={navigation}
        routeName={route.name}
        edgePadding={SCREEN_EDGE_PADDING}
        compact
      />
    ) : headerHidesOverflowMenu ? null : (
      <HeaderOverflowMenu
          navigation={navigation}
          routeName={route.name}
          edgePadding={SCREEN_EDGE_PADDING}
          tap48={route.name === "MyCard"}
        />
    );

    return {
      headerTitle: isDashboard
        ? ""
        : isAbout
            ? ""
            : isIbd
            ? ""
            : isNutritionGuide
            ? ""
            : isIbdAtWork
            ? ""
            : isLegalDocument
              ? ""
            : isAccount
              ? "Account"
              : isLogs
                ? "Logs"
              : isAppointmentBrief
                ? () => (
                    <View style={styles.headerTitleWithHint}>
                      <InfoHintButton
                        title="Appointment Summary"
                        message="Generate a health summary from your records for your next appointment. Choose a suggested period or select your own dates."
                        accessibilityLabel="About Appointment Summary"
                      />
                      <Text
                        style={{
                          fontFamily: FLARE_FONT_FAMILY.greeting,
                          fontSize: FLARE_FONT_SIZE.navTitle,
                          color: colors.text,
                        }}
                      >
                        Appointment Summary
                      </Text>
                    </View>
                  )
              : isReminders
                ? "Reminders"
                : isSymptomLogWizard || isMedicationTrackingWizard || isWellbeingWizard
                  ? ""
                  : route.name === "MedicalSuppliesSetup"
                    ? ""
                  : route.name === "MedicalSupplyOrder"
                    ? String((route.params as { orderName?: string } | undefined)?.orderName ?? "").trim() ||
                      "Order"
                    : titleForRoute[route.name] ?? "",
      headerTitleAlign: "center",
      headerLargeTitleEnabled: false,
      headerLargeTitleShadowVisible: false,
      headerStyle: { backgroundColor: route.name === "MyCard" ? todayMaterial3(colors.isDark).surface : colors.screenSolid },
      headerTitleStyle: {
        fontFamily: FLARE_FONT_FAMILY.greeting,
        fontSize: FLARE_FONT_SIZE.navTitle,
        color: colors.text,
      },
      headerTintColor: colors.textMuted,
      headerShadowVisible: false,
      contentStyle: {
        backgroundColor: route.name === "MyCard" ? todayMaterial3(colors.isDark).surface : colors.screenSolid,
        // Tab roots have no header title. My Meds keeps 16 (SPACING.lg) from the bar to Done / Still to take.
        ...(isTabRoot ? { paddingTop: SPACING.lg } : null),
      },
      headerBackVisible: false,
      /** Match `styles.screen` horizontal inset so header controls line up with cards. */
      headerRightContainerStyle: { paddingRight: SCREEN_EDGE_PADDING, paddingLeft: 0 },
      /** Avoid stacking default header padding with our own — keeps chevron near the leading edge. */
      headerLeftContainerStyle: { paddingLeft: 0, marginLeft: 0 },
      headerLeft:
        !isDashboard &&
        !isTabRoot &&
        !isSymptomLogWizard &&
        !isMedicationTrackingWizard &&
        !isWellbeingWizard &&
        !isAccount &&
        !isLogs &&
        !isReminders
          ? () => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                hitSlop={route.name === "MyCard" ? undefined : { top: 10, bottom: 10, left: 8, right: 20 }}
                onPress={() => {
                  if (navigation.canGoBack()) navigation.goBack();
                  else navigation.navigate("Today");
                }}
                style={route.name === "MyCard" ? styles.headerBackButton48 : styles.headerBackButton}
              >
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.back} size={HEADER_CHROME_ICON_SIZE} color={colors.text} />
              </Pressable>
            )
          : undefined,
      headerRight: headerRightContent ? () => headerRightContent : undefined,
      headerShown: true,
      freezeOnBlur: true,
      /** Progress modal open uses a one-shot `none` so the cover can lift onto a settled screen. */
      animation: suppressNextPushAnimation ? ("none" as const) : ("default" as const),
    } as const;
  };

  return (
    <NavigationContainer ref={navigationRef} theme={nav} onReady={onNavigationReady} onStateChange={syncFocusRoute}>
      <ListSelectionChromeProvider>
        <View style={{ flex: 1, backgroundColor: colors.screenSolid }}>
          <View style={{ flex: 1 }}>
            <AppStack.Navigator
              initialRouteName="Today"
              screenOptions={headerOptions as any}
              screenLayout={({ children }) => (
                <AndroidBackEdge>
                  <View style={{ flex: 1, backgroundColor: colors.screenSolid }}>
                    <AuroraBackground light={!colors.isDark} />
                    {children}
                  </View>
                </AndroidBackEdge>
              )}
            >
            <AppStack.Screen name="Today">
              {() => <TodayScreen key={user.id} user={user} />}
            </AppStack.Screen>
            <AppStack.Screen name="Track">
              {() => <TrackScreen key={user.id} user={user} />}
            </AppStack.Screen>
            <AppStack.Screen name="History">{() => <HistoryScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Activity">{() => <ActivityScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Care">
              {() => <CareScreen key={user.id} user={user} />}
            </AppStack.Screen>
            <AppStack.Screen name="Me">
              {() => (
                <MeScreen key={user.id} user={user} onLogout={onLogout} />
              )}
            </AppStack.Screen>
            <AppStack.Screen name="Dashboard">
              {() => <RetiredDashboardRedirect />}
            </AppStack.Screen>
            <AppStack.Screen name="Logs">{() => <LogsScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="SymptomHistory">{() => <SymptomHistoryScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="SymptomDetail">{() => <SymptomDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicationTrackingHistory">{() => <MedicationTrackingHistoryScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicationLogDetail">{() => <MedicationLogDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="SymptomLogWizard">{() => <SymptomLogWizardScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicationTrackingWizard">{() => <MedicationTrackingWizardScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Hydration">{() => <HydrationScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Weight">{() => <WeightScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="WeightLogDetail">{() => <WeightLogDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Output">{() => <OutputScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="OutputLogDetail">{() => <OutputLogDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Intake">{() => <IntakeScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="IntakeLogDetail">{() => <IntakeLogDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Trends">{() => <TrendsScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Bowel">{() => <BowelScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Wellbeing">{() => <WellbeingScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="WellbeingWizard">{() => <WellbeingWizardScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="WellbeingLogDetail">{() => <WellbeingLogDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="BowelLogDetail">{() => <BowelLogDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="BristolGuide">{() => <BristolGuideScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Appointments">{() => <AppointmentsScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentsPast">{() => <AppointmentsPastScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentDetail">{() => <AppointmentDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentBrief">{() => <AppointmentBriefScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentBriefCustomRange">{() => <AppointmentBriefCustomRangeScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentBriefResult">{() => <AppointmentBriefResultScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentBriefHealth">{() => <AppointmentBriefHealthScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentBriefNext">{() => <AppointmentBriefNextScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AppointmentBriefChanges">{() => <AppointmentBriefChangesScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Reports">{() => <ReportsScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicalSupplies">{() => <MedicalSuppliesScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicalSuppliesSetup">{() => <MedicalSuppliesSetupRoute user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicalSupplyOrder">{() => <MedicalSupplyOrderScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="MedicalSupplyRequest">{() => <MedicalSupplyRequestScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Meds" component={MedsScreenRoute} />
            <AppStack.Screen name="MedicationDetail">{() => <MedicationDetailScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Reminders">{() => <NotificationsScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Ibd">{() => <IbdScreen />}</AppStack.Screen>
            <AppStack.Screen name="NutritionGuide">{() => <NutritionGuideScreen />}</AppStack.Screen>
            <AppStack.Screen name="IbdAtWork">{() => <IbdAtWorkScreen />}</AppStack.Screen>
            <AppStack.Screen name="OutAbout">{() => <OutAboutScreen />}</AppStack.Screen>
            <AppStack.Screen name="GoingOut">{() => <GoingOutScreen userId={user.id} />}</AppStack.Screen>
            <AppStack.Screen name="FindToilet">{() => <FindToiletScreen />}</AppStack.Screen>
            <AppStack.Screen name="MyCard">{() => <MyIbdCardRedesignScreen userId={user.id} />}</AppStack.Screen>
            <AppStack.Screen name="MyTools">{() => <MyToolsScreen />}</AppStack.Screen>
            <AppStack.Screen name="LatestNews">{() => <LatestNewsScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="Account">
              {() => (
                <AccountScreen
                  user={user}
                  beginSignOutBlocking={beginSignOutBlocking}
                  endSignOutBlocking={endSignOutBlocking}
                  prepareSignOut={prepareSignOut}
                  finishSignOut={finishSignOut}
                  restoreAfterAbortedSignOut={restoreAfterAbortedSignOut}
                />
              )}
            </AppStack.Screen>
            <AppStack.Screen name="Settings">{() => <SettingsScreen />}</AppStack.Screen>
            <AppStack.Screen name="Support">{() => <SupportScreen />}</AppStack.Screen>
            <AppStack.Screen name="Info">{() => <SupportScreen />}</AppStack.Screen>
            <AppStack.Screen name="AccountInfo">{() => <AccountInfoScreen user={user} />}</AppStack.Screen>
            <AppStack.Screen name="AccountPersonalDetails">
              {() => <AccountPersonalDetailsScreen user={user} onUserUpdated={onUserUpdated} />}
            </AppStack.Screen>
            <AppStack.Screen name="AccountSecurity">
              {() => (
                <AccountSecurityScreen
                  user={user}
                  beginSignOutBlocking={beginSignOutBlocking}
                  endSignOutBlocking={endSignOutBlocking}
                  prepareSignOut={prepareSignOut}
                  finishSignOut={finishSignOut}
                  restoreAfterAbortedSignOut={restoreAfterAbortedSignOut}
                />
              )}
            </AppStack.Screen>
            <AppStack.Screen name="AccountLegal">{() => <AccountLegalScreen />}</AppStack.Screen>
            <AppStack.Screen name="LegalDocument" component={LegalDocumentScreen} />
            <AppStack.Screen name="AccountHelp">{() => <AccountHelpScreen />}</AppStack.Screen>
            <AppStack.Screen name="About">{() => <AboutScreen />}</AppStack.Screen>
          </AppStack.Navigator>
        </View>
        <View style={styles.bottomTabBarOverlay} pointerEvents="box-none">
          <MainBottomTabBar
            routeName={focusRouteName}
            navigationRef={navigationRef}
            onSelect={(target) => setFocusRouteName((prev) => (prev === target ? prev : target))}
          />
        </View>
      </View>
      </ListSelectionChromeProvider>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <FlareThemeProvider>
          <AppRoot />
          <FlareAlertHost />
          {/* Last sibling → confirm overlays (via Portal) paint above the whole app, full-screen and
              unpadded, with no native Modal window slide. */}
          <OverlayOutlet />
        </FlareThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function AppEntryShell({
  ready,
  backgroundColor,
  coverColor,
  children,
}: {
  ready: boolean;
  backgroundColor: string;
  coverColor: string;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.appEntryShell, { backgroundColor }]}>
      {children}
      {!ready ? <View style={[styles.appEntryBlocker, { backgroundColor: coverColor }]} pointerEvents="none" /> : null}
    </View>
  );
}

function AppRoot() {
  const { appearanceHydrated } = useFlareTheme();
  const c = useFlareColors();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [signOutNotice, setSignOutNotice] = useState<SignOutReason | null>(null);
  const [signOutBlocking, setSignOutBlocking] = useState(false);
  const [appShellReady, setAppShellReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  /** Deliberate pause after email/Google sign-in (not cold start, not fingerprint unlock). */
  const [postSignInSplash, setPostSignInSplash] = useState(false);
  // Biometric app-lock: null = still checking (avoid revealing app before we know), false = off.
  // null = still resolving lock state on cold start (keep splash so we never flash the app first).
  const [bioEnabled, setBioEnabled] = useState<boolean | null>(null);
  const [locked, setLocked] = useState(false);
  const [bioLabel, setBioLabel] = useState("biometrics");
  /** null = still checking; true = show post-login intro before dashboard. */
  const [newUserIntroPending, setNewUserIntroPending] = useState<boolean | null>(null);
  /** While Auth finishes OTP/Google handoff, ignore onAuthStateChange setUser (prevents splash blink). */
  const authSessionHandoffRef = useRef(false);
  const [fontsLoaded] = useFonts({
    Fredoka_600SemiBold,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });
  const [pulseLogoReady, setPulseLogoReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void pulseLogoLoaded.then(() => {
      if (!cancelled) setPulseLogoReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user;
      if (sessionUser) {
        // Cold start with a restored session: decide the lock here (the one place we auto-lock on
        // launch). Reopening the app shows the lock screen; fresh in-app logins never do.
        await Promise.all([hydrateCareCardCache(sessionUser.id), hydrateTodayStillCache(sessionUser.id)]);
        const snap = await loadBioLockSnapshot();
        const on = snap.enabled;
        setBioLabel(snap.label);
        setBioEnabled(on);
        setLocked(on);
        setUser(sessionUserFromSupabaseAuthUser(sessionUser));
      } else {
        void hydrateBioLockCacheFromStorage();
        setBioEnabled(false);
        setLocked(false);
        setUser(null);
      }
      setLoading(false);
    };
    bootstrap();

    const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const next = session?.user;
      if (next) {
        setSignOutNotice(null);
        // AuthScreen owns setUser during OTP/Google handoff — applying the session here first
        // forced a splash frame (pending still null) before welcome.
        if (authSessionHandoffRef.current) return;
        await Promise.all([hydrateCareCardCache(next.id), hydrateTodayStillCache(next.id)]);
        // Do not touch newUserIntroPending here. Google OAuth often fires SIGNED_IN during
        // exchangeCodeForSession *before* AuthScreen.onSignedIn; if we null pending after the
        // user.id effect already resolved to false, splash sticks forever (effect won't re-run).
        // The user.id effect owns null → resolve for cold start / non-handoff paths.
        setUser(sessionUserFromSupabaseAuthUser(next));
      } else {
        setUser(null);
        setPostSignInSplash(false);
        setNewUserIntroPending(null);
        setAppShellReady(false);
      }
      setLoading(false);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  // Post email/Google sign-in pause — fixed length so it never blinks or sticks.
  useEffect(() => {
    if (!postSignInSplash) return;
    const t = setTimeout(() => setPostSignInSplash(false), 2200);
    return () => clearTimeout(t);
  }, [postSignInSplash]);

  useEffect(() => {
    if (user?.id) {
      void hydrateReminderStatusCache();
    }
  }, [user?.id]);

  // Keep the biometric flag/label fresh when the signed-in user changes, but do NOT auto-lock
  // here: cold-start locking is handled in bootstrap, resume-locking in the AppState effect.
  // Fresh sign-in and biometric quick-login land straight in the app.
  useEffect(() => {
    let cancelled = false;
    if (!user?.id) {
      setBioEnabled(false);
      setLocked(false);
      setNewUserIntroPending(null);
      setAppShellReady(false);
      return;
    }
    // Do not set newUserIntroPending(null) here. Auth handoff may already have set true so we
    // can paint welcome immediately; clearing it first causes a splash blink (Auth → blank → welcome).
    const userId = user.id;
    const accountCreatedAt = user.accountCreatedAt;
    (async () => {
      try {
        const [available, enabled, label, showIntro] = await Promise.all([
          isBiometricAvailable(),
          readLockEnabled(),
          biometricTypeLabel(),
          resolveNewUserIntroPending(userId, accountCreatedAt),
        ]);
        if (cancelled) return;
        setBioLabel(label);
        setBioEnabled(available && enabled);
        setNewUserIntroPending(showIntro);
      } catch {
        // Never leave pending at null — that keeps SplashScreen up forever.
        if (!cancelled) {
          setBioEnabled(false);
          setNewUserIntroPending(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.accountCreatedAt]);

  // Re-lock when the app is truly backgrounded (home / switcher). Do not lock on `inactive` —
  // Share sheets, pickers, and the OS biometric dialog all flip inactive and would false-lock.
  // Share call sites also wrap with `withAppLockExternalUi` (Android often backgrounds for Share).
  useEffect(() => {
    if (!user?.id) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "background") return;
      if (isAppLockExternalUiActive()) return;
      void (async () => {
        if (isAppLockExternalUiActive()) return;
        const [available, enabled, label] = await Promise.all([
          isBiometricAvailable(),
          readLockEnabled(),
          biometricTypeLabel(),
        ]);
        if (isAppLockExternalUiActive()) return;
        if (available && enabled) {
          setBioLabel(label);
          setLocked(true);
        }
      })();
    });
    return () => sub.remove();
  }, [user?.id]);

  const prepareSignOut = useCallback((reason: SignOutReason) => {
    setSignOutNotice(reason);
  }, []);

  const beginSignOutBlocking = useCallback(() => {
    setSignOutBlocking(true);
  }, []);

  const endSignOutBlocking = useCallback(() => {
    setSignOutBlocking(false);
  }, []);

  const finishSignOut = useCallback(async () => {
    try {
      await clearMedicationNotificationsForUser();
    } catch {
      // non-fatal
    }
    await clearCachedReminderStatus();
    // Bank-style quick login: if biometric unlock is on, keep an encrypted refresh token so the
    // user can get back in with just Face ID / fingerprint. We must NOT call supabase.auth.signOut()
    // in this case — even scope "local" hits POST /logout and revokes the token server-side. Instead
    // we clear the session from local storage only (below), leaving the refresh token valid.
    let remembered = false;
    try {
      const [available, enabled] = await Promise.all([isBiometricAvailable(), readLockEnabled()]);
      const { data } = await supabase.auth.getSession();
      const refreshToken = data.session?.refresh_token;
      if (available && enabled && refreshToken) {
        await rememberSession({ refreshToken, email: data.session?.user?.email ?? null });
        remembered = true;
      }
    } catch {
      // non-fatal: fall back to a normal full sign-out
    }
    setUser(null);
    setPostSignInSplash(false);
    if (remembered) {
      // Local-only clear keeps the saved refresh token valid for biometric quick-login.
      // Critical: the in-memory GoTrue session is still live with autoRefreshToken on. If we don't
      // stop it, the background timer will (a) rotate the refresh token we just saved and (b) rewrite
      // the session back into AsyncStorage — which makes the next cold start skip the landing and the
      // fingerprint prompt never appear. Freeze auto-refresh so the saved token stays valid and the
      // storage stays cleared. We re-arm auto-refresh on the next successful sign-in.
      supabase.auth.stopAutoRefresh();
      await clearLocalSupabaseSession();
    } else {
      await clearRememberedSession();
      await supabase.auth.signOut();
    }
  }, []);

  const restoreAfterAbortedSignOut = useCallback(async () => {
    setSignOutNotice(null);
    const { data } = await supabase.auth.getSession();
    const sessionUser = data.session?.user;
    if (sessionUser) await Promise.all([hydrateCareCardCache(sessionUser.id), hydrateTodayStillCache(sessionUser.id)]);
    setUser(sessionUser ? sessionUserFromSupabaseAuthUser(sessionUser) : null);
  }, []);

  const completeSignOut = useCallback(
    async (reason: SignOutReason = "logout") => {
      beginSignOutBlocking();
      // Set the notice before clearing the session so we never paint Auth (Flare Care brand)
      // or the branded splash between tabs and the logout success screen.
      prepareSignOut(reason);
      try {
        await finishSignOut();
      } finally {
        endSignOutBlocking();
      }
    },
    [beginSignOutBlocking, endSignOutBlocking, finishSignOut, prepareSignOut],
  );

  const profileSetupActive = Boolean(user && profileNeedsSetup(user));

  useEffect(() => {
    setAppShellReady(false);
  }, [user?.id, profileSetupActive]);

  // Intro sits outside AppEntryShell — force the anti-drop cover for the next dashboard mount.
  useEffect(() => {
    if (newUserIntroPending) setAppShellReady(false);
  }, [newUserIntroPending]);

  const markAppShellReady = useCallback(() => {
    setAppShellReady(true);
  }, []);

  const finishNewUserIntro = useCallback(() => {
    if (!user?.id) {
      setNewUserIntroPending(false);
      return;
    }
    setAppShellReady(false);
    setNewUserIntroPending(false);
    void markNewUserIntroDismissed(user.id);
  }, [user?.id]);

  const unlockBiometricLock = useCallback(() => {
    setLocked(false);
  }, []);

  const signOutFromBiometricLock = useCallback(() => {
    void completeSignOut();
  }, [completeSignOut]);

  const content = useMemo(() => {
    // Logout / delete success first — avoids a frame of branded splash or Auth lockup.
    if (signOutNotice) {
      const copy = SIGN_OUT_COPY[signOutNotice];
      return (
        <SuccessNoticeScreen
          title={copy.title}
          message={copy.message}
          buttonTitle="Sign in"
          fullScreen
          matchProfileMark={signOutNotice === "logout"}
          onPress={() => setSignOutNotice(null)}
        />
      );
    }
    // Blank cover while session clears (no Flare Care mark — that was the logout flash).
    if (signOutBlocking) {
      return <SplashScreen />;
    }
    if (!fontsLoaded || loading || !appearanceHydrated) {
      return <LaunchSplash />;
    }
    if (postSignInSplash || authBusy) {
      return <LaunchSplash />;
    }
    if (profileSetupActive) {
      return <ProfileSetupScreen user={user!} onComplete={(next) => setUser(next)} />;
    }
    if (user && (bioEnabled === null || newUserIntroPending === null)) {
      return <LaunchSplash />;
    }
    if (user && newUserIntroPending) {
      return <NewUserIntroScreen onFinished={finishNewUserIntro} />;
    }
    if (user) {
      return (
        <AppEntryShell ready={appShellReady} backgroundColor={c.screen} coverColor={c.screenSolid}>
          <AppTabs
            user={user}
            onLogout={completeSignOut}
            beginSignOutBlocking={beginSignOutBlocking}
            endSignOutBlocking={endSignOutBlocking}
            prepareSignOut={prepareSignOut}
            finishSignOut={finishSignOut}
            restoreAfterAbortedSignOut={restoreAfterAbortedSignOut}
            onAppShellReady={markAppShellReady}
            onUserUpdated={setUser}
          />
          {locked ? (
            <BiometricLockScreen
              label={bioLabel}
              onUnlock={unlockBiometricLock}
              onSignOut={signOutFromBiometricLock}
            />
          ) : null}
        </AppEntryShell>
      );
    }
    return (
      <AuthScreen
        onBeginSessionHandoff={() => {
          authSessionHandoffRef.current = true;
        }}
        onCancelSessionHandoff={() => {
          authSessionHandoffRef.current = false;
        }}
        onSignedIn={(next, handoff) => {
          // Re-arm auto-refresh in case a prior "remembered" logout froze it (see finishSignOut).
          supabase.auth.startAutoRefresh();
          setSignOutNotice(null);
          // Fresh in-app sign-in never auto-locks; set bio off in the same paint as user + intro
          // so we don't sit on Splash while bioEnabled is still null.
          setBioEnabled(false);
          setLocked(false);
          if (handoff) {
            setNewUserIntroPending(handoff.newUserIntroPending);
            if (handoff.brandSplash) {
              setPostSignInSplash(true);
            }
          }
          void Promise.all([hydrateCareCardCache(next.id), hydrateTodayStillCache(next.id)]).finally(() => {
            setUser(next);
            authSessionHandoffRef.current = false;
          });
        }}
        onAuthBusy={setAuthBusy}
      />
    );
  }, [
    fontsLoaded,
    loading,
    postSignInSplash,
    appearanceHydrated,
    user,
    profileSetupActive,
    signOutNotice,
    signOutBlocking,
    authBusy,
    appShellReady,
    bioEnabled,
    locked,
    bioLabel,
    newUserIntroPending,
    finishNewUserIntro,
    unlockBiometricLock,
    signOutFromBiometricLock,
    c.screen,
    c.screenSolid,
    beginSignOutBlocking,
    endSignOutBlocking,
    completeSignOut,
    prepareSignOut,
    finishSignOut,
    restoreAfterAbortedSignOut,
    markAppShellReady,
  ]);

  const authScreenActive =
    fontsLoaded &&
    !loading &&
    !postSignInSplash &&
    appearanceHydrated &&
    !authBusy &&
    !signOutBlocking &&
    !signOutNotice &&
    (!user || profileSetupActive);

  return (
    <>
      {content}
      <ThemedStatusBar authScreenActive={authScreenActive} />
    </>
  );
}

function ThemedStatusBar({ authScreenActive: _authScreenActive }: { authScreenActive: boolean }) {
  const { colors } = useFlareTheme();
  // Transparent so the system fingerprint dim is one piece, including the status bar.
  return <StatusBar style={colors.isDark ? "light" : "dark"} translucent backgroundColor="transparent" />;
}

const HYDRATION_EDIT_TARGET_HEIGHT = 32;
const HYDRATION_EDIT_TARGET_FOCUS = 2;

const styles = StyleSheet.create({
  appEntryShell: { flex: 1 },
  appEntryBlocker: { ...StyleSheet.absoluteFillObject },
  screen: { flex: 1, padding: SCREEN_EDGE_PADDING },
  dashboardScreen: { flex: 1 },
  dashboardScroll: { flex: 1 },
  checkInTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SECTION_TITLE_MARGIN_TOP,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
  },
  activitiesInlineLink: {
    ...FLARE_INLINE_ACTION_LINK,
    fontSize: 12,
    lineHeight: 16,
  },
  dashboardNewsSeeAll: {
    ...FLARE_INLINE_ACTION_LINK,
    fontSize: 12,
    lineHeight: 16,
  },
  dashboardNewsStatus: {
    paddingBottom: 28,
  },
  homeSwipeHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 18,
    marginBottom: 8,
  },
  homeSwipeHintText: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    textAlign: "center",
  },
  homePagerDots: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 10,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  homePagerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  authScreenFill: { flex: 1 },
  authShell: { flex: 1, transform: [{ translateY: 40 }] },
  authBrandBlock: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
    paddingTop: 12,
  },
  authInlineBody: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-start",
    // Above fingerprint row so a tall code form isn't covered by that Pressable.
    zIndex: 2,
  },
  /** Absorbs leftover height under the auth lockup so the brand stays pinned. */
  authLockupBottomFill: { flex: 1, minHeight: 0 },
  authInlineCard: {
    width: "100%",
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  authInlinePanel: { flex: 0, justifyContent: "flex-start" },
  /** Mirror the logout success layout so the brand block lands in the same spot on the page. */
  authLandingOffset: { paddingTop: WIZARD_LANDING_BELOW_SAFE_TOP },
  authLandingBlock: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 96,
    paddingBottom: WIZARD_LANDING_BLOCK_PADDING_BOTTOM,
  },
  authLogo: { width: 92, height: 92 },
  authBrandName: { fontSize: 28, fontFamily: TYPOGRAPHY.fontFamily.regular },
  authBrandTagline: {
    textAlign: "center",
    fontSize: 16,
    lineHeight: 22,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    paddingHorizontal: 8,
  },
  authCardPlain: { flex: 1, paddingHorizontal: 0 },
  /** Brand + method/email/code — mid-screen lockup (see `authLockupTopSpacer`). */
  authMethodPanel: { width: "100%" },
  offScreen: { flex: 1 },
  offBrand: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  offLogoSlot: {
    width: PULSE_FILE.width * PULSE_WAVE_SCALE,
    height: PULSE_WAVE_DP,
    marginBottom: 16,
    overflow: "hidden",
  },
  offLogo: {
    width: "100%",
    height: "100%",
  },
  offTitle: {
    fontFamily: LANDING_TITLE_FONT,
    fontSize: OFF_LANDING.titleSize,
    lineHeight: OFF_LANDING.titleSize * 1.1,
    letterSpacing: OFF_LANDING.titleSize * -0.01,
    textAlign: "center",
    marginBottom: 24,
  },
  offTagline: {
    fontFamily: LANDING_BODY_FONT,
    fontSize: OFF_LANDING.taglineSize,
    lineHeight: OFF_LANDING.taglineSize * 1.45,
    textAlign: "center",
  },
  offActions: {
    paddingHorizontal: OFF_LANDING.side,
  },
  returnVisitorTitle: {
    fontFamily: LANDING_TITLE_FONT,
    fontSize: RETURN_VISITOR_TITLE_SIZE,
    lineHeight: RETURN_VISITOR_TITLE_SIZE * 1.1,
    letterSpacing: RETURN_VISITOR_TITLE_SIZE * -0.01,
    textAlign: "center",
    marginBottom: 24,
  },
  returnVisitorActions: {
    alignItems: "center",
    paddingHorizontal: OFF_LANDING.side,
  },
  returnVisitorFingerprint: {
    width: RETURN_VISITOR_FINGERPRINT,
    height: RETURN_VISITOR_FINGERPRINT,
    alignItems: "center",
    justifyContent: "center",
  },
  returnVisitorCaption: {
    marginTop: 29.7,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: RETURN_VISITOR_CAPTION_SIZE,
    textAlign: "center",
  },
  returnVisitorSignOut: {
    marginTop: 26.7,
    marginBottom: 33.1,
    alignItems: "center",
    justifyContent: "center",
  },
  returnVisitorSignOutLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: RETURN_VISITOR_CAPTION_SIZE,
    textAlign: "center",
  },
  offButtons: { gap: 14 },
  offButton: {
    height: OFF_LANDING.buttonHeight,
    borderRadius: OFF_LANDING.radius,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    overflow: "hidden",
  },
  offEmailLabel: {
    fontFamily: LANDING_BUTTON_FONT,
    fontSize: OFF_LANDING.buttonLabel,
  },
  offGoogleLabel: {
    fontFamily: LANDING_BUTTON_FONT,
    fontSize: OFF_LANDING.buttonLabel,
  },
  offTerms: {
    marginTop: 30,
    fontFamily: LANDING_BODY_FONT,
    fontSize: OFF_LANDING.termsSize,
    lineHeight: OFF_LANDING.termsSize * 1.5,
    textAlign: "center",
  },
  offTermsLine: {
    fontFamily: LANDING_BODY_FONT,
    fontSize: OFF_LANDING.termsSize,
    lineHeight: OFF_LANDING.termsSize * 1.5,
    textAlign: "center",
  },
  offTermsLink: { fontFamily: LANDING_BUTTON_FONT },
  offField: {
    height: OFF_LANDING.buttonHeight,
    borderRadius: OFF_LANDING.radius,
    paddingHorizontal: 16,
    fontFamily: LANDING_BODY_FONT,
    fontSize: OFF_LANDING.buttonLabel,
  },
  offFieldError: {
    marginTop: 8,
    textAlign: "center",
    fontFamily: LANDING_BODY_FONT,
    fontSize: OFF_LANDING.termsSize,
  },
  offBack: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  offBackLabel: {
    fontFamily: LANDING_BUTTON_FONT,
    fontSize: OFF_LANDING.buttonLabel,
  },
  offHint: {
    textAlign: "center",
    fontFamily: LANDING_BODY_FONT,
    fontSize: OFF_LANDING.termsSize,
    lineHeight: OFF_LANDING.termsSize * 1.5,
  },
  authStepBody: { width: "100%", paddingHorizontal: LANDING_CTA_SIDE_PAD },
  authStepBrand: {
    width: "100%",
    alignItems: "center",
  },
  authStepMascot: {
    marginBottom: SPACING.sm,
  },
  /** Brand sits tight above tagline / step title (landing + email/code/Almost there). */
  authLandingBrandRowWithTagline: { marginBottom: 10 },
  authLandingTagline: {
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    /** Section air above CTAs — matches `authSecureNote` below. */
    marginBottom: 28,
  },
  authMethodActions: {
    marginTop: 18,
    gap: 10,
  },
  /** Method screen: CTA stack uses tagline/secure section gaps only. */
  authMethodActionsUnderTagline: { marginTop: 0 },
  authTopRightSignIn: { position: "absolute", right: 20, zIndex: 2, padding: 4 },
  /** Same bottom stack as BiometricLockScreen `actions` (fingerprint above Sign out row). */
  authQuickUnlockActions: { width: "100%", alignItems: "center", paddingBottom: 8, zIndex: 0 },
  authQuickUnlock: { alignItems: "center", gap: 12 },
  authFingerprintDisc: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  authQuickUnlockLabel: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.medium, textAlign: "center" },
  /** Same metrics as lock-screen Sign out so fingerprint Y matches when that link isn’t present. */
  authQuickUnlockFooterSlot: { alignSelf: "center", marginTop: 14, paddingVertical: 6 },
  authQuickUnlockFooterSlotText: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.medium },
  legalModalRoot: { flex: 1 },
  legalModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  legalModalTitle: { fontSize: 17, fontFamily: TYPOGRAPHY.fontFamily.semibold },
  legalModalScroll: { flex: 1 },
  legalModalScrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  /** Same section air as tagline → CTAs. */
  authSecureNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 28 },
  authSecureNoteText: { fontSize: 13, lineHeight: 18, fontFamily: TYPOGRAPHY.fontFamily.regular },
  /** Email / code / Almost there titles — real title weight, smaller than landing Flare Care (26). */
  authPromptTitle: {
    textAlign: "center",
    fontSize: 22,
    lineHeight: 28,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
  },
  authPromptSub: {
    textAlign: "center",
    fontSize: 15,
    lineHeight: 22,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 8,
  },
  /** Gap under support before the email/code field. */
  authEmailHelperSub: { marginBottom: 24 },
  authOtpCountdown: {
    textAlign: "center",
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 4,
  },
  authOtpResendPressable: { alignSelf: "center", marginTop: 10, paddingVertical: 4 },
  authOtpResendLabel: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.medium, textAlign: "center" },
  authOtpLimitMessage: {
    textAlign: "center",
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: 10,
    lineHeight: 18,
  },
  authFlowPanel: { flex: 1, justifyContent: "center" },
  authFormCenter: { justifyContent: "center" },
  authBottomActions: { paddingBottom: 6, marginTop: 10, gap: 8 },
  /** Matches one secondary button row on email/code steps so single-CTA screens center the same. */
  authBottomActionSpacer: { height: 50 },
  splashScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10 },
  card: { borderRadius: 14, padding: 14, marginBottom: 12 },
  /** Dashboard greeting — equal pad; weather metrics cleaned so inset isn’t faked. */
  greetingCard: {
    padding: 20,
  },
  /** Stacks card content below the title; `gap` matches spacing between sibling blocks inside the card. */
  cardBody: { gap: 8 },
  cardBodyCompact: { gap: 0 },
  cardTitle: {
    fontSize: 18,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    textAlign: "left",
    alignSelf: "stretch",
    marginBottom: 12,
  },
  dashboardShelfSection: { width: "100%", marginTop: 20 },
  /** Same rhythm as greeting Card → Daily Check-in (card mb 12 + title mt 10). */
  dashboardShelfBeforeTitle: { marginTop: 12 },
  /** Previous block already has card mb 12; title/header keeps mt 10 — +6 breathes between home shelves. */
  dashboardShelfAfterCard: { marginTop: DASHBOARD_SHELF_AFTER_CARD },
  /** Untitled shelf — same height as a subsection title band, no mark. */
  dashboardShelfTitleSpacer: { height: DASHBOARD_SHELF_TITLE_BLOCK },
  dashboardShelfSectionLast: { marginBottom: 8 },
  prioritiesCard: {
    marginTop: 0,
    marginBottom: 12,
    padding: CARD_INNER_PADDING,
    gap: 0,
  },
  priorityRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  priorityLabel: {
    flex: 1,
    minWidth: 0,
    fontSize: FLARE_FONT_SIZE.muted,
    fontFamily: FLARE_FONT_FAMILY.regular,
    lineHeight: FLARE_LINE_HEIGHT.muted,
  },
  prioritiesCaughtUp: {
    fontSize: FLARE_FONT_SIZE.muted,
    lineHeight: FLARE_LINE_HEIGHT.muted,
    fontFamily: FLARE_FONT_FAMILY.regular,
    textAlign: "left",
  },
  prioritiesViewAll: {
    alignSelf: "flex-start",
    paddingTop: 2,
  },
  prioritiesViewAllLabel: {
    ...FLARE_INLINE_ACTION_LINK,
  },
  prioritiesShelfSection: {
    zIndex: 2,
    elevation: 2,
  },
  prioritiesShelfTitle: {
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM_PRIORITIES,
  },
  /** Same bottom margin as dashboard cards (`styles.card` / tracker trays) before the next shelf title. */
  toolsGridBlock: { marginBottom: HOME_TILE_GAP },
  /** MH/MC is not last — drop carousel mb so Latest News uses the normal after-card shelf gap only. */
  toolsGridBlockFlushBottom: { marginBottom: 0 },
  /** Daily Check-in shelf title. */
  dashboardSubsectionTitle: {
    fontSize: FLARE_FONT_SIZE.subhead,
    lineHeight: FLARE_LINE_HEIGHT.subhead,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    textAlign: "left",
  },
  dashboardSubsectionTitleCenter: {
    textAlign: "center",
    alignSelf: "stretch",
  },
  /** Title row when a trailing action shares the line (Latest news + See all). */
  dashboardSubsectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SECTION_TITLE_MARGIN_TOP,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
  },
  dashboardSubsectionHeaderSide: {
    flex: 1,
  },
  dashboardSubsectionHeaderSideTrailing: {
    alignItems: "flex-end",
  },
  dashboardSubsectionTitleInHeader: {
    marginTop: 0,
    marginBottom: 0,
  },
  /** Shelf labels — Logs, Latest news, Today's priorities (stays under MM/MH). */
  dashboardSubsectionTitleLeft: {
    fontSize: FLARE_FONT_SIZE.subhead,
    lineHeight: FLARE_LINE_HEIGHT.subhead,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    textAlign: "left",
  },
  /** Check in / My care — one step up; TP stays subhead so it doesn’t fight My Meds / My Hydration. */
  dashboardShelfTitleEmphasis: {
    fontSize: FLARE_FONT_SIZE.navTitle,
    lineHeight: FLARE_LINE_HEIGHT.navTitle,
  },
  /** Alternating shelf label — staggers against left/center titles. */
  dashboardSubsectionTitleRight: {
    fontSize: FLARE_FONT_SIZE.subhead,
    lineHeight: FLARE_LINE_HEIGHT.subhead,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    textAlign: "right",
  },
  /** Primary shelf headings — attention-grabbing sections (Today, Logs). */
  dashboardFocusSectionTitle: {
    fontSize: FLARE_FONT_SIZE.sectionTitle,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    textAlign: "center",
  },
  dashboardFocusSectionTitleLeft: {
    fontSize: FLARE_FONT_SIZE.sectionTitle,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    textAlign: "left",
  },
  todaySummaryRows: { gap: 8 },
  dashboardSectionTitle: {
    fontSize: FLARE_FONT_SIZE.sectionTitle,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    textAlign: "center",
  },
  dashboardSectionTitleLeft: {
    fontSize: FLARE_FONT_SIZE.subhead,
    lineHeight: FLARE_LINE_HEIGHT.subhead,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginBottom: SECTION_TITLE_MARGIN_BOTTOM,
    marginTop: SECTION_TITLE_MARGIN_TOP,
    textAlign: "left",
  },
  text: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.regular },
  muted: { fontSize: 13, fontFamily: TYPOGRAPHY.fontFamily.regular },
  remindersSetupBlock: { gap: 12, marginTop: 16 },
  remindersStatusLoading: { alignItems: "center", marginTop: 20, paddingVertical: 8 },
  remindersSetupStep: { gap: 10, marginTop: 16 },
  remindersSetupStepTitle: {
    fontSize: FLARE_FONT_SIZE.body,
    fontFamily: FLARE_FONT_FAMILY.medium,
    lineHeight: FLARE_LINE_HEIGHT.body,
  },
  remindersStatusRow: { flexDirection: "row", alignItems: "flex-start" },
  remindersStatusTitleWrap: {
    minHeight: 56,
    justifyContent: "center",
  },
  remindersStatusSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.md,
    lineHeight: FLARE_LINE_HEIGHT.body,
    marginTop: SPACING.xs,
  },
  remindersBody: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
    lineHeight: FLARE_LINE_HEIGHT.body,
  },
  remindersHelpBlock: { gap: 12 },
  remindersHelpPathItem: { gap: 8 },
  notificationHelpSectionTitle: {
    fontSize: FLARE_FONT_SIZE.muted,
    fontFamily: FLARE_FONT_FAMILY.medium,
    lineHeight: FLARE_LINE_HEIGHT.muted,
  },
  notificationHelpStepList: { gap: 6 },
  notificationHelpStepRow: { flexDirection: "row", alignItems: "flex-start" },
  notificationHelpStepBullet: { fontSize: 13, lineHeight: 20, marginRight: 8, fontFamily: TYPOGRAPHY.fontFamily.semibold },
  notificationHelpStepText: { flex: 1, fontSize: 13, lineHeight: 20 },
  helpCardIntro: { fontSize: 13, lineHeight: 20 },
  notificationHelpEmphasis: { fontStyle: "italic" },
  notificationHelpAction: { marginTop: 6, marginBottom: 8 },
  helpSectionToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  helpSectionToggleExpanded: { paddingBottom: SPACING.md },
  helpSectionToggleTitle: {
    flex: 1,
    fontSize: FLARE_FONT_SIZE.navTitle,
    lineHeight: FLARE_LINE_HEIGHT.navTitle,
    fontFamily: FLARE_FONT_FAMILY.medium,
  },
  helpSectionToggleMark: {
    fontSize: 20,
    lineHeight: 20,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    minWidth: 20,
    textAlign: "center",
  },
  helpSectionBody: { gap: 12 },
  remindersGuideLinkPress: {
    flexDirection: "row",
    alignItems: "center",
    ...HELP_NAV_LINK_PRESS,
    gap: STACKED_LINE_GAP + 2,
    marginTop: CONFIRM_MODAL_ACTIONS_GAP + STACKED_LINE_GAP,
    marginBottom: STACKED_LINE_GAP,
  },
  remindersGuideLink: {
    ...HELP_NAV_LINK_LABEL,
  },
  bigText: { fontSize: 30, fontFamily: TYPOGRAPHY.fontFamily.semibold, marginBottom: 8 },
  headerIconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  headerSettingsButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 4,
  },
  headerBackButton: {
    justifyContent: "center",
    alignItems: "flex-start",
    paddingVertical: 8,
    paddingLeft: Platform.OS === "ios" ? 6 : 4,
    paddingRight: 10,
    minHeight: 44,
  },
  /** My IBD Card only. 48dp box; the arrow stays on the leading edge. */
  headerBackButton48: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "flex-start",
    paddingLeft: Platform.OS === "ios" ? 6 : 4,
  },
  headerDeleteButton: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: Platform.OS === "ios" ? 6 : 4,
    minHeight: 44,
  },
  androidBackEdge: {
    flex: 1,
  },
  bottomTabBarOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  bottomTabBarFloat: {
    width: "100%",
  },
  bottomTabBarWrap: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-around",
    overflow: "hidden",
  },
  bottomTabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 4,
  },
  bottomTabIconSlot: {
    height: TAB_BAR.activePillHeight,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomTabActiveIcon: {
    width: TAB_BAR.activePillWidth,
    borderRadius: TAB_BAR.activePillHeight / 2,
  },
  bottomTabLabel: {
    marginTop: 8,
    fontSize: TAB_BAR.labelFontSize,
    lineHeight: TYPOGRAPHY.type.nav.lineHeight,
    letterSpacing: TYPOGRAPHY.type.nav.letterSpacing,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
  },
  accountIdentityRow: { flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0 },
  accountIdentityRowAlignStart: { alignItems: "flex-start" },
  accountIdentityNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  /** Slightly roomier than list rows — avatar needs a little air in the dark tray. */
  accountIdentityNavInset: {
    paddingHorizontal: ACCOUNT_LIST_ROW_PADDING + 2,
    paddingVertical: TRAY_ROW_PADDING_Y + 2,
  },
  accountPaddedCard: { padding: 18 },
  accountDeleteCard: { paddingBottom: 20 },
  accountDeleteCardBody: { gap: 12 },
  accountDeleteFooter: {
    marginTop: 8,
    paddingHorizontal: SCREEN_EDGE_PADDING,
    alignItems: "center",
    gap: 6,
  },
  accountDeleteLink: {
    minHeight: FLARE_BUTTON_MIN_HEIGHT,
    paddingHorizontal: FLARE_BUTTON_PADDING_H,
    justifyContent: "center",
  },
  accountDeleteLinkText: { fontSize: FLARE_FONT_SIZE.subhead, fontFamily: FLARE_FONT_FAMILY.regular },
  accountDeleteHint: {
    fontSize: FLARE_FONT_SIZE.caption,
    lineHeight: FLARE_LINE_HEIGHT.caption,
    fontFamily: FLARE_FONT_FAMILY.regular,
    textAlign: "center",
  },
  accountAvatarWell: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  accountAvatarInitial: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
  },
  accountIdentityTextCol: { flex: 1, minWidth: 0 },
  accountFirstName: { fontSize: TYPOGRAPHY.fontSize.cardTitle, fontFamily: TYPOGRAPHY.fontFamily.medium },
  accountEmailLine: { fontSize: TYPOGRAPHY.fontSize.md, fontFamily: TYPOGRAPHY.fontFamily.regular, marginTop: 3 },
  accountMemberSince: { fontSize: 13, fontFamily: TYPOGRAPHY.fontFamily.regular, marginTop: 6 },
  accountNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  accountScrollContent: { flexGrow: 1 },
  /** Same height and radius as `PrimaryButton`; two equal slots like paired actions. */
  settingToggleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 14 },
  settingsCardSectionLabel: {
    fontSize: FLARE_FONT_SIZE.caption,
    lineHeight: FLARE_LINE_HEIGHT.caption,
    fontFamily: FLARE_FONT_FAMILY.bold,
    marginBottom: 0,
  },
  settingsCardSection: { gap: 10 },
  /** Reserves toggle-row height while bio lock snapshot hydrates — avoids empty-page blink. */
  securityTogglePlaceholder: { minHeight: 52 },
  settingToggleTextCol: { flex: 1, paddingRight: 2 },
  settingToggleTitle: {
    fontSize: FLARE_FONT_SIZE.muted,
    lineHeight: FLARE_LINE_HEIGHT.muted,
    fontFamily: FLARE_FONT_FAMILY.medium,
    marginBottom: 6,
  },
  settingToggleTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  settingToggleTitleBesideIcon: {
    marginBottom: 0,
  },
  /** Align support under the title, not under the leading icon (16 icon + 8 gap). */
  settingToggleHintBesideIcon: {
    marginLeft: 24,
  },
  settingToggleHint: {
    fontSize: FLARE_FONT_SIZE.muted,
    lineHeight: FLARE_LINE_HEIGHT.muted,
    fontFamily: FLARE_FONT_FAMILY.regular,
  },
  /** Settings / Security toggle — one step under body; still clear on white cards. */
  settingsCardTitle: { fontSize: FLARE_FONT_SIZE.muted, lineHeight: FLARE_LINE_HEIGHT.muted },
  settingsCardHint: { fontSize: FLARE_FONT_SIZE.muted, lineHeight: FLARE_LINE_HEIGHT.muted },
  appearanceRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  appearanceChip: {
    flex: 1,
    minHeight: FLARE_BUTTON_MIN_HEIGHT,
    paddingHorizontal: FLARE_BUTTON_PADDING_H,
    borderRadius: FLARE_BUTTON_BORDER_RADIUS,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
  appearanceChipText: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.semibold },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 },
  reportCard: {
    paddingTop: 20,
  },
  reportGenerateWrap: {
    marginTop: SPACING.card,
    marginBottom: SPACING.lg,
  },
  reportRangeError: {
    marginTop: SPACING.sm,
  },
  reportBox: {
    minHeight: 130,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  reportEmailLabel: {
    marginTop: 0,
  },
  reportEmailInput: {
    marginTop: SPACING.sm,
  },
  reportEmailButtonWrap: {
    marginTop: 10,
  },
  weatherIntroWrap: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingLeft: 3,
    marginBottom: 30,
  },
  weatherHero: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  weatherIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    marginRight: 8,
  },
  weatherIcon: { fontSize: 24 },
  weatherLeft: { flex: 1, paddingRight: 8 },
  weatherCity: { fontSize: FLARE_FONT_SIZE.muted, fontFamily: TYPOGRAPHY.fontFamily.medium },
  weatherGreeting: {
    flex: 1,
    fontSize: 21,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    paddingRight: 8,
    marginLeft: 8,
  },
  weatherDate: {
    fontSize: FLARE_FONT_SIZE.caption,
    lineHeight: FLARE_LINE_HEIGHT.caption,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginRight: 12,
    flexShrink: 0,
    textAlign: "right",
  },
  weatherDesc: { fontSize: FLARE_FONT_SIZE.muted, fontFamily: TYPOGRAPHY.fontFamily.regular, textTransform: "capitalize" },
  weatherTempWrap: { flexDirection: "row", alignItems: "flex-start", marginRight: 8 },
  weatherTemp: { fontSize: 30, fontFamily: TYPOGRAPHY.fontFamily.semibold },
  weatherUnit: { fontSize: 12, fontFamily: TYPOGRAPHY.fontFamily.semibold, marginTop: 6, marginLeft: 2 },
  checkinSection: {},
  /** Daily Check-in + Tools grid — shared tile shell. */
  homeDashboardTile: {
    position: "relative",
    flexDirection: "column",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: "stretch",
    justifyContent: "center",
    height: HOME_DASHBOARD_TILE_HEIGHT,
    overflow: "hidden",
  },
  homeDashboardTileScroll: {
    marginRight: HOME_TILE_GAP,
  },
  homeDashboardTileScrollLast: {
    marginRight: 0,
  },
  homeDashboardTileBody: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    width: "100%",
  },
  homeDashboardTileIconWrap: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  moreGrid: { flexDirection: "row", flexWrap: "wrap", gap: HOME_TILE_GAP },
  moreGridLabel: {
    fontSize: 13,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    textAlign: "center",
    lineHeight: 18,
    width: "100%",
  },
  summaryWebRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryWebLeft: { flexDirection: "row", alignItems: "center", flex: 1, paddingRight: 8 },
  summaryWebLabel: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.regular, flex: 1 },
  summaryWebValue: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.medium },
  activityListWrap: {
    borderRadius: 10,
    overflow: "hidden",
  },
  /** After today’s list — away from Daily Check-in title band. */
  aboutTagline: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    textAlign: "left",
    lineHeight: 20,
    marginBottom: 20,
  },
  ibdIntro: { fontSize: 13, lineHeight: 20, marginBottom: 8 },
  ibdSubsectionTitle: {
    fontSize: FLARE_FONT_SIZE.body,
    lineHeight: FLARE_LINE_HEIGHT.body,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    textAlign: "left",
    marginTop: 16,
    marginBottom: 10,
  },
  guideAccordionBodyText: { fontSize: 13, lineHeight: 20 },
  guideAccordionListAfterSupport: { marginTop: 8 },
  guideAccordionIbdFoodGap: { marginTop: 10 },
  guideAccordionSubhead: {
    fontSize: FLARE_FONT_SIZE.body,
    lineHeight: FLARE_LINE_HEIGHT.body,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    textAlign: "left",
  },
  ibdAtWorkLinkRow: {
    paddingVertical: 6,
  },
  ibdAtWorkLinkText: {
    fontSize: FLARE_FONT_SIZE.muted,
    lineHeight: FLARE_LINE_HEIGHT.muted,
    fontFamily: FLARE_FONT_FAMILY.medium,
    textDecorationLine: "underline",
  },
  aboutBody: { fontSize: 13, lineHeight: 20, marginBottom: 12 },
  aboutBodyLast: { fontSize: 13, lineHeight: 20, marginBottom: 0 },
  infoSectionContentEnd: { marginBottom: 0 },
  ibdBulletList: { gap: 8 },
  ibdBulletRow: { flexDirection: "row", alignItems: "flex-start" },
  ibdBulletDot: { fontSize: 14, lineHeight: 20, marginRight: 8, fontFamily: TYPOGRAPHY.fontFamily.semibold },
  ibdBulletText: { flex: 1, fontSize: 13, lineHeight: 20 },
  ibdCheckList: { gap: 8 },
  ibdCheckRow: { flexDirection: "row", alignItems: "flex-start" },
  ibdCheckIcon: { marginRight: 8, marginTop: 2 },
  ibdCheckText: { flex: 1, fontSize: 13, lineHeight: 20 },
  aboutContactSectionTitle: { marginTop: 28 },
  /** Contact card: paragraph only; spacing to email row is handled by button `marginTop`. */
  aboutContactIntro: { marginBottom: 0 },
  /** Sits directly under Contact intro copy. */
  aboutSupportButton: { alignSelf: "flex-start", marginTop: 10, paddingVertical: 10, paddingHorizontal: 4 },
  aboutSupportButtonPressed: { opacity: 0.75 },
  aboutSupportButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  /** Version / build separated from branding hero — typical for production About screens. */
  aboutFooter: { paddingTop: 28, paddingBottom: 16, paddingHorizontal: 16 },
  moreNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  moreNavRowLabel: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.regular, flex: 1, paddingRight: 10 },
  headerTitleWithHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerRightCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recentLogsViewAllRow: { alignItems: "flex-end", marginBottom: 8 },
  recentLogsViewAllText: { ...FLARE_INLINE_ACTION_LINK },
  recentLogsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  recentLogsRowDate: { fontSize: 14, fontFamily: TYPOGRAPHY.fontFamily.medium },
  recentLogsRowTime: { fontSize: 12, fontFamily: TYPOGRAPHY.fontFamily.regular },
  recentLogsEmpty: { alignItems: "center", paddingVertical: 16, paddingHorizontal: 8 },
  recentLogsEmptyCta: { marginTop: 8 },
  /** Logged-at line above symptom detail review cards. */
  symptomDetailLoggedAt: {
    fontSize: FLARE_FONT_SIZE.caption,
    fontFamily: FLARE_FONT_FAMILY.regular,
    marginBottom: 16,
    textAlign: "center",
    lineHeight: FLARE_LINE_HEIGHT.caption,
  },
  hydrationCard: { padding: 0 },
  hydrationCardBody: { position: "relative", alignSelf: "stretch" },
  hydrationTrackerBody: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: 18,
    paddingTop: SPACING.md + HYDRATION_EDIT_TARGET_HEIGHT + SPACING.sm,
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  hydrationEditTargetSlot: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    zIndex: 2,
  },
  hydrationEditTarget: {
    height: HYDRATION_EDIT_TARGET_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    gap: 5,
    borderRadius: RADIUS.pill,
    overflow: "hidden",
  },
  hydrationEditTargetText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.fontSize.md,
    lineHeight: 18,
  },
  hydrationHelpLinkPress: {
    flexDirection: "row",
    alignItems: "center",
    ...HELP_NAV_LINK_PRESS,
    gap: STACKED_LINE_GAP + 2,
    marginTop: CONFIRM_MODAL_STACK_GAP,
  },
  hydrationHelpLink: {
    ...HELP_NAV_LINK_LABEL,
  },
  detailFieldsStack: { alignSelf: "stretch" },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  personalFields: {
    gap: SPACING.lg,
  },
  personalDetailsStack: {
    gap: SPACING.card,
  },
  personalNameDivider: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    bottom: -(SPACING.card - StyleSheet.hairlineWidth) / 2,
  },
  legalLinks: {
    gap: SPACING.card,
  },
  legalIconDisc: {
    width: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  personalFieldRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    minHeight: 48,
  },
  personalFieldRowAlignStart: {
    alignItems: "flex-start",
  },
  personalFieldText: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.xs,
  },
  personalFieldLabel: {
    fontSize: textRoles.meta.fontSize,
    lineHeight: textRoles.meta.lineHeight,
  },
  personalFieldValue: {
    fontSize: textRoles.row.fontSize,
    lineHeight: textRoles.row.lineHeight,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  settingTextCol: {
    flex: 1,
    gap: SPACING.xs,
  },
  settingTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  settingTitle: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  settingCardTitle: {
    fontSize: textRoles.row.fontSize,
    lineHeight: textRoles.row.lineHeight,
  },
  settingHint: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    lineHeight: 18,
  },
  settingCardHint: {
    fontSize: textRoles.meta.fontSize,
    lineHeight: textRoles.meta.lineHeight,
  },
  /** Flush with the title: 18 icon + the title-row gap. */
  settingHintWithIcon: {
    marginLeft: 18 + SPACING.sm,
  },
  appearanceSwitchTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 4,
    justifyContent: "center",
    position: "relative",
  },
  appearanceSwitchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 1.25,
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
  appearanceSwitchIconSlot: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  appearanceSwitchIconLeft: { left: 5 },
  appearanceSwitchIconRight: { right: 7 },
  /** System switch shape for Unlock. Not the Theme control. */
  unlockSwitch: {
    width: 52,
    height: 32,
    justifyContent: "center",
  },
  unlockSwitchTrack: {
    position: "absolute",
    left: 9,
    width: 34,
    height: 14,
    borderRadius: 7,
  },
  unlockSwitchThumb: {
    position: "absolute",
    top: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.25,
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
});
