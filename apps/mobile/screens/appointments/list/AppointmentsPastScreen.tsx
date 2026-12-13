import React from "react";
import { View, StyleSheet } from "react-native";
import { ScrollView } from "../../../lib/scrollViews";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenHeader } from "../../../components/MidnightLagoonScreenHeader";
import { AppointmentsListPane } from "./AppointmentsListPane";
import { useAppointmentsList } from "../../../lib/useAppointmentsList";
import { SPACING } from "../../../designTokens";
import { useFlareColors } from "../../../theme";

type SessionUser = { id: string };

export function AppointmentsPastScreen({ user }: { user: SessionUser }) {
  const colors = useFlareColors();
  const insets = useSafeAreaInsets();
  const list = useAppointmentsList(user.id);

  return (
    <View style={[styles.screen, { backgroundColor: colors.screen }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        <ScreenHeader title="Past Appointments" />
        <View style={styles.listTop}>
          <AppointmentsListPane
            user={user}
            tab="past"
            showFab={false}
            selectionRouteName="AppointmentsPast"
            headerTitle=""
            list={list}
            embedded
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.screen,
    paddingTop: SPACING.lg,
  },
  listTop: {
    marginTop: SPACING.card,
  },
});
