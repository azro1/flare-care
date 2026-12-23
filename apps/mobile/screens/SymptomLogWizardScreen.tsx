import { FLARE_FEATURE_LUCIDE, FLARE_TAB_LUCIDE, FlareLucideIcon, FLARE_CHROME_LUCIDE, type LucideIcon } from "../lib/flareLucideIcons";
import { Brain, CalendarCheck, Cigarette, Gauge, Wine } from "lucide-react-native";
import { Brown_separator } from "../lib/brown_separator";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  type ScrollView as RNScrollView,
} from "react-native";
import { SAVED_TRACK_HISTORY_MESSAGE, showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { Card } from "../components/MidnightLagoonCard";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { TrayRow } from "../components/MidnightLagoonTray";
import { OptionChip } from "../components/OptionChip";
import { NumberStepper } from "../components/NumberStepper";
import { WizardProgressBar } from "../components/WizardProgressBar";
import { type WizardReviewField } from "../components/symptomReviewLayout";
import { PrimaryButton, SecondaryButton } from "../components/FlareButton";
import { flareFieldErrorStyle, FlareTextInput } from "../components/FlareInput";
import { invalidateDashboardSnapshot } from "../lib/dashboardSnapshotCache";
import { formatUkDate } from "../lib/formatUkDate";
import { supabase, TABLES } from "../lib/supabase";
import { symptomWizardTryAdvance, type DateErrorsState } from "../lib/symptomWizardNextStep";
import {
  buildSymptomInsertPayload,
  createEmptySymptomForm,
  fetchUserPreferencesRow,
  getSymptomReviewEditStep,
  getSymptomReviewSectionLastStep,
  getSymptomWizardPhaseProgress,
  resolveAlcoholStep12Phase,
  resolveSmokingStep10Phase,
  SYMPTOM_WIZARD_REVIEW_STEP,
  SYMPTOM_WIZARD_SECTION_LABELS,
  symptomLogRowToForm,
  type SymptomReviewSectionId,
  SEVERITY_WORD_OPTIONS,
  STRESS_WORD_OPTIONS,
  type MealRow,
  type SymptomFormData,
  type UserPreferencesShape,
  updateSymptomLog,
  upsertUserPreferencesMobile,
} from "../lib/symptomWizardShared";
import { SPACING, RADIUS, TYPOGRAPHY } from "../designTokens";
import { HEADER_CHROME_ICON_SIZE, REVIEW_GROUP_LINE_BELOW_ICON, REVIEW_LOG_CARD, TRACK_TILES } from "../lib/layoutConstants";
import { TILE_CHIP } from "../lib/slateSage";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

function symptomWizardStorageKeys(userId: string) {
  return [`symptom-wizard-mobile-step:${userId}`, `symptom-wizard-mobile-form:${userId}`];
}

async function clearSymptomWizardStorage(userId: string) {
  await AsyncStorage.multiRemove(symptomWizardStorageKeys(userId));
}

function cloneForm(f: SymptomFormData): SymptomFormData {
  return JSON.parse(JSON.stringify(f)) as SymptomFormData;
}

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseYmd(s: string): Date {
  const d = new Date(`${s}T12:00:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

function isAndroidDatePickerDismissed(event: { type?: string }): boolean {
  return Platform.OS === "android" && event.type === "dismissed";
}

function isDrinkRow(item: MealRow): boolean {
  if (item.kind === "drink") return true;
  if (item.kind === "food") return false;
  return (item.quantity ?? "").toLowerCase().includes("ml");
}

function splitDrinkPortion(quantity: string): { amount: string; size: string } {
  let q = (quantity ?? "").trim();
  let size = "";
  for (const portion of ["Small", "Medium", "Large"] as const) {
    if (q === portion) return { amount: "", size: portion };
    const suffix = ` ${portion}`;
    if (q.endsWith(suffix)) {
      size = portion;
      q = q.slice(0, -suffix.length).trim();
      break;
    }
  }
  const amount = q.replace(/\s*ml$/i, "").replace(/[^0-9]/g, "");
  return { amount, size };
}

function joinDrinkPortion(amount: string, size: string): string {
  const digits = amount.replace(/[^0-9]/g, "");
  if (digits && size) return `${digits} ${size}`;
  return digits || size;
}

const FOOD_PORTION_SIZES = ["Small", "Medium", "Large"] as const;

function splitFoodPortion(quantity: string): { amount: string; size: string } {
  const q = (quantity ?? "").trim();
  const exact = FOOD_PORTION_SIZES.find((size) => size === q);
  if (exact) return { amount: "", size: exact };
  for (const size of FOOD_PORTION_SIZES) {
    const suffix = ` ${size}`;
    if (q.endsWith(suffix)) return { amount: q.slice(0, -suffix.length).trim(), size };
  }
  return { amount: q.replace(/[^0-9]/g, "").slice(0, 2), size: "" };
}

function joinFoodPortion(amount: string, size: string): string {
  const digits = amount.replace(/[^0-9]/g, "").slice(0, 2);
  if (digits && size) return `${digits} ${size}`;
  return digits || size;
}

const SYMPTOM_REVIEW_STEP = SYMPTOM_WIZARD_REVIEW_STEP;

function reviewRowIcon(label: string): LucideIcon {
  switch (label) {
    case "Start Date":
      return FLARE_CHROME_LUCIDE.calendar;
    case "End Date":
      return CalendarCheck;
    case "Still ongoing":
      return FLARE_TAB_LUCIDE.track;
    case "Severity":
      return Gauge;
    case "Stress Level":
      return Brain;
    case "Usually":
    case "Change":
      return FLARE_FEATURE_LUCIDE.bowel;
    case "Breakfast":
    case "Lunch":
    case "Dinner":
      return FLARE_FEATURE_LUCIDE.intake;
    case "Smoker":
    case "Smoking Habits":
    case "Smoked":
    case "Smoked today":
      return Cigarette;
    case "Alcohol":
    case "Alcohol Habits (on average)":
    case "Alcohol consumed":
    case "Drank today":
      return Wine;
    default:
      return FLARE_CHROME_LUCIDE.notes;
  }
}

function primaryAtOpacity(hex: string, opacity: number): string {
  const h = hex.replace("#", "");
  const r = Number.parseInt(h.slice(0, 2), 16);
  const g = Number.parseInt(h.slice(2, 4), 16);
  const b = Number.parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function ReviewIconSection({
  title,
  fields,
  onEdit,
  first,
  connector,
  connectorIcons,
}: {
  title: string;
  fields: WizardReviewField[];
  onEdit: () => void;
  first?: boolean;
  /** First row keeps its circle. Later rows have no circle, with a line under the first circle. */
  connector?: boolean;
  /** Rows with these labels keep a circle. Each one starts its own line through the icon-free rows under it. */
  connectorIcons?: readonly string[];
}) {
  const c = useFlareColors();
  const chip = c.isDark ? TILE_CHIP.dark : TILE_CHIP.light;
  const visible = fields.filter((field) => field.value !== "");
  if (!visible.length) return null;
  const grouped = connector || Boolean(connectorIcons?.length);
  const keepsIcon = (field: WizardReviewField, index: number) => {
    if (!grouped) return true;
    if (connectorIcons?.length) return connectorIcons.includes(field.label);
    return index === 0;
  };
  const groups: { icon: WizardReviewField; iconIndex: number; rest: { field: WizardReviewField; index: number }[] }[] = [];
  visible.forEach((field, index) => {
    if (keepsIcon(field, index) || !groups.length) {
      groups.push({ icon: field, iconIndex: index, rest: [] });
    } else {
      groups[groups.length - 1].rest.push({ field, index });
    }
  });
  const rowBody = (field: WizardReviewField, withIcon: boolean) => (
    <>
      {withIcon ? (
        <View collapsable={false} style={[styles.reviewIconDisc, { backgroundColor: chip.circle }]}>
          <FlareLucideIcon icon={reviewRowIcon(field.label)} size={TRACK_TILES.iconSize} color={chip.icon} />
        </View>
      ) : (
        <View collapsable={false} style={styles.reviewIconSlot} />
      )}
      <View style={styles.reviewIconText}>
        {field.label ? (
          <Text
            style={[
              styles.reviewIconLabel,
              !withIcon && Boolean(connectorIcons?.length) && styles.reviewIconValue,
              { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular },
            ]}
          >
            {field.label}
          </Text>
        ) : null}
        <Text style={[styles.reviewIconValue, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>{field.value}</Text>
      </View>
    </>
  );
  return (
    <View style={first ? undefined : styles.reviewSectionFollow}>
      <View style={styles.reviewSectionHead}>
        <SectionLabel style={styles.reviewInCardLabel}>{title}</SectionLabel>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
          onPress={onEdit}
          hitSlop={13}
          style={styles.reviewPencil}
        >
          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={HEADER_CHROME_ICON_SIZE} color={c.textSecondary} />
        </Pressable>
      </View>
      {groups.map((group, groupIndex) => (
        <View key={`${group.icon.label}-${group.iconIndex}`} style={[groupIndex > 0 && styles.reviewIconRowFollow, styles.reviewConnectorGroup]}>
          {group.rest.length > 0 ? (
            <View pointerEvents="none" style={[styles.reviewConnector, { backgroundColor: primaryAtOpacity(c.primary, 0.3) }]} />
          ) : null}
          <View style={styles.reviewIconRow}>{rowBody(group.icon, keepsIcon(group.icon, group.iconIndex))}</View>
          {group.rest.map((item) => (
            <View key={`${item.field.label}-${item.index}`} style={[styles.reviewIconRow, styles.reviewIconRowFollow]}>
              {rowBody(item.field, false)}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export function SymptomLogWizardScreen({ user }: { user: SessionUser }) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const editId = String((route.params as { editId?: string } | undefined)?.editId ?? "");
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "wizard");
  
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [userPreferences, setUserPreferences] = useState<UserPreferencesShape | null>(null);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [form, setForm] = useState<SymptomFormData>(() => createEmptySymptomForm());
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [dateErrors, setDateErrors] = useState<DateErrorsState>({
    day: "",
    month: "",
    year: "",
    endDay: "",
    endMonth: "",
    endYear: "",
  });
  const [history, setHistory] = useState<{ step: number; form: SymptomFormData }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editId));
  const [picker, setPicker] = useState<null | "start" | "end">(null);
  const [editingReviewSection, setEditingReviewSection] = useState<SymptomReviewSectionId | null>(null);
  const scrollRef = useRef<RNScrollView>(null);
  const formRef = useRef(form);
  formRef.current = form;
  const advancingRef = useRef(false);
  const leavingRef = useRef(false);
  const placeRef = useRef("0");
  const numberTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAdvanceTimers = () => {
    if (numberTimer.current) {
      clearTimeout(numberTimer.current);
      numberTimer.current = null;
    }
    if (textTimer.current) {
      clearTimeout(textTimer.current);
      textTimer.current = null;
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentStep]);

  useEffect(() => {
    return () => {
      void clearSymptomWizardStorage(user.id);
    };
  }, [user.id]);

  useEffect(() => {
    (async () => {
      setLoadingPrefs(true);
      try {
        const prefs = await fetchUserPreferencesRow(user.id);
        setUserPreferences(prefs);
        setIsFirstTimeUser(editId ? false : !prefs);
      } finally {
        setLoadingPrefs(false);
      }
    })();
  }, [editId, user.id]);

  useEffect(() => {
    if (!editId) return;
    let cancelled = false;
    (async () => {
      setLoadingEdit(true);
      const { data, error } = await supabase
        .from(TABLES.LOG_SYMPTOMS)
        .select("*")
        .eq("user_id", user.id)
        .eq("id", editId)
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        showFlareAlert("Could not load entry");
        navigation.goBack();
        return;
      }
      const loadedForm = symptomLogRowToForm(data as Record<string, unknown>);
      setForm(loadedForm);
      setCurrentStep(SYMPTOM_REVIEW_STEP);
      setHistory([]);
      setLoadingEdit(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [editId, navigation, user.id]);

  const phase = useMemo(
    () => getSymptomWizardPhaseProgress(currentStep, isFirstTimeUser, userPreferences),
    [currentStep, isFirstTimeUser, userPreferences],
  );

  const symptomDayDate = form.symptomStartDate ? parseYmd(form.symptomStartDate) : null;
  const hasValidSymptomDay = Boolean(symptomDayDate && !Number.isNaN(symptomDayDate.getTime()));
  const isSymptomDayToday = hasValidSymptomDay && symptomDayDate!.toDateString() === new Date().toDateString();
  const symptomDayLabel = hasValidSymptomDay ? formatUkDate(symptomDayDate!) : "this day";

  const smokingStep10Phase = resolveSmokingStep10Phase(form);
  const alcoholStep12Phase = resolveAlcoholStep12Phase(form);
  placeRef.current = `${currentStep}:${smokingStep10Phase}:${alcoholStep12Phase}`;

  useEffect(() => {
    advancingRef.current = false;
    leavingRef.current = false;
    return () => {
      clearAdvanceTimers();
    };
  }, [currentStep, smokingStep10Phase, alcoholStep12Phase]);

  const mealReviewEntries = useMemo(() => {
    const entries: { label: string; skipped?: boolean; items?: MealRow[] }[] = [];
    const add = (
      meal: "breakfast" | "lunch" | "dinner",
      label: string,
      skipKey: "breakfast_skipped" | "lunch_skipped" | "dinner_skipped",
    ) => {
      const items = form[meal].filter((i) => i.food.trim());
      if (items.length) entries.push({ label, items });
      else if (form[skipKey]) entries.push({ label, skipped: true });
    };
    add("breakfast", "Breakfast", "breakfast_skipped");
    add("lunch", "Lunch", "lunch_skipped");
    add("dinner", "Dinner", "dinner_skipped");
    return entries;
  }, [form]);

  const showLifestyleReview =
    isFirstTimeUser || typeof form.smoked_on_symptom_day === "boolean" || typeof form.drank_on_symptom_day === "boolean";

  const reviewDurationFields = useMemo((): WizardReviewField[] => {
    const fields: WizardReviewField[] = [
      { label: "Start Date", value: form.symptomStartDate ? formatUkDate(form.symptomStartDate) : "Not set" },
      { label: "Still ongoing", value: form.isOngoing ? "Yes" : "No" },
    ];
    if (!form.isOngoing && form.symptomEndDate) {
      fields.push({ label: "End Date", value: formatUkDate(form.symptomEndDate) });
    }
    return fields;
  }, [form]);

  const reviewSeverityFields = useMemo((): WizardReviewField[] => {
    return [
      { label: "Severity", value: form.severity ? `${form.severity}/10` : "Not set" },
      { label: "Stress Level", value: form.stress_level ? `${form.stress_level}/10` : "Not set" },
    ];
  }, [form]);

  const reviewBathroomFields = useMemo((): WizardReviewField[] => {
    const fields: WizardReviewField[] = [
      {
        label: "Usually",
        value: form.normal_bathroom_frequency ? `${form.normal_bathroom_frequency} a day` : "Not set",
      },
    ];
    if (form.bathroom_frequency_changed === "yes" && form.bathroom_frequency_change_details?.trim()) {
      fields.push({ label: "Change", value: form.bathroom_frequency_change_details.trim() });
    }
    return fields;
  }, [form]);

  const reviewLifestyleFields = useMemo((): WizardReviewField[] => {
    if (!showLifestyleReview) return [];
    const fields: WizardReviewField[] = [];
    if (isFirstTimeUser) {
      fields.push({ label: "Smoker", value: form.smoker ? "Yes" : "No" });
    }
    if (isFirstTimeUser && form.smoker === true && form.smoking_habits?.trim()) {
      fields.push({ label: "Smoking Habits", value: form.smoking_habits.trim() });
    }
    if (!isFirstTimeUser && typeof form.smoked_on_symptom_day === "boolean") {
      fields.push({
        label: isSymptomDayToday ? "Smoked today" : "Smoked",
        value: form.smoked_on_symptom_day ? form.smoked_amount_on_symptom_day?.trim() || "Yes" : "No",
      });
    }
    if (isFirstTimeUser && form.smoker === true && form.smoked_amount_on_symptom_day?.trim()) {
      fields.push({
        label: isSymptomDayToday ? "Smoked today" : "Smoked",
        value: form.smoked_amount_on_symptom_day.trim(),
      });
    }
    if (isFirstTimeUser) {
      fields.push({ label: "Alcohol", value: form.alcohol ? "Yes" : "No" });
    }
    if (isFirstTimeUser && form.alcohol === true && form.average_alcohol_units_pw?.trim()) {
      fields.push({ label: "Alcohol Habits (on average)", value: `${form.average_alcohol_units_pw.trim()} units/week` });
    }
    if (!isFirstTimeUser && typeof form.drank_on_symptom_day === "boolean") {
      fields.push({
        label: isSymptomDayToday ? "Drank today" : "Alcohol consumed",
        value: form.drank_on_symptom_day
          ? form.alcohol_units_on_symptom_day?.trim()
            ? `${form.alcohol_units_on_symptom_day.trim()} units`
            : "Yes"
          : "No",
      });
    }
    if (isFirstTimeUser && form.alcohol === true && form.alcohol_units_on_symptom_day?.trim()) {
      fields.push({
        label: isSymptomDayToday ? "Drank today" : "Alcohol consumed",
        value: `${form.alcohol_units_on_symptom_day.trim()} units`,
      });
    }
    return fields;
  }, [form, isFirstTimeUser, isSymptomDayToday, showLifestyleReview, symptomDayLabel]);

  const returnToReview = useCallback(() => {
    setCurrentStep(SYMPTOM_REVIEW_STEP);
    setEditingReviewSection(null);
    setFieldErrors({});
  }, []);

  const openReviewEdit = useCallback(
    (section: SymptomReviewSectionId) => {
      const entryStep = getSymptomReviewEditStep(section, isFirstTimeUser, userPreferences);
      if (entryStep == null) return;
      setEditingReviewSection(section);
      setCurrentStep(entryStep);
      setFieldErrors({});
    },
    [isFirstTimeUser, userPreferences],
  );

  const goBackInternal = useCallback(() => {
    leavingRef.current = true;
    clearAdvanceTimers();
    if (currentStep === SYMPTOM_REVIEW_STEP && !editingReviewSection) {
      navigation.goBack();
      return true;
    }
    if (editingReviewSection) {
      const entryStep = getSymptomReviewEditStep(editingReviewSection, isFirstTimeUser, userPreferences);
      if (entryStep != null && currentStep === entryStep) {
        returnToReview();
        return true;
      }
    }
    const prev = history[history.length - 1];
    if (prev && !editingReviewSection) {
      if (prev.step <= 0) {
        navigation.goBack();
        return true;
      }
      setHistory((h) => h.slice(0, -1));
      setCurrentStep(prev.step);
      setForm(prev.form);
      setFieldErrors({});
      setDateErrors({ day: "", month: "", year: "", endDay: "", endMonth: "", endYear: "" });
      return true;
    }
    if (editingReviewSection) {
      const previousStep = currentStep - 1;
      if (previousStep >= 1) {
        setCurrentStep(previousStep);
        setFieldErrors({});
        setDateErrors({ day: "", month: "", year: "", endDay: "", endMonth: "", endYear: "" });
        return true;
      }
      returnToReview();
      return true;
    }
    if (editId && currentStep > 1) {
      setCurrentStep((step) => step - 1);
      setFieldErrors({});
      setDateErrors({ day: "", month: "", year: "", endDay: "", endMonth: "", endYear: "" });
      return true;
    }
    navigation.goBack();
    return true;
  }, [currentStep, editId, editingReviewSection, history, isFirstTimeUser, navigation, returnToReview, userPreferences]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", goBackInternal);
    return () => sub.remove();
  }, [goBackInternal]);

  const advanceFrom = useCallback(
    (source: SymptomFormData) => {
      if (advancingRef.current) return;
      clearAdvanceTimers();
      const res = symptomWizardTryAdvance({
        currentStep,
        form: source,
        isFirstTimeUser,
        userPreferences,
      });
      if (!res.ok) {
        setForm(source);
        setFieldErrors(res.fieldErrors);
        setDateErrors(res.dateErrors);
        return;
      }
      setFieldErrors({});
      if (res.clearDateErrors) setDateErrors({ day: "", month: "", year: "", endDay: "", endMonth: "", endYear: "" });
      setForm(res.form);
      advancingRef.current = true;
      if (editingReviewSection) {
        const sectionLast = getSymptomReviewSectionLastStep(editingReviewSection);
        if (res.nextStep > sectionLast) {
          returnToReview();
          return;
        }
        setCurrentStep(res.nextStep);
        return;
      }
      if (res.nextStep === SYMPTOM_REVIEW_STEP) {
        setEditingReviewSection(null);
      }
      setHistory((h) => [...h, { step: currentStep, form: cloneForm(source) }]);
      setCurrentStep(res.nextStep);
    },
    [currentStep, editingReviewSection, isFirstTimeUser, returnToReview, userPreferences],
  );

  const applyAdvance = useCallback(() => {
    advanceFrom(form);
  }, [advanceFrom, form]);

  /** One completed answer moves on. Back restores it and does not advance again. */
  const chooseSingle = useCallback(
    (patch: Partial<SymptomFormData>) => {
      advanceFrom({ ...form, ...patch });
    },
    [advanceFrom, form],
  );

  const rememberText = (patch: Partial<SymptomFormData>) => {
    const next = { ...formRef.current, ...patch };
    formRef.current = next;
    setForm(next);
  };

  // Blur can fire before Back's press, and again when the field unmounts. Wait so Back can cancel.
  const answerPlace = placeRef.current;
  const finishText = () => {
    if (advancingRef.current || leavingRef.current) return;
    if (textTimer.current) clearTimeout(textTimer.current);
    textTimer.current = setTimeout(() => {
      textTimer.current = null;
      if (advancingRef.current || leavingRef.current) return;
      if (placeRef.current !== answerPlace) return;
      advanceFrom(formRef.current);
    }, 100);
  };

  const queueNumber = (patch: Partial<SymptomFormData>) => {
    const next = { ...formRef.current, ...patch };
    formRef.current = next;
    setForm(next);
    if (numberTimer.current) clearTimeout(numberTimer.current);
    numberTimer.current = setTimeout(() => {
      numberTimer.current = null;
      if (advancingRef.current || leavingRef.current) return;
      if (placeRef.current !== answerPlace) return;
      advanceFrom(next);
    }, 700);
  };

  const startWizard = () => {
    setHistory([{ step: 0, form: cloneForm(form) }]);
    setCurrentStep(1);
  };

  const submit = async () => {
    const hasMealData =
      form.breakfast.some((i) => i.food.trim()) ||
      form.lunch.some((i) => i.food.trim()) ||
      form.dinner.some((i) => i.food.trim()) ||
      form.breakfast_skipped ||
      form.lunch_skipped ||
      form.dinner_skipped;
    if (!form.notes.trim() && !hasMealData) {
      showFlareAlert("Please add notes or meal information");
      return;
    }
    if (!form.isOngoing && !form.symptomEndDate) {
      showFlareAlert("Please specify when symptoms ended");
      return;
    }
    setSubmitting(true);
    try {
      if (editId) {
        await updateSymptomLog(user.id, editId, form, isFirstTimeUser);
      } else {
        const payload = buildSymptomInsertPayload(user.id, form, isFirstTimeUser);
        const { error } = await supabase.from(TABLES.LOG_SYMPTOMS).insert([payload as any]);
        if (error) throw error;
        if (isFirstTimeUser) {
          await upsertUserPreferencesMobile(user.id, {
            isSmoker: Boolean(form.smoker),
            isDrinker: Boolean(form.alcohol),
            normalBathroomFrequency: form.normal_bathroom_frequency,
          });
        }
      }
      await clearSymptomWizardStorage(user.id);
      invalidateDashboardSnapshot(user.id);
      if (editId) {
        navigation.goBack();
        showFlareAlert("Saved");
      } else {
        navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: "Today" }] }));
        showFlareAlert("Saved", SAVED_TRACK_HISTORY_MESSAGE);
      }
    } catch (e: any) {
      showFlareAlert(e?.message || "Could not save");
    } finally {
      setSubmitting(false);
    }
  };

  const setRating = (name: "severity" | "stress_level", value: number) => {
    chooseSingle({ [name]: String(value) });
  };

  const mealLabel = (meal: "breakfast" | "lunch" | "dinner") => {
    if (!form.symptomStartDate) return `What did you have for ${meal}?`;
    if (isSymptomDayToday) return `What did you have for ${meal} today?`;
    return `What did you have for ${meal} on ${symptomDayLabel}?`;
  };

  const removeMealRow = (meal: "breakfast" | "lunch" | "dinner", index: number) => {
    setForm((p) => {
      const list = p[meal];
      if (index < 0 || index >= list.length) return p;
      if (list.length <= 1) {
        return { ...p, [meal]: [{ food: "", quantity: "", kind: "food" }] };
      }
      return { ...p, [meal]: list.filter((_, j) => j !== index) };
    });
  };

  const renderMeal = (meal: "breakfast" | "lunch" | "dinner", skipKey: "breakfast_skipped" | "lunch_skipped" | "dinner_skipped") => {
    const list = form[meal];
    const entries = list.map((item, index) => ({ item, index }));
    const foodEntries = entries.filter(({ item }) => !isDrinkRow(item));
    const drinkEntries = entries.filter(({ item }) => isDrinkRow(item));
    const patchRow = (index: number, patch: Partial<MealRow>) => {
      setForm((p) => ({
        ...p,
        [meal]: p[meal].map((row, j) => (j === index ? { ...row, ...patch } : row)),
      }));
    };

    return (
      <View style={styles.stepContent}>
        <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{mealLabel(meal)}</Text>
        
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const newValue = !form[skipKey];
            setForm((p) => ({
              ...p,
              [skipKey]: newValue,
              [meal]: newValue ? [{ food: "", quantity: "", kind: "food" }] : p[meal],
            }));
          }}
          style={[
            styles.skipToggle,
            {
              backgroundColor: form[skipKey] ? c.primary : c.inputBg,
            },
          ]}
        >
          <View style={[styles.skipToggleIcon, { backgroundColor: form[skipKey] ? c.white : c.inputBorder }]}>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.check} size={20} color={form[skipKey] ? c.primary : c.textSecondary} />
          </View>
          <View style={styles.skipToggleText}>
            <Text style={[styles.skipToggleLabel, { color: form[skipKey] ? c.onCta : c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              I didn't eat or drink anything
            </Text>
            <Text style={[styles.skipToggleSublabel, { color: form[skipKey] ? c.onCta : c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              Skip {meal} for today
            </Text>
          </View>
        </Pressable>

        {!form[skipKey] ? (
          <>
            <SectionLabel>FOOD</SectionLabel>
            <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
              {foodEntries.length === 0 ? (
                <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>No food added yet</Text>
              ) : (
                foodEntries.map(({ item, index }, originalIndex) => {
                  const portion = splitFoodPortion(item.quantity);
                  return (
                    <View key={index}>
                      {originalIndex > 0 ? <Brown_separator /> : null}
                    <View style={styles.mealFoodRow}>
                      <View style={styles.mealRowContent}>
                        <View style={styles.mealRowTop}>
                          <FlareTextInput
                            value={item.food}
                            onChangeText={(t) => patchRow(index, { food: t, kind: "food" })}
                            placeholder="Food name"
                            style={styles.mealNameInput}
                          />
                          <FlareTextInput
                            value={portion.amount}
                            onChangeText={(t) => patchRow(index, { quantity: joinFoodPortion(t, portion.size), kind: "food" })}
                            placeholder="Qty"
                            keyboardType="number-pad"
                            maxLength={2}
                            style={styles.mealAmountInputSmall}
                          />
                        </View>
                        <View style={styles.portionChips}>
                          <OptionChip
                            label="Small"
                            selected={portion.size === "Small"}
                            onPress={() => patchRow(index, { quantity: joinFoodPortion(portion.amount, "Small"), kind: "food" })}
                          />
                          <OptionChip
                            label="Medium"
                            selected={portion.size === "Medium"}
                            onPress={() => patchRow(index, { quantity: joinFoodPortion(portion.amount, "Medium"), kind: "food" })}
                          />
                          <OptionChip
                            label="Large"
                            selected={portion.size === "Large"}
                            onPress={() => patchRow(index, { quantity: joinFoodPortion(portion.amount, "Large"), kind: "food" })}
                          />
                        </View>
                      </View>
                      {list.length > 1 ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Remove meal item"
                          hitSlop={10}
                          onPress={() => removeMealRow(meal, index)}
                        >
                          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={20} color={c.textMuted} />
                        </Pressable>
                      ) : null}
                    </View>
                    </View>
                  );
                })
              )}
            </Card>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setForm((p) => ({
                  ...p,
                  [meal]: [...p[meal], { food: "", quantity: "", kind: "food" }],
                }));
              }}
              style={[styles.addFoodButton, { borderColor: c.inputBorder }]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.add} size={16} color={c.primary} />
              <Text style={[styles.addFoodText, { color: c.link, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Add food</Text>
            </Pressable>

            <SectionLabel>DRINKS</SectionLabel>
            <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
              {drinkEntries.length === 0 ? (
                <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>No drinks added yet</Text>
              ) : (
                drinkEntries.map(({ item, index }, originalIndex) => {
                  const portion = splitDrinkPortion(item.quantity);
                  return (
                    <View key={index}>
                      {originalIndex > 0 ? <Brown_separator /> : null}
                    <View style={styles.mealFoodRow}>
                      <View style={styles.mealRowContent}>
                        <View style={styles.mealRowTop}>
                          <FlareTextInput
                            value={item.food}
                            onChangeText={(t) => patchRow(index, { food: t, kind: "drink" })}
                            placeholder="Drink name"
                            style={styles.mealNameInput}
                          />
                          <FlareTextInput
                            value={portion.amount}
                            onChangeText={(t) => patchRow(index, { quantity: joinDrinkPortion(t, portion.size), kind: "drink" })}
                            placeholder="Qty"
                            keyboardType="number-pad"
                            style={styles.mealAmountInputSmall}
                          />
                        </View>
                        <View style={styles.portionChips}>
                          <OptionChip
                            label="Small"
                            selected={portion.size === "Small"}
                            onPress={() => patchRow(index, { quantity: joinDrinkPortion(portion.amount, "Small"), kind: "drink" })}
                          />
                          <OptionChip
                            label="Medium"
                            selected={portion.size === "Medium"}
                            onPress={() => patchRow(index, { quantity: joinDrinkPortion(portion.amount, "Medium"), kind: "drink" })}
                          />
                          <OptionChip
                            label="Large"
                            selected={portion.size === "Large"}
                            onPress={() => patchRow(index, { quantity: joinDrinkPortion(portion.amount, "Large"), kind: "drink" })}
                          />
                        </View>
                      </View>
                      {list.length > 1 ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Remove meal item"
                          hitSlop={10}
                          onPress={() => removeMealRow(meal, index)}
                        >
                          <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.delete} size={20} color={c.textMuted} />
                        </Pressable>
                      ) : null}
                    </View>
                    </View>
                  );
                })
              )}
            </Card>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setForm((p) => ({
                  ...p,
                  [meal]: [...p[meal], { food: "", quantity: "", kind: "drink" }],
                }));
              }}
              style={[styles.addFoodButton, { borderColor: c.inputBorder }]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.add} size={16} color={c.primary} />
              <Text style={[styles.addFoodText, { color: c.link, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Add drink</Text>
            </Pressable>
          </>
        ) : null}

        {fieldErrors[meal] ? <Text style={errTextStyle}>{fieldErrors[meal]}</Text> : null}
      </View>
    );
  };

  if (loadingPrefs || loadingEdit) {
    return (
      <View style={[styles.centered, { backgroundColor: c.screen }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.screen, { backgroundColor: c.screen }]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scrollContent,
          currentStep === 0 && styles.scrollContentLanding,
          currentStep === SYMPTOM_REVIEW_STEP && styles.scrollContentReview,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {currentStep > 0 && currentStep !== SYMPTOM_REVIEW_STEP && phase.sectionTotal > 0 ? (
          <View style={styles.progressWrap}>
            <Text style={[styles.progressLabel, { color: c.textMuted, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              {phase.currentPhaseLabel} • {phase.sectionStep}/{phase.sectionTotal}
            </Text>
            <WizardProgressBar current={phase.sectionStep} total={phase.sectionTotal} />
          </View>
        ) : null}

        {currentStep === 0 ? (
          <View style={styles.landing}>
            <Card style={styles.landingCard}>
              <View style={styles.landingIconWrap}>
                <FlareLucideIcon icon={FLARE_FEATURE_LUCIDE.symptoms} size={48} color={c.primary} />
              </View>
              <Text style={[styles.landingTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>Log Your Symptoms</Text>
              <Text style={[styles.landingDesc, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                Track when symptoms occur, severity, lifestyle factors and meals to help identify patterns.
              </Text>
              <PrimaryButton title="Start now" onPress={startWizard} roomy labelFontFamily={TYPOGRAPHY.fontFamily.buttonBold} />
            </Card>
          </View>
        ) : null}

        {/* Step 1: When did symptoms begin */}
        {currentStep === 1 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>When did your symptoms begin?</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setPicker("start")}
              style={[styles.datePicker, { backgroundColor: c.inputBg, borderColor: c.inputBorder }]}
            >
              <Text style={[styles.dateText, { color: form.symptomStartDate ? c.text : c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {form.symptomStartDate ? formatUkDate(form.symptomStartDate) : "Select date"}
              </Text>
            </Pressable>
            {fieldErrors.symptomStartDate ? <Text style={errTextStyle}>{fieldErrors.symptomStartDate}</Text> : null}
            {dateErrors.day ? <Text style={errTextStyle}>{dateErrors.day}</Text> : null}
          </View>
        ) : null}

        {/* Step 2: Ongoing? */}
        {currentStep === 2 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Are symptoms still ongoing?</Text>
            <View style={styles.optionChipRow}>
              <OptionChip label="Yes" selected={form.isOngoing === true} onPress={() => chooseSingle({ isOngoing: true })} />
              <OptionChip label="No" selected={form.isOngoing === false} onPress={() => chooseSingle({ isOngoing: false })} />
            </View>
            {fieldErrors.isOngoing ? <Text style={errTextStyle}>{fieldErrors.isOngoing}</Text> : null}
          </View>
        ) : null}

        {/* Step 3: When did symptoms end */}
        {currentStep === 3 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>When did symptoms end?</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setPicker("end")}
              style={[styles.datePicker, { backgroundColor: c.inputBg, borderColor: c.inputBorder }]}
            >
              <Text style={[styles.dateText, { color: form.symptomEndDate ? c.text : c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {form.symptomEndDate ? formatUkDate(form.symptomEndDate) : "Select date"}
              </Text>
            </Pressable>
            {fieldErrors.symptomEndDate ? <Text style={errTextStyle}>{fieldErrors.symptomEndDate}</Text> : null}
            {dateErrors.endDay ? <Text style={errTextStyle}>{dateErrors.endDay}</Text> : null}
          </View>
        ) : null}

        {/* Step 4: Severity */}
        {currentStep === 4 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              How severe {form.isOngoing ? "are" : "were"} your symptoms?
            </Text>
            <View style={styles.optionChipGrid}>
              {SEVERITY_WORD_OPTIONS.map((opt) => (
                <OptionChip
                  key={opt.value}
                  label={opt.label}
                  selected={form.severity === String(opt.value)}
                  onPress={() => setRating("severity", opt.value)}
                />
              ))}
            </View>
            {fieldErrors.severity ? <Text style={errTextStyle}>{fieldErrors.severity}</Text> : null}
          </View>
        ) : null}

        {/* Step 5: Stress */}
        {currentStep === 5 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              How stressed {form.isOngoing ? "are" : "were"} you feeling?
            </Text>
            <View style={styles.optionChipGrid}>
              {STRESS_WORD_OPTIONS.map((opt) => (
                <OptionChip
                  key={opt.value}
                  label={opt.label}
                  selected={form.stress_level === String(opt.value)}
                  onPress={() => setRating("stress_level", opt.value)}
                />
              ))}
            </View>
            {fieldErrors.stress_level ? <Text style={errTextStyle}>{fieldErrors.stress_level}</Text> : null}
          </View>
        ) : null}

        {/* Step 6: Bathroom frequency */}
        {currentStep === 6 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              How many times a day do you usually empty your bowels?
            </Text>
            <View style={styles.stepperWrap}>
              <NumberStepper
                value={Number.parseInt(form.normal_bathroom_frequency || "0", 10)}
                onChange={(v) => queueNumber({ normal_bathroom_frequency: String(v) })}
                min={0}
                max={99}
              />
            </View>
            {fieldErrors.normal_bathroom_frequency ? <Text style={errTextStyle}>{fieldErrors.normal_bathroom_frequency}</Text> : null}
          </View>
        ) : null}

        {/* Step 7: Bathroom frequency changed? */}
        {currentStep === 7 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              {form.isOngoing ? "Have you noticed" : "Did you notice"} a change in bathroom frequency?
            </Text>
            <View style={styles.optionChipRow}>
              <OptionChip
                label="Yes"
                selected={form.bathroom_frequency_changed === "yes"}
                onPress={() => chooseSingle({ bathroom_frequency_changed: "yes" })}
              />
              <OptionChip
                label="No"
                selected={form.bathroom_frequency_changed === "no"}
                onPress={() => chooseSingle({ bathroom_frequency_changed: "no" })}
              />
            </View>
            {fieldErrors.bathroom_frequency_changed ? <Text style={errTextStyle}>{fieldErrors.bathroom_frequency_changed}</Text> : null}
          </View>
        ) : null}

        {/* Step 8: Describe bathroom change */}
        {currentStep === 8 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Describe your change</Text>
            <FlareTextInput
              value={form.bathroom_frequency_change_details}
              onChangeText={(t) => rememberText({ bathroom_frequency_change_details: t })}
              onBlur={finishText}
              blurOnSubmit
              returnKeyType="done"
              placeholder="e.g. more often, blood, or loose stools"
              multiline
              numberOfLines={3}
            />
            {fieldErrors.bathroom_frequency_change_details ? <Text style={errTextStyle}>{fieldErrors.bathroom_frequency_change_details}</Text> : null}
          </View>
        ) : null}

        {/* Step 9: Do you smoke? (first-time only) */}
        {currentStep === 9 && isFirstTimeUser ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Do you smoke?</Text>
            <View style={styles.optionChipRow}>
              <OptionChip label="Yes" selected={form.smoker === true} onPress={() => chooseSingle({ smoker: true })} />
              <OptionChip label="No" selected={form.smoker === false} onPress={() => chooseSingle({ smoker: false })} />
            </View>
            {fieldErrors.smoker ? <Text style={errTextStyle}>{fieldErrors.smoker}</Text> : null}
          </View>
        ) : null}

        {/* Step 10: Smoking habits / day question / day amount (multi-phase) */}
        {currentStep === 10 && smokingStep10Phase === "details" ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Describe your smoking habits</Text>
            <FlareTextInput
              value={form.smoking_habits}
              onChangeText={(t) => rememberText({ smoking_habits: t })}
              onBlur={finishText}
              blurOnSubmit
              returnKeyType="done"
              placeholder="e.g. 1 pack of cigarettes per day"
              multiline
              numberOfLines={3}
            />
            {fieldErrors.smoking_habits ? <Text style={errTextStyle}>{fieldErrors.smoking_habits}</Text> : null}
          </View>
        ) : null}

        {currentStep === 10 && smokingStep10Phase === "dayYesNo" ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              Did you smoke {isSymptomDayToday ? "today" : `on ${symptomDayLabel}`}?
            </Text>
            <View style={styles.optionChipRow}>
              <OptionChip
                label="Yes"
                selected={form.smoked_on_symptom_day === true}
                onPress={() => chooseSingle({ smoked_on_symptom_day: true })}
              />
              <OptionChip
                label="No"
                selected={form.smoked_on_symptom_day === false}
                onPress={() => chooseSingle({ smoked_on_symptom_day: false })}
              />
            </View>
            {fieldErrors.smoked_on_symptom_day ? <Text style={errTextStyle}>{fieldErrors.smoked_on_symptom_day}</Text> : null}
          </View>
        ) : null}

        {currentStep === 10 && smokingStep10Phase === "dayAmount" ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>How much did you smoke?</Text>
            <FlareTextInput
              value={form.smoked_amount_on_symptom_day}
              onChangeText={(t) => rememberText({ smoked_amount_on_symptom_day: t })}
              onBlur={finishText}
              blurOnSubmit
              returnKeyType="done"
              placeholder={isFirstTimeUser ? "e.g. 3 cigarettes or 1 cigar" : "e.g. 5 cigarettes or 1 cigar"}
              multiline
              numberOfLines={2}
            />
            {fieldErrors.smoked_amount_on_symptom_day ? <Text style={errTextStyle}>{fieldErrors.smoked_amount_on_symptom_day}</Text> : null}
          </View>
        ) : null}

        {/* Step 11: Do you drink alcohol? (first-time only) */}
        {currentStep === 11 && isFirstTimeUser ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Do you drink alcohol?</Text>
            <View style={styles.optionChipRow}>
              <OptionChip label="Yes" selected={form.alcohol === true} onPress={() => chooseSingle({ alcohol: true })} />
              <OptionChip label="No" selected={form.alcohol === false} onPress={() => chooseSingle({ alcohol: false })} />
            </View>
            {fieldErrors.alcohol ? <Text style={errTextStyle}>{fieldErrors.alcohol}</Text> : null}
          </View>
        ) : null}

        {/* Step 12: Alcohol baseline / day question / day amount (multi-phase) */}
        {currentStep === 12 && alcoholStep12Phase === "baseline" ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              On average, how many units per week?
            </Text>
            <View style={styles.stepperWrap}>
              <NumberStepper
                value={Number.parseInt(form.average_alcohol_units_pw || "0", 10)}
                onChange={(v) => queueNumber({ average_alcohol_units_pw: String(v) })}
                min={0}
                max={30}
              />
            </View>
            {fieldErrors.average_alcohol_units_pw ? <Text style={errTextStyle}>{fieldErrors.average_alcohol_units_pw}</Text> : null}
          </View>
        ) : null}

        {currentStep === 12 && alcoholStep12Phase === "dayYesNo" ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
              Did you drink {isSymptomDayToday ? "today" : `on ${symptomDayLabel}`}?
            </Text>
            <View style={styles.optionChipRow}>
              <OptionChip
                label="Yes"
                selected={form.drank_on_symptom_day === true}
                onPress={() => chooseSingle({ drank_on_symptom_day: true })}
              />
              <OptionChip
                label="No"
                selected={form.drank_on_symptom_day === false}
                onPress={() => chooseSingle({ drank_on_symptom_day: false })}
              />
            </View>
            {fieldErrors.drank_on_symptom_day ? <Text style={errTextStyle}>{fieldErrors.drank_on_symptom_day}</Text> : null}
          </View>
        ) : null}

        {currentStep === 12 && alcoholStep12Phase === "dayAmount" ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>How many units?</Text>
            <View style={styles.stepperWrap}>
              <NumberStepper
                value={Number.parseInt(form.alcohol_units_on_symptom_day || "0", 10)}
                onChange={(v) => queueNumber({ alcohol_units_on_symptom_day: String(v) })}
                min={0}
                max={30}
              />
            </View>
            {fieldErrors.alcohol_units_on_symptom_day ? <Text style={errTextStyle}>{fieldErrors.alcohol_units_on_symptom_day}</Text> : null}
          </View>
        ) : null}

        {/* Steps 13-15: Meals */}
        {currentStep === 13 ? renderMeal("breakfast", "breakfast_skipped") : null}
        {currentStep === 14 ? renderMeal("lunch", "lunch_skipped") : null}
        {currentStep === 15 ? renderMeal("dinner", "dinner_skipped") : null}

        {/* Step 16: Notes */}
        {currentStep === 16 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>Additional notes</Text>
            <FlareTextInput
              value={form.notes}
              onChangeText={(t) => rememberText({ notes: t })}
              onBlur={finishText}
              blurOnSubmit
              returnKeyType="done"
              placeholder="Any other information you'd like to record"
              multiline
              numberOfLines={4}
            />
            {fieldErrors.notes ? <Text style={errTextStyle}>{fieldErrors.notes}</Text> : null}
          </View>
        ) : null}

        {/* Step 17: Review */}
        {currentStep === SYMPTOM_REVIEW_STEP ? (
          <View style={styles.reviewContent}>
            <Text style={[styles.reviewPageTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>Review your log</Text>
            <Text style={[styles.reviewPageSubtitle, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              Take a moment to review your entries and make any changes before saving.
            </Text>

            <View style={styles.reviewSections}>
            <Card noPadding style={styles.reviewOneCard}>
              <ReviewIconSection title={SYMPTOM_WIZARD_SECTION_LABELS.duration} fields={reviewDurationFields} onEdit={() => openReviewEdit("duration")} first />
              <ReviewIconSection title={SYMPTOM_WIZARD_SECTION_LABELS.severity} fields={reviewSeverityFields} onEdit={() => openReviewEdit("severity")} />
              <ReviewIconSection title={SYMPTOM_WIZARD_SECTION_LABELS.bathroom} fields={reviewBathroomFields} onEdit={() => openReviewEdit("bathroom")} />
              {showLifestyleReview && reviewLifestyleFields.length > 0 ? (
                <ReviewIconSection
                  title={SYMPTOM_WIZARD_SECTION_LABELS.lifestyle}
                  fields={reviewLifestyleFields}
                  onEdit={() => openReviewEdit("lifestyle")}
                  connectorIcons={["Smoker", "Alcohol"]}
                />
              ) : null}
              {mealReviewEntries.length > 0 ? (
                <ReviewIconSection
                  title={SYMPTOM_WIZARD_SECTION_LABELS.meals}
                  onEdit={() => openReviewEdit("meals")}
                  connector
                  fields={mealReviewEntries.map((entry) => ({
                    label: entry.label,
                    value: entry.skipped
                      ? "Skipped"
                      : (entry.items ?? []).map((item) => `${item.food}${item.quantity ? ` (${item.quantity})` : ""}`).join(", "),
                  }))}
                />
              ) : null}
              {form.notes.trim() ? (
                <ReviewIconSection
                  title={SYMPTOM_WIZARD_SECTION_LABELS.notes}
                  onEdit={() => openReviewEdit("notes")}
                  fields={[{ label: "", value: `\u201C${form.notes.trim()}\u201D` }]}
                />
              ) : null}
            </Card>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {currentStep > 0 && currentStep !== SYMPTOM_REVIEW_STEP ? (
        <>
        <Brown_separator />
        <View style={[styles.footer, { backgroundColor: c.screen }]}>
          <SecondaryButton title="Back" onPress={goBackInternal} />
          {currentStep >= 13 && currentStep <= 16 ? <PrimaryButton title="Next" onPress={applyAdvance} /> : null}
        </View>
        </>
      ) : null}

      {currentStep === SYMPTOM_REVIEW_STEP && !editingReviewSection ? (
        <>
        <Brown_separator />
        <View style={[styles.fixedFooter, { backgroundColor: c.screen }]}>
          <PrimaryButton
            title={submitting ? "Saving..." : "Save log"}
            onPress={submit}
            disabled={submitting}
            labelFontFamily={TYPOGRAPHY.fontFamily.buttonBold}
          />
        </View>
        </>
      ) : null}

      {picker && (
        <DateTimePicker
          value={picker === "start" && form.symptomStartDate ? parseYmd(form.symptomStartDate) : picker === "end" && form.symptomEndDate ? parseYmd(form.symptomEndDate) : new Date()}
          mode="date"
          display="spinner"
          textColor={c.text}
          themeVariant={c.isDark ? "dark" : "light"}
          minimumDate={picker === "end" && form.symptomStartDate ? parseYmd(form.symptomStartDate) : undefined}
          maximumDate={new Date()}
          onChange={(event, d) => {
            const commit = (date: Date) => {
              chooseSingle(picker === "start" ? { symptomStartDate: toYmd(date) } : { symptomEndDate: toYmd(date) });
            };
            if (Platform.OS === "android") {
              setPicker(null);
              if (isAndroidDatePickerDismissed(event)) return;
              if (event.type === "set" && d) commit(d);
              return;
            }
            setPicker(null);
            if (d) commit(d);
          }}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg * 2,
  },
  scrollContentLanding: {
    paddingTop: 0,
    paddingBottom: SPACING.xl,
  },
  scrollContentReview: {
    paddingTop: 0,
    paddingBottom: 0,
  },
  progressWrap: {
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  progressLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  landing: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: SPACING.xl * 2,
  },
  landingCard: {
    alignItems: "center",
    gap: SPACING.lg,
    padding: SPACING.lg * 2,
  },
  landingIconWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  landingTitle: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    textAlign: "center",
  },
  landingDesc: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
    lineHeight: 22,
  },
  stepContent: {
    gap: SPACING.lg,
  },
  stepTitle: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
    lineHeight: 24,
  },
  optionChipRow: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  optionChipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.md,
  },
  stepperWrap: {
    alignItems: "flex-start",
  },
  datePicker: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.card,
    borderRadius: RADIUS.button,
    borderWidth: 1.5,
  },
  dateText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  skipToggle: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    gap: SPACING.md,
  },
  skipToggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  skipToggleText: {
    flex: 1,
    gap: SPACING.xxs,
  },
  skipToggleLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  skipToggleSublabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  portionChips: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  mealFoodRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  mealFoodRowLeft: {
    flex: 1,
    gap: SPACING.xs,
  },
  mealRowContent: {
    flex: 1,
    gap: SPACING.md,
  },
  mealRowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  mealNameInput: {
    flex: 1,
  },
  mealFoodName: {
    fontSize: TYPOGRAPHY.fontSize.md,
    flex: 1,
  },
  mealFoodHint: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  mealAmountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  mealAmountInput: {
    flex: 1,
  },
  mealAmountInputSmall: {
    minWidth: 80,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    paddingVertical: SPACING.md,
    textAlign: "center",
  },
  addFoodButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.button,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignSelf: "flex-start",
  },
  addFoodText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  reviewContent: {
    gap: 0,
  },
  reviewPageTitle: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    lineHeight: 28,
    marginTop: 0,
    marginBottom: SPACING.xs,
    includeFontPadding: false,
  },
  reviewPageSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  reviewSections: {
    marginTop: SPACING.md + 3,
  },
  reviewOneCard: {
    paddingTop: REVIEW_LOG_CARD.padTop,
    paddingBottom: REVIEW_LOG_CARD.padBottom,
    marginBottom: 0,
  },
  reviewSectionFollow: {
    marginTop: REVIEW_LOG_CARD.sectionGap,
  },
  reviewSectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: REVIEW_LOG_CARD.padH,
    marginBottom: REVIEW_LOG_CARD.headingToIcon,
  },
  reviewPencil: {
    alignItems: "center",
    justifyContent: "center",
  },
  reviewIconRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: REVIEW_LOG_CARD.iconToText,
    paddingHorizontal: REVIEW_LOG_CARD.padH,
  },
  reviewIconRowFollow: {
    marginTop: REVIEW_LOG_CARD.iconGap,
  },
  reviewIconDisc: {
    width: TRACK_TILES.disc,
    minWidth: TRACK_TILES.disc,
    height: TRACK_TILES.disc,
    flexShrink: 0,
    borderRadius: TRACK_TILES.disc / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewIconSlot: {
    width: TRACK_TILES.disc,
    minWidth: TRACK_TILES.disc,
    flexShrink: 0,
  },
  reviewConnectorGroup: {
    position: "relative",
  },
  reviewConnector: {
    position: "absolute",
    left: REVIEW_LOG_CARD.padH + TRACK_TILES.disc / 2 - SPACING.xxs / 2,
    top: TRACK_TILES.disc + REVIEW_GROUP_LINE_BELOW_ICON,
    bottom: 0,
    width: SPACING.xxs,
    borderRadius: SPACING.xxs / 2,
    zIndex: 0,
  },
  reviewIconText: {
    flex: 1,
    gap: REVIEW_LOG_CARD.labelToValue,
  },
  reviewIconLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
  reviewIconValue: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
    lineHeight: 21,
  },
  reviewHero: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  heroLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.82)",
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.fontSize.stat,
    lineHeight: 26,
    color: "#ffffff",
  },
  heroDuration: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    lineHeight: 18,
    color: "rgba(255,255,255,0.9)",
    marginTop: SPACING.xxs,
  },
  heroChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  heroChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.button,
  },
  heroChipText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  reviewInCardLabel: {
    marginTop: 0,
    marginBottom: 0,
    marginHorizontal: 0,
    letterSpacing: 0.8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: SPACING.md,
    paddingHorizontal: SPACING.screen,
    paddingVertical: SPACING.lg,
  },
  fixedFooter: {
    paddingHorizontal: SPACING.screen,
    paddingVertical: SPACING.lg,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.screen,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    gap: SPACING.lg,
  },
  modalTitle: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
  },
  modalButtons: {
    flexDirection: "row",
    gap: SPACING.md,
  },
});
