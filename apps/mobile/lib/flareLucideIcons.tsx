import React from "react";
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
  Contrast,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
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
  Pencil,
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
  createLucideIcon,
  type LucideIcon,
} from "lucide-react-native";

/** Lucide CupSoda 1.33.0 without the straw. Points are already 1.25× and 1 unit lower in the 24 box. */
const CupSodaPlain = createLucideIcon("CupSoda", [
  ["path", { d: "M4.5 4.5l2.1875 15.35a2.5 2.5 0 0 0 2.5 2.15h5.675a2.5 2.5 0 0 0 2.5-2.15L19.5 4.5", key: "8166m8" }],
  ["path", { d: "M3.25 4.5h17.5", key: "pcz4l3" }],
  ["path", { d: "M5.75 13.25a8.0875 8.0875 0 0 1 6.25 0 8.0875 8.0875 0 0 0 6.25 0", key: "yjz344" }],
]);

export type { LucideIcon };

/** Shared stroke for every Lucide glyph - keep outline weight identical. */
export const FLARE_LUCIDE_STROKE = 2;

/** Bottom tab bar icon size - keep in sync with `TAB_BAR.iconSize`. */
export const FLARE_TAB_LUCIDE_SIZE = 22;

/**
 * Feature icons. Lucide only.
 * Spike: dashboard Check-in / My health / My tools / My care tiles.
 */
export const FLARE_FEATURE_LUCIDE = {
  symptoms: Thermometer,
  trackMeds: ChartLine,
  wellbeing: HeartPulse,
  meds: Pill,
  hydration: CupSodaPlain,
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
  contrast: Contrast,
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
  pencil: Pencil,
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
  scale: Scale,
  card: CreditCard,
  settings: Settings,
  help: CircleHelp,
  bell: Bell,
  notes: FileText,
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

  return <Icon size={size} color={color} strokeWidth={strokeWidth} {...props} />;
}