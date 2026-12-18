import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../../../lib/flareLucideIcons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { showFlareAlert } from "../../../components/FlareAlertHost";
import { ScrollView } from "../../../lib/scrollViews";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "../../../components/FormSheet";
import { flareFieldErrorStyle, FlareTextInput } from "../../../components/FlareInput";
import { Card } from "../../../components/MidnightLagoonCard";
import { SectionLabel } from "../../../components/MidnightLagoonSectionLabel";
import { InfoHintButton } from "../../../components/InfoHintButton";
import { TrayRow } from "../../../components/MidnightLagoonTray";
import { ConfirmModal } from "../../../components/ConfirmModal";
import { useDeferredListLoading } from "../../../lib/useDeferredListLoading";
import { useLogListSelection } from "../../../lib/useLogListSelection";
import {
  fetchAppointmentsForUser,
  findNextUpcomingAppointment,
  getAppointmentsListCache,
  splitAppointmentsByTab,
  type AppointmentRow,
} from "../../../lib/appointmentShared";
import { formatUkDate } from "../../../lib/formatUkDate";
import { RADIUS, SPACING, TYPOGRAPHY } from "../../../designTokens";
import { FLARE_FONT_SIZE, FLARE_LINE_HEIGHT, TRACK_TILES } from "../../../lib/layoutConstants";
import { todayMaterial3 } from "../../../lib/todayMaterial3";
import {
  APPOINTMENT_QUESTIONS_HINT,
  appointmentQuestionFormFromRow,
  deleteAppointmentQuestionsForUser,
  emptyAppointmentQuestionForm,
  fetchAppointmentQuestionsForUser,
  getAppointmentQuestionsCache,
  insertAppointmentQuestion,
  updateAppointmentQuestion,
  validateAppointmentQuestionForm,
  type AppointmentQuestionFormState,
  type AppointmentQuestionRow,
} from "../../../lib/appointmentQuestionsShared";
import { useFlareColors } from "../../../theme";

/** Calm destructive colours named for this button and dialog. No shared token matches them. */
const QUESTION_DELETE = {
  light: "#A63D3D",
  dark: "#F2B8B5",
  onDark: "#5C1B1B",
  onLight: "#FFFFFF",
} as const;

type SessionUser = { id: string };

const QUESTIONS_EMPTY_ICON = FLARE_CHROME_LUCIDE.edit;

function visitChoiceLabel(row: AppointmentRow): string {
  const name = row.type?.trim() || "Appointment";
  const date = row.date ? formatUkDate(row.date) : "";
  return date ? `${name} · ${date}` : name;
}

export function QuestionSheet({
  visible,
  editingId,
  initialValues,
  visits,
  visitId,
  onVisitId,
  saving,
  saveError,
  onClose,
  onSave,
  onDelete,
}: {
  visible: boolean;
  editingId: number | null;
  initialValues: AppointmentQuestionFormState;
  visits: { id: number; label: string }[];
  visitId: number | null;
  onVisitId: (id: number) => void;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: AppointmentQuestionFormState) => void;
  onDelete?: () => Promise<void>;
}) {
  const c = useFlareColors();
  const m3 = todayMaterial3(c.isDark);
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [form, setForm] = useState(initialValues);
  const [fieldError, setFieldError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setFieldError("");
      setDeleteOpen(false);
      setDeleting(false);
      setDeleteError("");
    }
  }, [visible, initialValues]);

  const handleSavePress = () => {
    if (visitId == null && visits.length > 0) {
      setFieldError("Choose the visit.");
      return;
    }
    const validationError = validateAppointmentQuestionForm(form);
    if (validationError) {
      setFieldError(validationError);
      return;
    }
    setFieldError("");
    onSave(form);
  };

  const handleDelete = async () => {
    if (!onDelete || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await onDelete();
      setDeleteOpen(false);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : "Could not delete this question.");
      setDeleting(false);
    }
  };

  const deleteColor = c.isDark ? QUESTION_DELETE.dark : QUESTION_DELETE.light;
  const deleteLabelColor = c.isDark ? QUESTION_DELETE.onDark : QUESTION_DELETE.onLight;

  return (
    <>
    <FormSheet
      visible={visible}
      title={editingId ? "Edit question" : "New question"}
      saveLabel="Save question"
      saving={saving}
      onClose={onClose}
      onSave={handleSavePress}
      dock={
        editingId != null && onDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete question"
            onPress={() => {
              setDeleteError("");
              setDeleteOpen(true);
            }}
            style={styles.deleteQuestionButton}
          >
            <Text style={[styles.deleteQuestionLabel, { color: deleteColor }]}>Delete question</Text>
          </Pressable>
        ) : null
      }
    >
      {visits.length > 1 && (editingId == null || visitId == null) ? (
        <View>
          <SheetFieldLabel>Visit *</SheetFieldLabel>
          <View style={{ gap: SPACING.sm }}>
            {visits.map((visit) => {
              const selected = visit.id === visitId;
              return (
                <Pressable
                  key={visit.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => onVisitId(visit.id)}
                  style={[fieldStyle, { justifyContent: "center" }]}
                >
                  <Text style={{ color: selected ? c.link : c.text, fontFamily: TYPOGRAPHY.fontFamily.regular, fontSize: TYPOGRAPHY.fontSize.md }}>
                    {visit.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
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
    <Modal visible={deleteOpen} transparent animationType="fade" onRequestClose={() => setDeleteOpen(false)}>
      <View style={styles.deleteScrim}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => setDeleteOpen(false)}
          style={[StyleSheet.absoluteFill, { backgroundColor: c.modalBackdrop }]}
        />
        <View style={[styles.deleteDialog, { backgroundColor: m3.surface }]}>
          <Text style={[styles.deleteTitle, { color: m3.onSurface }]}>Delete this question?</Text>
          <Text style={[styles.deleteBody, { color: m3.onSurfaceVariant }]}>This removes it from your appointment.</Text>
          {deleteError ? <Text style={errTextStyle}>{deleteError}</Text> : null}
          <View style={styles.deleteActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={() => setDeleteOpen(false)}
              style={styles.deleteCancel}
            >
              <Text style={[styles.deleteCancelLabel, { color: m3.onSurface }]}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete"
              disabled={deleting}
              onPress={() => void handleDelete()}
              style={[styles.deleteConfirm, { backgroundColor: deleteColor, opacity: deleting ? 0.7 : 1 }]}
            >
              <Text style={[styles.deleteConfirmLabel, { color: deleteLabelColor }]}>{deleting ? "Deleting…" : "Delete"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
    </>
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
  const cachedVisits = getAppointmentsListCache(user.id);
  const [rows, setRows] = useState<AppointmentQuestionRow[]>(() => cached?.rows ?? []);
  const [appointments, setAppointments] = useState<AppointmentRow[]>(() => cachedVisits ?? []);
  const [visitsReady, setVisitsReady] = useState(() => cachedVisits !== undefined);
  const [visitId, setVisitId] = useState<number | null>(null);
  const [loading, setLoading] = useState(() => cached == null || cachedVisits === undefined);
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
        const [next, visits] = await Promise.all([
          fetchAppointmentQuestionsForUser(user.id),
          fetchAppointmentsForUser(user.id),
        ]);
        setRows(next);
        setAppointments(visits);
      } catch (err: unknown) {
        if (opts?.alertOnError !== false) {
          const message = err instanceof Error ? err.message : "Could not load questions.";
          showFlareAlert("Could not load", message);
        }
      } finally {
        setVisitsReady(true);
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
    const visitSeed = getAppointmentsListCache(user.id);
    if (seed) setRows(seed.rows);
    if (visitSeed) {
      setAppointments(visitSeed);
      setVisitsReady(true);
    }
    if (seed == null || visitSeed === undefined) setLoading(true);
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
    if (appointments.length === 0) {
      showFlareAlert("Add an appointment first", "A question is saved on a visit. Add the visit, then write the question.");
      return;
    }
    const next = findNextUpcomingAppointment(appointments);
    setVisitId(next?.id ?? appointments[0]?.id ?? null);
    setForm(emptyAppointmentQuestionForm());
    setEditingId(null);
    setSaveError("");
    setSheetOpen(true);
  }, [appointments]);

  useEffect(() => {
    registerOpenAdd?.(openAdd);
  }, [openAdd, registerOpenAdd]);

  const openEdit = useCallback((row: AppointmentQuestionRow) => {
    setForm(appointmentQuestionFormFromRow(row));
    setEditingId(row.id);
    setVisitId(row.appointment_id);
    setSaveError("");
    setSheetOpen(true);
  }, []);

  const handleSave = async (values: AppointmentQuestionFormState) => {
    setSaveError("");
    setSaving(true);
    try {
      if (editingId) {
        await updateAppointmentQuestion(user.id, editingId, values.body, visitId);
      } else {
        if (visitId == null) {
          setSaveError("Choose the visit.");
          return;
        }
        await insertAppointmentQuestion(user.id, visitId, values.body);
      }
      closeSheet();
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

  const listInitialLoad = loading && appointments.length === 0;
  const showListLoading = useDeferredListLoading(listInitialLoad);
  const upcomingAppointments = useMemo(
    () => splitAppointmentsByTab(appointments).upcoming,
    [appointments],
  );
  const visitChoices = useMemo(
    () => upcomingAppointments.map((row) => ({ id: row.id, label: visitChoiceLabel(row) })),
    [upcomingAppointments],
  );
  const questionGroups = useMemo(
    () =>
      upcomingAppointments
        .map((row) => ({
          id: row.id,
          title: visitChoiceLabel(row),
          questions: rows.filter(
            (question) => question.appointment_id != null && Number(question.appointment_id) === row.id,
          ),
        }))
        .filter((group) => group.questions.length > 0),
    [upcomingAppointments, rows],
  );
  const looseQuestions = rows.filter((row) => row.appointment_id == null);
  const listEmpty = !loading && visitsReady && questionGroups.length === 0 && looseQuestions.length === 0;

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
        <>
          {questionGroups.map((group, index) => (
            <View key={group.id}>
              <SectionLabel style={index === 0 ? styles.firstOverline : undefined}>{group.title}</SectionLabel>
              <Card noPadding style={styles.groupCard}>
                {group.questions.map((row) => (
                  <TrayRow
                    key={row.id}
                    icon={FLARE_CHROME_LUCIDE.help}
                    iconDisc
                    label={row.body}
                    showChevron
                    selectionMode={selectionMode}
                    selected={selectedIds.has(String(row.id))}
                    onPress={() => {
                      if (selectionMode) toggleSelect(String(row.id));
                      else openEdit(row);
                    }}
                    onLongPress={selectionMode ? undefined : () => enterSelectionWith(String(row.id))}
                    style={styles.listRow}
                  />
                ))}
              </Card>
            </View>
          ))}
          {looseQuestions.length > 0 ? (
            <View>
              <SectionLabel style={questionGroups.length === 0 ? styles.firstOverline : undefined}>Not on a visit</SectionLabel>
              <Card noPadding style={styles.groupCard}>
                {looseQuestions.map((row) => (
                  <TrayRow
                    key={row.id}
                    icon={FLARE_CHROME_LUCIDE.help}
                    iconDisc
                    label={row.body}
                    showChevron
                    selectionMode={selectionMode}
                    selected={selectedIds.has(String(row.id))}
                    onPress={() => {
                      if (selectionMode) toggleSelect(String(row.id));
                      else openEdit(row);
                    }}
                    onLongPress={selectionMode ? undefined : () => enterSelectionWith(String(row.id))}
                    style={styles.listRow}
                  />
                ))}
              </Card>
            </View>
          ) : null}
        </>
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
          visits={visitChoices}
          visitId={visitId}
          onVisitId={setVisitId}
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
  deleteQuestionButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: SPACING.lg,
  },
  deleteQuestionLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: FLARE_FONT_SIZE.subhead,
  },
  deleteScrim: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
  },
  deleteDialog: {
    alignSelf: "stretch",
    borderRadius: 28,
    padding: 20,
  },
  deleteTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.fontSize.stat,
  },
  deleteBody: {
    marginTop: SPACING.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.fontSize.md,
    lineHeight: FLARE_LINE_HEIGHT.body,
  },
  deleteActions: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: SPACING.sm,
  },
  deleteCancel: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
  },
  deleteCancelLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: FLARE_FONT_SIZE.subhead,
  },
  deleteConfirm: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill,
  },
  deleteConfirmLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: FLARE_FONT_SIZE.subhead,
  },
  firstOverline: {
    marginTop: SPACING.xxs,
  },
  groupCard: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    gap: 0,
    marginBottom: 0,
  },
  listRow: {
    paddingLeft: TRACK_TILES.discInset,
    paddingVertical: 0,
    height: TRACK_TILES.height,
    marginVertical: 0,
    backgroundColor: "transparent",
  },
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
