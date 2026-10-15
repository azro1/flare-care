import React, { useState, useCallback } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ScrollView } from "../lib/scrollViews";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useFlareColors } from "../theme";
import { SPACING, DIMENSIONS, TYPOGRAPHY } from "../designTokens";
import { Card } from "../components/MidnightLagoonCard";
import { HeroCard } from "../components/MidnightLagoonHeroCard";
import { FillStatTile } from "../components/MidnightLagoonWeekHeatTile";
import { TrayRow } from "../components/MidnightLagoonTray";
import { ScreenHeader } from "../components/MidnightLagoonScreenHeader";
import { SectionLabel } from "../components/MidnightLagoonSectionLabel";
import { supabase, TABLES } from "../lib/supabase";
import { todayYmd } from "../lib/bowelMovementShared";
import {
  fetchMedicationsForUser,
  formatMedicationReminderTime,
  medicationClockLabel,
  stillToDoMedication,
  type StillToDoMed,
} from "../lib/medicationShared";
import { HYDRATION_TARGET } from "../lib/hydrationShared";
import {
  fetchKitListEntries,
  nextDueSupplyKit,
  supplyDueListLabel,
  type KitListEntry,
} from "../lib/medicalSuppliesShared";
import {
  fetchAppointmentsForUser,
  type AppointmentRow,
} from "../lib/appointmentShared";
import { findNearTermAppointment, nearTermAppointmentWhen } from "../lib/todayPriorities";
import { type WellbeingScale } from "../lib/wellbeingShared";
import { formatUkCheckInDate } from "../lib/formatUkDate";
import type { SessionUser } from "../lib/supabase";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TodayScreenProps = {
  user: SessionUser;
};

function nearAppointmentValue(row: AppointmentRow): string {
  const when = nearTermAppointmentWhen(row);
  const hm = row.time?.trim().match(/^(\d{2}:\d{2})/)?.[1];
  const time = hm ? formatMedicationReminderTime(hm) : "";
  return time && time !== "Not set" ? `${when} · ${time}` : when;
}

export function TodayScreen({ user }: TodayScreenProps) {
  const navigation = useNavigation<any>();
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();

  const userName = (user.displayName ?? "").trim().split(/\s+/)[0] || "there";
  const [medsTaken, setMedsTaken] = useState(0);
  const [medsTotal, setMedsTotal] = useState(0);
  const [hydration, setHydration] = useState(0);
  const [stillMed, setStillMed] = useState<StillToDoMed | null>(null);
  const [nextSupply, setNextSupply] = useState<KitListEntry | null>(null);
  const [nearAppointment, setNearAppointment] = useState<AppointmentRow | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const today = todayYmd();

      void (async () => {
        try {
          const [medsListRes, takenMedsRes, hydrationRes, supplyEntries, appointmentRows] = await Promise.all([
            fetchMedicationsForUser(user.id),
            supabase
              .from(TABLES.MEDICATION_TAKEN)
              .select("medication_id")
              .eq("user_id", user.id)
              .eq("taken_date", today),
            supabase
              .from(TABLES.DAILY_HYDRATION)
              .select("glasses")
              .eq("user_id", user.id)
              .eq("date", today)
              .maybeSingle(),
            fetchKitListEntries(user.id),
            fetchAppointmentsForUser(user.id),
          ]);

          if (cancelled) return;
          if (takenMedsRes.error) throw takenMedsRes.error;
          if (hydrationRes.error) throw hydrationRes.error;

          const activeMeds = medsListRes.filter((m) => !m.paused && !m.archived);
          const takenSet = new Set((takenMedsRes.data ?? []).map((row) => String(row.medication_id)));
          const taken = activeMeds.filter((med) => takenSet.has(String(med.id))).length;

          setMedsTotal(activeMeds.length);
          setMedsTaken(taken);
          setHydration(hydrationRes.data?.glasses ?? 0);
          setStillMed(stillToDoMedication(activeMeds, takenSet));
          setNextSupply(nextDueSupplyKit(supplyEntries));
          setNearAppointment(findNearTermAppointment(appointmentRows, today));
        } catch (error) {
          console.error("TodayScreen data fetch failed:", error);
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [user.id]),
  );

  const handleMoodPress = useCallback(
    (index: number) => {
      const mood = (index + 1) as WellbeingScale;
      navigation.navigate("WellbeingWizard", { mood });
    },
    [navigation],
  );

  const moodFaces = ["😣", "😕", "😐", "🙂", "😄"];
  const medsRatio = medsTotal > 0 ? medsTaken / medsTotal : 0;
  const hydrationRatio = HYDRATION_TARGET > 0 ? hydration / HYDRATION_TARGET : 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <ScreenHeader title={`Hi, ${userName}`} />

        <HeroCard
          fillStart={colors.mossCardStart}
          fillEnd={colors.mossCardEnd}
          style={[styles.hero, { borderColor: colors.mossCardBorder }]}
        >
          <Text style={[styles.checkInDate, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
            {formatUkCheckInDate()}
          </Text>
          <Text style={[styles.checkInQuestion, { color: colors.mossCardText, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
            How are you feeling today?
          </Text>
          <View style={styles.moodFaces}>
            {moodFaces.map((face, index) => (
              <Pressable
                key={index}
                onPress={() => handleMoodPress(index)}
                accessibilityRole="button"
                style={[
                  styles.moodFace,
                  {
                    backgroundColor: colors.mossCardFace,
                    borderColor: colors.mossCardFaceBorder,
                    borderWidth: colors.isDark ? 0 : 1,
                  },
                ]}
              >
                <Text style={styles.moodEmoji}>{face}</Text>
              </Pressable>
            ))}
          </View>
        </HeroCard>

        <View style={styles.statRings}>
          <FillStatTile
            label="My meds"
            value={String(medsTaken)}
            total={String(medsTotal)}
            caption="taken today"
            ratio={medsRatio}
            hue={colors.primary}
            onPress={() => navigation.navigate("Meds")}
          />
          <FillStatTile
            label="My hydration"
            value={String(hydration)}
            total={String(HYDRATION_TARGET)}
            caption="cups today"
            ratio={hydrationRatio}
            hue={colors.hydration}
            onPress={() => navigation.navigate("Hydration")}
          />
        </View>

        {stillMed || nextSupply || nearAppointment ? (
          <>
            <SectionLabel style={{ marginTop: 0 }}>Still to do</SectionLabel>

            <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
              {stillMed?.kind === "medicine" ? (
                <TrayRow
                  label={`Take ${stillMed.med.name}`}
                  value={medicationClockLabel(stillMed.med.time_of_day) ?? undefined}
                  onPress={() => navigation.navigate("MedicationDetail", { medicationId: stillMed.med.id })}
                />
              ) : null}
              {stillMed?.kind === "count" ? (
                <TrayRow
                  label={stillMed.count === 1 ? "1 med not taken" : `${stillMed.count} meds not taken`}
                  onPress={() => navigation.navigate("Meds")}
                />
              ) : null}
              {nextSupply ? (
                <TrayRow
                  label={nextSupply.kit.name}
                  value={supplyDueListLabel(nextSupply.kit, nextSupply.itemCount)}
                  valueColor={nextSupply.status === "overdue" ? colors.danger : colors.accent}
                  onPress={() =>
                    navigation.navigate("MedicalSupplyOrder", {
                      kitId: nextSupply.kit.id,
                      orderName: nextSupply.kit.name,
                    })
                  }
                />
              ) : null}
              {nearAppointment ? (
                <TrayRow
                  label={nearAppointment.type?.trim() || "Appointment"}
                  value={nearAppointmentValue(nearAppointment)}
                  onPress={() => navigation.navigate("AppointmentDetail", { id: String(nearAppointment.id) })}
                />
              ) : null}
            </Card>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 0,
    marginBottom: SPACING.screen,
    borderWidth: 1,
  },
  checkInDate: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.08,
    opacity: 0.8,
    marginBottom: 6,
  },
  checkInQuestion: {
    fontSize: TYPOGRAPHY.fontSize.heroTitle,
    marginBottom: SPACING.card,
  },
  statRings: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: DIMENSIONS.statTileGap,
    marginBottom: SPACING.screen,
  },
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  moodFaces: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  moodFace: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  moodEmoji: {
    fontSize: 24,
  },
});
