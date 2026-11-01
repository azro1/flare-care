import React from "react";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  ChartLine,
  Check,
  CheckCheck,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleHelp,
  CircleMinus,
  Circle,
  CircleUser,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  CupSoda,
  DoorOpen,
  Droplet,
  EllipsisVertical,
  Expand,
  Eye,
  EyeOff,
  FileText,
  Fingerprint,
  Footprints,
  HandHeart,
  Hash,
  HeartPulse,
  House,
  Info,
  List,
  Lock,
  Mail,
  MessageSquare,
  Moon,
  Newspaper,
  Package,
  PenLine,
  Pill,
  Plus,
  Scale,
  Share,
  Send,
  Share2,
  Shrink,
  Snowflake,
  SquarePen,
  Stethoscope,
  Sun,
  Thermometer,
  Toilet,
  Trash,
  Trash2,
  TrendingUp,
  Utensils,
  User,
  Wrench,
  X,
  Clock,
  Activity,
  Heart,
  LogOut,
  Briefcase,
  MapPin,
  Shield,
  CreditCard,
  Settings,
  type LucideIcon,
} from "lucide-react-native";

/** Shared stroke for every Lucide glyph - keep outline weight identical. */
export const FLARE_LUCIDE_STROKE = 2;

/** When true, feature/tab/chrome icons render filled Ionicons/MCI equivalents. */
export const FILLED_ICONS = true;

/** Bottom tab bar icon size - keep in sync with `TAB_BAR.iconSize`. */
export const FLARE_TAB_LUCIDE_SIZE = 22;

/**
 * Feature icons - Lucide outline only (filled mapped in FlareLucideIcon).
 * Spike: dashboard Check-in / My health / My tools / My care tiles.
 */
export const FLARE_FEATURE_LUCIDE = {
  symptoms: Thermometer,
  trackMeds: ChartLine,
  wellbeing: HeartPulse,
  meds: Pill,
  hydration: CupSoda,
  bowel: Toilet,
  weight: Scale,
  supplies: Package,
  appointments: Calendar,
  reports: FileText,
  /** Fluid / measurement output log (Tools). */
  output: Droplet,
  /** Food & Drink intake diary (Tools). */
  intake: Utensils,
  /** Out & About hub (Tools) - leaving the house / helpers. */
  outAbout: DoorOpen,
  /** Going Out checklist - out on foot / leaving the house. */
  goingOut: Footprints,
  /** My tools hub entry on home. */
  tools: Wrench,
  /** Logging trends over time (My health). */
  trends: TrendingUp,
} as const;

export type FlareFeatureLucideKey = keyof typeof FLARE_FEATURE_LUCIDE;

/** Bottom nav - Lucide outline only (active = primary color, not a filled glyph). */
export const FLARE_TAB_LUCIDE = {
  today: House,
  track: Activity,
  care: Heart,
  me: CircleUser,
  home: House,
  trends: TrendingUp,
  logs: List,
  account: CircleUser,
  delete: Trash2,
} as const;

/** Header / chrome glyphs. */
export const FLARE_CHROME_LUCIDE = {
  overflow: EllipsisVertical,
  close: X,
  removeRow: CircleMinus,
  back: ArrowLeft,
  forward: ChevronRight,
  down: ChevronDown,
  up: ChevronUp,
  calendar: Calendar,
  time: Clock,
  dose: Hash,
  book: BookOpen,
  check: Check,
  checkDone: CheckCheck,
  checkCircle: CircleCheck,
  circle: Circle,
  edit: SquarePen,
  penLine: PenLine,
  rowEdit: SquarePen,
  rowDelete: Trash2,
  delete: Trash2,
  trash: Trash,
  add: Plus,
  info: CircleHelp,
  infoCircle: Info,
  lock: Lock,
  newspaper: Newspaper,
  notifications: Bell,
  notificationsOff: BellOff,
  person: User,
  brandMark: HandHeart,
  eye: Eye,
  eyeOff: EyeOff,
  fingerprint: Fingerprint,
  send: Send,
  share: Share2,
  shareUp: Share,
  message: MessageSquare,
  mail: Mail,
  sun: Sun,
  moon: Moon,
  expandOpen: Expand,
  expandClose: Shrink,
  logOut: LogOut,
  briefcase: Briefcase,
  mapPin: MapPin,
  shield: Shield,
  card: CreditCard,
  settings: Settings,
  help: CircleHelp,
  bell: Bell,
  stethoscope: Stethoscope,
} as const;

/**
 * Greeting-card weather - OWM `/img/wn/{id}@2x.png` -> Lucide.
 */
export const FLARE_WEATHER_LUCIDE = {
  clearDay: Sun,
  clearNight: Moon,
  partlyCloudyDay: CloudSun,
  partlyCloudyNight: CloudMoon,
  cloudy: Cloud,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  thunder: CloudLightning,
  snow: Snowflake,
  fog: CloudFog,
} as const;

export type FlareWeatherLucideKey = keyof typeof FLARE_WEATHER_LUCIDE;

/** OWM icon id (e.g. `02d`) -> Lucide weather glyph. */
export function owmIconIdToLucide(iconId: string | null | undefined): LucideIcon {
  if (!iconId || iconId.length < 2) return FLARE_WEATHER_LUCIDE.partlyCloudyDay;
  const code = iconId.slice(0, 2);
  const night = iconId.endsWith("n");
  switch (code) {
    case "01":
      return night ? FLARE_WEATHER_LUCIDE.clearNight : FLARE_WEATHER_LUCIDE.clearDay;
    case "02":
      return night ? FLARE_WEATHER_LUCIDE.partlyCloudyNight : FLARE_WEATHER_LUCIDE.partlyCloudyDay;
    case "03":
    case "04":
      return FLARE_WEATHER_LUCIDE.cloudy;
    case "09":
      return FLARE_WEATHER_LUCIDE.drizzle;
    case "10":
      return FLARE_WEATHER_LUCIDE.rain;
    case "11":
      return FLARE_WEATHER_LUCIDE.thunder;
    case "13":
      return FLARE_WEATHER_LUCIDE.snow;
    case "50":
      return FLARE_WEATHER_LUCIDE.fog;
    default:
      return FLARE_WEATHER_LUCIDE.partlyCloudyDay;
  }
}

type FilledGlyph =
  | { pack: "ion"; name: React.ComponentProps<typeof Ionicons>["name"] }
  | { pack: "mci"; name: React.ComponentProps<typeof MaterialCommunityIcons>["name"] };

/** Chevrons / close / arrows stay simple Lucide glyphs even when FILLED_ICONS. */
const KEEP_SIMPLE = new Set<LucideIcon>([
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  X,
  Plus,
  Check,
  CheckCheck,
  EllipsisVertical,
  Expand,
  Shrink,
]);

const FILLED_BY_LUCIDE = new Map<LucideIcon, FilledGlyph>([
  // Tabs
  [House, { pack: "ion", name: "home" }],
  [Activity, { pack: "ion", name: "stats-chart" }],
  [Heart, { pack: "ion", name: "heart" }],
  [CircleUser, { pack: "ion", name: "person-circle" }],
  [List, { pack: "ion", name: "list" }],
  [Trash2, { pack: "ion", name: "trash" }],
  [Trash, { pack: "ion", name: "trash" }],
  // Features
  [Pill, { pack: "mci", name: "pill" }],
  [CupSoda, { pack: "mci", name: "cup-water" }],
  [Droplet, { pack: "ion", name: "water" }],
  [Thermometer, { pack: "mci", name: "thermometer" }],
  [ChartLine, { pack: "mci", name: "chart-line" }],
  [HeartPulse, { pack: "mci", name: "heart-pulse" }],
  [Toilet, { pack: "mci", name: "toilet" }],
  [Scale, { pack: "mci", name: "scale" }],
  [Package, { pack: "mci", name: "package-variant" }],
  [Calendar, { pack: "ion", name: "calendar" }],
  [FileText, { pack: "ion", name: "document-text" }],
  [Utensils, { pack: "mci", name: "silverware-fork-knife" }],
  [DoorOpen, { pack: "mci", name: "door-open" }],
  [Footprints, { pack: "mci", name: "shoe-print" }],
  [Wrench, { pack: "mci", name: "wrench" }],
  [TrendingUp, { pack: "mci", name: "trending-up" }],
  // Chrome (filled where a good match exists)
  [User, { pack: "ion", name: "person" }],
  [Bell, { pack: "ion", name: "notifications" }],
  [BellOff, { pack: "ion", name: "notifications-off" }],
  [BookOpen, { pack: "mci", name: "book-open" }],
  [Clock, { pack: "ion", name: "time" }],
  [CircleCheck, { pack: "ion", name: "checkmark-circle" }],
  [CircleHelp, { pack: "ion", name: "help-circle" }],
  [Info, { pack: "ion", name: "information-circle" }],
  [Lock, { pack: "ion", name: "lock-closed" }],
  [Newspaper, { pack: "mci", name: "newspaper" }],
  [SquarePen, { pack: "mci", name: "pencil" }],
  [PenLine, { pack: "mci", name: "pencil" }],
  [Eye, { pack: "ion", name: "eye" }],
  [EyeOff, { pack: "ion", name: "eye-off" }],
  [Fingerprint, { pack: "mci", name: "fingerprint" }],
  [Send, { pack: "ion", name: "send" }],
  [Share2, { pack: "ion", name: "share-social" }],
  [Share, { pack: "ion", name: "share" }],
  [MessageSquare, { pack: "ion", name: "chatbubble" }],
  [Mail, { pack: "ion", name: "mail" }],
  [Sun, { pack: "ion", name: "sunny" }],
  [Moon, { pack: "ion", name: "moon" }],
  [LogOut, { pack: "mci", name: "logout" }],
  [Briefcase, { pack: "mci", name: "briefcase" }],
  [MapPin, { pack: "mci", name: "map-marker" }],
  [Shield, { pack: "mci", name: "shield" }],
  [CreditCard, { pack: "mci", name: "credit-card" }],
  [Settings, { pack: "ion", name: "settings" }],
  [Stethoscope, { pack: "mci", name: "stethoscope" }],
  [HandHeart, { pack: "mci", name: "hand-heart" }],
  [CircleMinus, { pack: "mci", name: "minus-circle" }],
  [Circle, { pack: "ion", name: "ellipse" }],
  // Weather
  [Cloud, { pack: "ion", name: "cloud" }],
  [CloudSun, { pack: "ion", name: "partly-sunny" }],
  [CloudMoon, { pack: "ion", name: "cloudy-night" }],
  [CloudDrizzle, { pack: "ion", name: "rainy" }],
  [CloudRain, { pack: "ion", name: "rainy" }],
  [CloudLightning, { pack: "ion", name: "thunderstorm" }],
  [Snowflake, { pack: "ion", name: "snow" }],
  [CloudFog, { pack: "mci", name: "weather-fog" }],
]);

export function FlareLucideIcon({
  icon: Icon,
  size,
  color,
  strokeWidth = FLARE_LUCIDE_STROKE,
  ...props
}: {
  icon: LucideIcon;
  size: number;
  color: string;
  strokeWidth?: number;
} & Omit<React.ComponentProps<LucideIcon>, "size" | "color" | "strokeWidth">) {
  // Lucide glyphs are often forward-ref objects (`typeof` -> "object"), not plain functions.
  if (Icon == null) return null;

  if (FILLED_ICONS && !KEEP_SIMPLE.has(Icon)) {
    const filled = FILLED_BY_LUCIDE.get(Icon);
    if (filled?.pack === "ion") {
      return <Ionicons name={filled.name} size={size} color={color} />;
    }
    if (filled?.pack === "mci") {
      return <MaterialCommunityIcons name={filled.name} size={size} color={color} />;
    }
  }

  return <Icon size={size} color={color} strokeWidth={strokeWidth} {...props} />;
}