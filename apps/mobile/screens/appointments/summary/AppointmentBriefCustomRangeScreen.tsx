import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../../components/FlareButton";
import { flareFieldErrorStyle } from "../../../components/FlareInput";
import { formFieldStyle, formSheetStyles, SheetFieldLabel } from "../../../components/FormSheet";
import { AppointmentBriefScrollScreen } from "../../../components/AppointmentBriefScrollScreen";
import { formatUkDate } from "../../../lib/formatUkDate";
import { resolveBriefPeriod } from "../../../lib/appointmentBriefShared";
import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../../../lib/flareLucideIcons";
import { FLARE_FONT_SIZE } from "../../../lib/layoutConstants";
import { SPACING, TYPOGRAPHY } from "../../../designTokens";
import { useFlareColors } from "../../../theme";

type SessionUser = { id: string };

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isAndroidPickerDismissed(event: { type?: string }): boolean {
  return Platform.OS === "android" && event.type === "dismissed";
}

export function AppointmentBriefCustomRangeScreen({ user: _user }: { user: SessionUser }) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [startPickerOpen, setStartPickerOpen] = useState(false);
  const [endPickerOpen, setEndPickerOpen] = useState(false);
  const [pickerDraft, setPickerDraft] = useState<Date | null>(null);
  const [rangeError, setRangeError] = useState("");

  const handleContinue = () => {
    const period = resolveBriefPeriod("custom", 4, customStartDate, customEndDate);
    if (!period) {
      setRangeError("Choose a start and end date.");
      return;
    }
    if (period.error) {
      setRangeError(period.error);
      return;
    }
    setRangeError("");
    navigation.navigate("AppointmentBriefResult", {
      mode: "custom",
      startYmd: toYmd(customStartDate!),
      endYmd: toYmd(customEndDate!),
    });
  };

  const handleDatePickerChange = (which: "start" | "end", event: { type?: string }, d?: Date) => {
    if (Platform.OS === "android") {
      if (which === "start") setStartPickerOpen(false);
      else setEndPickerOpen(false);
      setPickerDraft(null);
      if (isAndroidPickerDismissed(event)) return;
      if (event.type === "set" && d) {
        if (which === "start") setCustomStartDate(d);
        else setCustomEndDate(d);
      }
      return;
    }
    if (which === "start") setStartPickerOpen(false);
    else setEndPickerOpen(false);
    setPickerDraft(null);
    if (event.type === "dismissed") return;
    if (d) {
      if (which === "start") setCustomStartDate(d);
      else setCustomEndDate(d);
    }
  };

  const fieldStyle = formFieldStyle(c);

  return (
    <>
      <AppointmentBriefScrollScreen>
        <View style={formSheetStyles.whenRow}>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>Start date</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start date"
              onPress={() => {
                setPickerDraft(customStartDate ?? new Date());
                setStartPickerOpen(true);
              }}
              style={[formSheetStyles.whenPill, fieldStyle]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.calendar} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
              <Text style={[formSheetStyles.whenPillText, { color: customStartDate ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {customStartDate ? formatUkDate(customStartDate) : "Select date"}
              </Text>
            </Pressable>
          </View>
          <View style={formSheetStyles.whenCol}>
            <SheetFieldLabel>End date</SheetFieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="End date"
              onPress={() => {
                setPickerDraft(customEndDate ?? new Date());
                setEndPickerOpen(true);
              }}
              style={[formSheetStyles.whenPill, fieldStyle]}
            >
              <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.calendar} size={FLARE_FONT_SIZE.sectionTitle} color={c.primary} />
              <Text style={[formSheetStyles.whenPillText, { color: customEndDate ? c.text : c.sheetPlaceholder, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                {customEndDate ? formatUkDate(customEndDate) : "Select date"}
              </Text>
            </Pressable>
          </View>
        </View>
        {rangeError ? (
          <View style={styles.errorWrap}>
            <Text style={errTextStyle}>{rangeError}</Text>
          </View>
        ) : null}
        <View style={styles.buttonWrap}>
          <PrimaryButton title="Generate summary" onPress={handleContinue} />
        </View>
      </AppointmentBriefScrollScreen>

      {startPickerOpen && pickerDraft ? (
        <DateTimePicker
          value={pickerDraft}
          mode="date"
          display="default"
          maximumDate={customEndDate ?? new Date()}
          onChange={(e, d) => handleDatePickerChange("start", e, d)}
        />
      ) : null}
      {endPickerOpen && pickerDraft ? (
        <DateTimePicker
          value={pickerDraft}
          mode="date"
          display="default"
          minimumDate={customStartDate ?? undefined}
          maximumDate={new Date()}
          onChange={(e, d) => handleDatePickerChange("end", e, d)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  errorWrap: {
    marginTop: SPACING.md,
  },
  buttonWrap: {
    marginTop: SPACING.card,
  },
});
