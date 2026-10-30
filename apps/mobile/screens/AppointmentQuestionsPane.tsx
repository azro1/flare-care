import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../components/FlareAlertHost";
import { ScrollView } from "../lib/scrollViews";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "../components/FormSheet";
import { flareFieldErrorStyle, FlareTextInput } from "../components/FlareInput";
import { Card } from "../components/MidnightLagoonCard";
import { InfoHintButton } from "../components/InfoHintButton";
import { TrayRow } from "../components/MidnightLagoonTray";
import { ConfirmModal } from "../components/ConfirmModal";
import { useDeferredListLoading } from "../lib/useDeferredListLoading";
import { useLogListSelection } from "../lib/useLogListSelection";
import { formatUkDate } from "../lib/formatUkDate";
import { SPACING, TYPOGRAPHY } from "../designTokens";
import {
  APPOINTMENT_QUESTIONS_HINT,
  appointmentQuestionFormFromRow,
  appointmentQuestionPayloadFromForm,
  deleteAppointmentQuestionsForUser,
  emptyAppointmentQuestionForm,
  fetchAppointmentQuestionsForUser,
  getAppointmentQuestionsCache,
  invalidateAppointmentQuestionsCache,
  validateAppointmentQuestionForm,
  type AppointmentQuestionFormState,
  type AppointmentQuestionRow,
} from "../lib/appointmentQuestionsShared";
import { supabase, TABLES } from "../lib/supabase";
import { useFlareColors } from "../theme";

type SessionUser = { id: string };

const QUESTIONS_EMPTY_ICON = FLARE_CHROME_LUCIDE.edit;

function QuestionSheet({
  visible,
  editingId,
  initialValues,
  saving,
  saveError,
  onClose,
  onSave,
}: {
  visible: boolean;
  editingId: number | null;
  initialValues: AppointmentQuestionFormState;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: AppointmentQuestionFormState) => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [form, setForm] = useState(initialValues);
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setFieldError("");
    }
  }, [visible, initialValues]);

  const handleSavePress = () => {
    const validationError = validateAppointmentQuestionForm(form);
    if (validationError) {
      setFieldError(validationError);
      return;
    }
    setFieldError("");
    onSave(form);
  };

  return (
    <FormSheet
      visible={visible}
      title={editingId ? "Edit question" : "New question"}
      saveLabel="Save question"
      saving={saving}
      onClose={onClose}
      onSave={handleSavePress}
    >
      <View>
        <SheetFieldLabel>Question *</SheetFieldLabel>
        <FlareTextInput
          value={form.body}
          onChangeText={(body) => setForm({ body })}
          placeholder="Ask about…"
          placeholderTextColor={c.sheetPlaceholder}
          multiline
          style={[fieldStyle, formSheetStyles.notesInput]}
        />
      </View>
      {fieldError ? <Text style={errTextStyle}>{fieldError}</Text> : null}
      {saveError ? <Text style={errTextStyle}>{saveError}</Text> : null}
    </FormSheet>
  );
}

/**
 * Appointments hub — Questions tab. User-authored clinic prep notes (not medical advice).
 */
export function AppointmentQuestionsPane({
  user,
  embedded = false,
  selectionRouteName = "Appointments",
  headerActive = true,
  registerOpenAdd,
  onSelectionModeChange,
}: {
  user: SessionUser;
  embedded?: boolean;
  selectionRouteName?: string;
  /** When false, don’t overwrite the hub header (other tab is showing). */
  headerActive?: boolean;
  registerOpenAdd?: (openAdd: () => void) => void;
  onSelectionModeChange?: (selectionMode: boolean) => void;
}) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const cached = getAppointmentQuestionsCache(user.id);
  const [rows, setRows] = useState<AppointmentQuestionRow[]>(() => cached?.rows ?? []);
  const [loading, setLoading] = useState(() => cached == null);
  const [form, setForm] = useState<AppointmentQuestionFormState>(() => emptyAppointmentQuestionForm());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const itemIds = useMemo(() => rows.map((row) => String(row.id)), [rows]);
  const renderHint = useCallback(
    () => (
      <InfoHintButton
        title="Questions"
        message={APPOINTMENT_QUESTIONS_HINT}
        accessibilityLabel="About Questions"
      />
    ),
    [],
  );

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
    routeName: selectionRouteName,
    itemIds,
    navigation,
    headerTitle: "",
    renderIdleHeaderRight: headerActive ? renderHint : undefined,
    ownsHeader: headerActive,
  });

  useEffect(() => {
    onSelectionModeChange?.(selectionMode);
  }, [onSelectionModeChange, selectionMode]);

  const refresh = useCallback(
    async (opts?: { alertOnError?: boolean }) => {
      try {
        const next = await fetchAppointmentQuestionsForUser(user.id);
        setRows(next);
      } catch (err: unknown) {
        if (opts?.alertOnError !== false) {
          const message = err instanceof Error ? err.message : "Could not load questions.";
          showFlareAlert("Could not load", message);
        }
      } finally {
        setLoading(false);
      }
    },
    [user.id],
  );

  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  // Hub keeps all panes mounted — only fetch when Questions is the active tab
  // (avoids an error modal the moment Appointments opens).
  useEffect(() => {
    if (!headerActive) return;
    const seed = getAppointmentQuestionsCache(user.id);
    if (seed) {
      setRows(seed.rows);
      setLoading(false);
    } else {
      setLoading(true);
    }
    void refreshRef.current({ alertOnError: true });
  }, [headerActive, user.id]);

  useFocusEffect(
    useCallback(() => {
      if (!headerActive) return;
      void refreshRef.current({ alertOnError: false });
    }, [headerActive]),
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSaveError("");
    setEditingId(null);
    setForm(emptyAppointmentQuestionForm());
  }, []);

  const openAdd = useCallback(() => {
    setForm(emptyAppointmentQuestionForm());
    setEditingId(null);
    setSaveError("");
    setSheetOpen(true);
  }, []);

  useEffect(() => {
    registerOpenAdd?.(openAdd);
  }, [openAdd, registerOpenAdd]);

  const openEdit = useCallback((row: AppointmentQuestionRow) => {
    setForm(appointmentQuestionFormFromRow(row));
    setEditingId(row.id);
    setSaveError("");
    setSheetOpen(true);
  }, []);

  const handleSave = async (values: AppointmentQuestionFormState) => {
    setSaveError("");
    setSaving(true);
    try {
      const payload = appointmentQuestionPayloadFromForm(values);
      if (editingId) {
        const { error } = await supabase
          .from(TABLES.APPOINTMENT_QUESTIONS)
          .update(payload)
          .eq("id", editingId)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from(TABLES.APPOINTMENT_QUESTIONS)
          .insert([{ body: payload.body, user_id: user.id }]);
        if (error) throw error;
      }
      closeSheet();
      invalidateAppointmentQuestionsCache(user.id);
      await refresh();
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Could not save this question.");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkDeleteConfirm = useCallback(() => {
    void runBulkDelete(async (ids) => {
      try {
        await deleteAppointmentQuestionsForUser(user.id, ids);
        await refresh();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Could not delete these questions.";
        showFlareAlert("Could not delete", message);
        throw err;
      }
    });
  }, [refresh, runBulkDelete, user.id]);

  const listInitialLoad = loading && rows.length === 0;
  const showListLoading = useDeferredListLoading(listInitialLoad);
  const listEmpty = !loading && rows.length === 0;

  return (
    <>
      {showListLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={c.primary} />
        </View>
      ) : listEmpty ? (
        <Card>
          <View style={styles.emptyWrap}>
            <FlareLucideIcon icon={QUESTIONS_EMPTY_ICON} size={40} color={c.textSecondary} />
            <Text style={[styles.emptyText, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
              No questions yet.
            </Text>
          </View>
        </Card>
      ) : (
        <Card noPadding style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md }}>
          {rows.map((row) => {
            const timestamp = new Date(row.created_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
            });
            return (
              <TrayRow
                key={row.id}
                icon={FLARE_CHROME_LUCIDE.help}
                label={row.body}
                value={timestamp}
                showChevron
                onPress={() => openEdit(row)}
                onLongPress={selectionMode ? undefined : () => enterSelectionWith(String(row.id))}
              />
            );
          })}
        </Card>
      )}

      <ConfirmModal
        visible={bulkDeleteOpen}
        title={selectedIds.size === 1 ? "Delete question?" : `Delete ${selectedIds.size} questions?`}
        message="This action cannot be undone."
        confirmLabel={bulkDeleting ? "Deleting…" : "Delete"}
        confirmDanger
        onConfirm={handleBulkDeleteConfirm}
        onCancel={() => setBulkDeleteOpen(false)}
      />

      {sheetOpen ? (
        <QuestionSheet
          visible={sheetOpen}
          editingId={editingId}
          initialValues={form}
          saving={saving}
          saveError={saveError}
          onClose={closeSheet}
          onSave={handleSave}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyWrap: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
    gap: SPACING.md,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.fontSize.md,
    textAlign: "center",
  },
});
