import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../../../components/FlareAlertHost";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "../../../components/FormSheet";
import { flareFieldErrorStyle, FlareTextInput } from "../../../components/FlareInput";
import { formatUkDate } from "../../../lib/formatUkDate";
import { TYPOGRAPHY } from "../../../designTokens";
import type { AppointmentBriefData } from "../../../lib/appointmentBriefShared";
import { useFlareColors } from "../../../theme";

export function AppointmentBriefEmailSheet({
  visible,
  brief,
  briefText,
  onClose,
}: {
  visible: boolean;
  brief: AppointmentBriefData | null;
  briefText: string;
  onClose: () => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [consultantEmail, setConsultantEmail] = useState("");
  const [consultantName, setConsultantName] = useState("");
  const [emailNote, setEmailNote] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  const handleClose = () => {
    if (sendingEmail) return;
    onClose();
  };

  const handleSend = async () => {
    if (!brief || !briefText) return;
    const email = consultantEmail.trim();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    const base = process.env.EXPO_PUBLIC_WEB_API_BASE_URL?.replace(/\/$/, "");
    if (!base) {
      showFlareAlert("Missing API base URL", "Set EXPO_PUBLIC_WEB_API_BASE_URL");
      return;
    }

    setSendingEmail(true);
    setEmailError("");
    try {
      const response = await fetch(`${base}/api/send-appointment-brief-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultantEmail: email,
          consultantName: consultantName.trim() || null,
          note: emailNote.trim() || null,
          period: brief.period,
          briefText,
          summary: {
            symptoms: brief.symptoms,
            bowel: brief.bowel,
            weight: brief.weight,
            medications: brief.medications,
            nextAppointment: brief.nextAppointment,
            talkingPoints: brief.talkingPoints,
          },
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error((data as { error?: string })?.error || "Failed to send email. Please try again.");
      }
      setConsultantEmail("");
      setConsultantName("");
      setEmailNote("");
      onClose();
      showFlareAlert("Summary sent", "Your appointment summary was emailed successfully.");
    } catch (err: unknown) {
      setEmailError(err instanceof Error ? err.message : "Failed to send email. Please try again.");
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <FormSheet
      visible={visible}
      title="Email summary"
      saveLabel="Send summary"
      busyLabel="Sending…"
      saving={sendingEmail}
      onClose={handleClose}
      onSave={() => void handleSend()}
    >
      <View>
        <SheetFieldLabel>Clinician email *</SheetFieldLabel>
        <FlareTextInput
          value={consultantEmail}
          onChangeText={setConsultantEmail}
          placeholder="email@example.com"
          placeholderTextColor={c.sheetPlaceholder}
          autoCapitalize="none"
          keyboardType="email-address"
          style={fieldStyle}
        />
      </View>
      <View>
        <SheetFieldLabel>Clinician name</SheetFieldLabel>
        <FlareTextInput
          value={consultantName}
          onChangeText={setConsultantName}
          placeholder="Dr Smith"
          placeholderTextColor={c.sheetPlaceholder}
          style={fieldStyle}
        />
      </View>
      <View>
        <SheetFieldLabel>Note to include</SheetFieldLabel>
        <FlareTextInput
          multiline
          value={emailNote}
          onChangeText={setEmailNote}
          placeholder="Optional note"
          placeholderTextColor={c.sheetPlaceholder}
          style={[fieldStyle, formSheetStyles.notesInput]}
        />
      </View>
      {emailError ? <Text style={errTextStyle}>{emailError}</Text> : null}
      {brief ? (
        <Text style={[styles.period, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
          {`This summary will cover the period from ${formatUkDate(brief.period.start)} to ${formatUkDate(brief.period.end)}.`}
        </Text>
      ) : null}
    </FormSheet>
  );
}

const styles = StyleSheet.create({
  period: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
});
