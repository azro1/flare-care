/**
 * My Card — personal notes the user chooses to share.
 * Tap a card to edit it in place. Only one card is open at a time.
 * Current medications are a read-only preview from My Meds.
 * Not a medical record / official ID / access card.
 */
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView } from "../lib/scrollViews";
import { Card } from "../components/MidnightLagoonCard";
import { SLATE_SAGE } from "../lib/slateSage";
import { FLARE_CHROME_LUCIDE, FlareLucideIcon } from "../lib/flareLucideIcons";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import { FLARE_FONT_SIZE, MY_IBD_CARD, bottomTabBarScrollInset } from "../lib/layoutConstants";
import { fetchMedicationsForUser } from "../lib/medicationShared";
import {
  emptyMyIbdProfile,
  loadMyIbdProfile,
  MY_IBD_FIELDS,
  MY_IBD_FIELD_MAX,
  myIbdFieldIsSaved,
  saveMyIbdField,
  summarizeMyIbdMedications,
  type MyIbdFieldKey,
  type MyIbdMedsPreview,
  type MyIbdProfile,
} from "../lib/myIbdShared";
import { useFlareColors } from "../theme";

type Props = {
  userId: string;
};

type EditableKey = "condition" | "team" | "history" | "hcp_notes";

const EMPTY_MEDS: MyIbdMedsPreview = { names: [], total: 0 };

function ibdCardFill(isDark: boolean) {
  return isDark ? { backgroundColor: SLATE_SAGE.trayRow } : null;
}

const ADD_LABEL: Record<EditableKey, string> = {
  condition: "+ Add your condition",
  team: "+ Add your IBD team",
  history: "+ Add important history",
  hcp_notes: "+ Add personal notes",
};

const SECTION_LABEL: Record<Exclude<EditableKey, "condition">, string> = {
  team: "IBD team",
  history: "History",
  hcp_notes: "Notes for clinicians",
};

export function MyCardScreen({ userId }: Props) {
  const c = useFlareColors();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const bottomScrollInset = bottomTabBarScrollInset(insets.bottom);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<MyIbdProfile>(() => emptyMyIbdProfile());
  const [medsPreview, setMedsPreview] = useState<MyIbdMedsPreview>(EMPTY_MEDS);
  const [editingKey, setEditingKey] = useState<EditableKey | null>(null);
  const [draft, setDraft] = useState("");
  const [draftYear, setDraftYear] = useState("");
  const [saving, setSaving] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const [next, medRows] = await Promise.all([
        loadMyIbdProfile(userId),
        fetchMedicationsForUser(userId),
      ]);
      setProfile(next);
      setMedsPreview(summarizeMyIbdMedications(medRows));
    } catch {
      Alert.alert("Couldn't load My Card", "Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const beginEdit = (key: EditableKey) => {
    setEditingKey(key);
    if (key === "condition") {
      setDraft(profile.condition);
      setDraftYear(profile.diagnosed_year);
      return;
    }
    setDraft(profile[key]);
    setDraftYear("");
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setDraft("");
    setDraftYear("");
  };

  const commitField = async (key: EditableKey) => {
    if (saving) return;
    setSaving(true);
    try {
      if (key === "condition") {
        const withCondition = await saveMyIbdField(userId, "condition", draft, profile);
        const next = await saveMyIbdField(userId, "diagnosed_year", draftYear, withCondition);
        setProfile(next);
      } else {
        const next = await saveMyIbdField(userId, key, draft, profile);
        setProfile(next);
      }
      setEditingKey(null);
      setDraft("");
      setDraftYear("");
    } catch {
      Alert.alert("Couldn't save", "Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.screen }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  const padBottom = keyboardHeight > 0 ? keyboardHeight + SPACING.lg : bottomScrollInset + 24;
  const hasMeds = medsPreview.total > 0;
  const conditionSaved = myIbdFieldIsSaved(profile.condition) || myIbdFieldIsSaved(profile.diagnosed_year);
  const canSaveCondition = draft.trim().length > 0;
  const canSaveDraft = draft.trim().length > 0;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: c.screen }]}
      contentContainerStyle={[styles.content, { paddingBottom: padBottom }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      <Text style={[styles.subtitle, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
        Key information about you and your condition.
      </Text>

      {editingKey === "condition" ? (
        <Card style={[styles.sectionCard, ibdCardFill(c.isDark)]}>
          <Text style={[styles.sectionLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
            Condition
          </Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="e.g. Crohn’s disease"
            placeholderTextColor={c.textMuted}
            maxLength={MY_IBD_FIELD_MAX.condition}
            autoFocus
            editable={!saving}
            style={[styles.input, { color: c.text, backgroundColor: c.inputBg }]}
          />
          <Text style={[styles.editFieldLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
            Diagnosed year
          </Text>
          <TextInput
            value={draftYear}
            onChangeText={setDraftYear}
            placeholder="e.g. 2019"
            placeholderTextColor={c.textMuted}
            maxLength={MY_IBD_FIELD_MAX.diagnosed_year}
            editable={!saving}
            style={[styles.input, { color: c.text, backgroundColor: c.inputBg }]}
          />
          <EditActions
            busy={saving}
            canSave={canSaveCondition}
            onSave={() => void commitField("condition")}
            onCancel={cancelEdit}
            saveColor={c.link}
            cancelColor={c.textSecondary}
          />
        </Card>
      ) : conditionSaved ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Edit condition" onPress={() => beginEdit("condition")}>
          <Card style={[styles.sectionCard, ibdCardFill(c.isDark)]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionLabel, styles.sectionLabelFlex, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                Condition
              </Text>
              <View style={styles.tickRow}>
                <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={MY_IBD_CARD.pencilSize} color={c.primary} />
              </View>
            </View>
            <Text style={[styles.heroTitle, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.bold }]}>
              {profile.condition.trim() || "Condition"}
            </Text>
            {profile.diagnosed_year.trim() ? (
              <Text style={[styles.heroYear, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
                Diagnosed {profile.diagnosed_year.trim()}
              </Text>
            ) : null}
          </Card>
        </Pressable>
      ) : (
        <EmptyCard label={ADD_LABEL.condition} onPress={() => beginEdit("condition")} />
      )}

      <Card style={[styles.sectionCard, ibdCardFill(c.isDark)]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, styles.sectionLabelFlex, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
            My meds
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Manage in My Meds"
            onPress={() => navigation.navigate("Meds")}
            hitSlop={8}
          >
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={MY_IBD_CARD.pencilSize} color={c.primary} />
          </Pressable>
        </View>
        {hasMeds ? (
          <View style={styles.chips}>
            {medsPreview.names.map((name, index) => (
              <View
                key={`${name}-${index}`}
                style={[
                  styles.chip,
                  c.raised.shadow,
                  { backgroundColor: c.raised.onCard.bg, borderColor: c.raised.onCard.border, borderWidth: 1 },
                ]}
              >
                <Text style={[styles.chipText, { color: c.text, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
                  {name}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyMeds, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>
            No meds added yet
          </Text>
        )}
      </Card>

      <SectionBlock
        fieldKey="team"
        saved={myIbdFieldIsSaved(profile.team)}
        value={profile.team}
        editing={editingKey === "team"}
        draft={draft}
        saving={saving}
        canSave={canSaveDraft}
        onChangeDraft={setDraft}
        onEdit={() => beginEdit("team")}
        onSave={() => void commitField("team")}
        onCancel={cancelEdit}
      />
      <SectionBlock
        fieldKey="history"
        saved={myIbdFieldIsSaved(profile.history)}
        value={profile.history}
        editing={editingKey === "history"}
        draft={draft}
        saving={saving}
        canSave={canSaveDraft}
        onChangeDraft={setDraft}
        onEdit={() => beginEdit("history")}
        onSave={() => void commitField("history")}
        onCancel={cancelEdit}
      />
      <SectionBlock
        fieldKey="hcp_notes"
        saved={myIbdFieldIsSaved(profile.hcp_notes)}
        value={profile.hcp_notes}
        editing={editingKey === "hcp_notes"}
        draft={draft}
        saving={saving}
        canSave={canSaveDraft}
        onChangeDraft={setDraft}
        onEdit={() => beginEdit("hcp_notes")}
        onSave={() => void commitField("hcp_notes")}
        onCancel={cancelEdit}
        accent
      />
    </ScrollView>
  );
}

function EmptyCard({ label, onPress, accent }: { label: string; onPress: () => void; accent?: boolean }) {
  const c = useFlareColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.emptyCard,
        {
          backgroundColor: c.isDark ? SLATE_SAGE.trayRow : c.card,
          borderColor: c.cardBorder,
          shadowColor: c.cardShadow.shadowColor,
          shadowOpacity: c.isDark ? 0.2 : c.cardShadow.shadowOpacity,
          shadowRadius: c.cardShadow.shadowRadius,
          shadowOffset: c.cardShadow.shadowOffset,
          elevation: c.cardShadow.elevation,
        },
        accent ? [styles.notesAccent, { borderLeftColor: c.primary }] : null,
      ]}
    >
      <Text style={[styles.emptyLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{label}</Text>
    </Pressable>
  );
}

function EditActions({
  busy,
  canSave,
  onSave,
  onCancel,
  saveColor,
  cancelColor,
}: {
  busy: boolean;
  canSave: boolean;
  onSave: () => void;
  onCancel: () => void;
  saveColor: string;
  cancelColor: string;
}) {
  return (
    <View style={styles.editActions}>
      <Pressable accessibilityRole="button" accessibilityLabel="Save" disabled={busy || !canSave} onPress={onSave} hitSlop={8}>
        <Text style={[styles.actionLabel, { color: busy || !canSave ? cancelColor : saveColor, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
          {busy ? "Saving…" : "Save"}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={onCancel} hitSlop={8}>
        <Text style={[styles.actionLabel, { color: cancelColor, fontFamily: TYPOGRAPHY.fontFamily.regular }]}>Cancel</Text>
      </Pressable>
    </View>
  );
}

function SectionBlock({
  fieldKey,
  saved,
  value,
  editing,
  draft,
  saving,
  canSave,
  onChangeDraft,
  onEdit,
  onSave,
  onCancel,
  accent,
}: {
  fieldKey: Exclude<EditableKey, "condition">;
  saved: boolean;
  value: string;
  editing: boolean;
  draft: string;
  saving: boolean;
  canSave: boolean;
  onChangeDraft: (value: string) => void;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  accent?: boolean;
}) {
  const c = useFlareColors();
  const label = SECTION_LABEL[fieldKey];
  const accentStyle = accent ? [styles.notesAccent, { borderLeftColor: c.primary }] : null;

  if (!saved && !editing) {
    return <EmptyCard label={ADD_LABEL[fieldKey]} onPress={onEdit} accent={accent} />;
  }

  if (editing) {
    return (
      <Card style={[styles.sectionCard, accentStyle, ibdCardFill(c.isDark)]}>
        <Text style={[styles.sectionLabel, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>{label}</Text>
        <TextInput
          value={draft}
          onChangeText={onChangeDraft}
          placeholder={MY_IBD_FIELDS.find((field) => field.key === fieldKey)?.placeholder}
          placeholderTextColor={c.textMuted}
          maxLength={MY_IBD_FIELD_MAX[fieldKey]}
          multiline
          autoFocus
          editable={!saving}
          style={[styles.input, styles.inputMultiline, { color: c.text, backgroundColor: c.inputBg }]}
        />
        <EditActions
          busy={saving}
          canSave={canSave}
          onSave={onSave}
          onCancel={onCancel}
          saveColor={c.link}
          cancelColor={c.textSecondary}
        />
      </Card>
    );
  }

  const bodyStyle = fieldKey === "team" ? styles.teamValue : styles.bodyValue;
  const bodyFamily = fieldKey === "team" ? TYPOGRAPHY.fontFamily.semibold : TYPOGRAPHY.fontFamily.regular;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}. Tap to edit`} onPress={onEdit}>
      <Card style={[styles.sectionCard, accentStyle, ibdCardFill(c.isDark)]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, styles.sectionLabelFlex, { color: c.textSecondary, fontFamily: TYPOGRAPHY.fontFamily.semibold }]}>
            {label}
          </Text>
          <View style={styles.tickRow}>
            <FlareLucideIcon icon={FLARE_CHROME_LUCIDE.penLine} size={MY_IBD_CARD.pencilSize} color={c.primary} />
          </View>
        </View>
        <Text style={[bodyStyle, { color: c.text, fontFamily: bodyFamily }]}>{value}</Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: {
    paddingHorizontal: SPACING.screen,
    paddingTop: MY_IBD_CARD.subtitleGapTop,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    textAlign: "center",
    marginBottom: SPACING.lg,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.fontSize.screenTitle,
    marginBottom: SPACING.xxs,
  },
  heroYear: {
    fontSize: FLARE_FONT_SIZE.body,
  },
  sectionCard: {
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginBottom: MY_IBD_CARD.sectionHeaderGap,
  },
  sectionLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.06,
    textTransform: "uppercase",
  },
  sectionLabelFlex: {
    flex: 1,
  },
  tickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  chip: {
    borderRadius: RADIUS.heroButton,
    paddingVertical: MY_IBD_CARD.chipPadY,
    paddingHorizontal: MY_IBD_CARD.chipPadX,
  },
  emptyMeds: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  chipText: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  teamValue: {
    fontSize: TYPOGRAPHY.fontSize.cardTitle,
  },
  bodyValue: {
    fontSize: FLARE_FONT_SIZE.subhead,
    lineHeight: MY_IBD_CARD.bodyLineHeight,
  },
  notesAccent: {
    borderLeftWidth: MY_IBD_CARD.notesBorder,
  },
  emptyCard: {
    borderWidth: 0,
    borderStyle: "dashed",
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  emptyLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  input: {
    borderRadius: RADIUS.heroButton,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    marginTop: SPACING.sm,
  },
  inputMultiline: {
    minHeight: 72,
    textAlignVertical: "top",
  },
  editFieldLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    letterSpacing: TYPOGRAPHY.fontSize.xs * 0.08,
    textTransform: "uppercase",
    marginTop: SPACING.md,
  },
  editActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.lg,
    marginTop: SPACING.md,
  },
  actionLabel: {
    fontSize: TYPOGRAPHY.fontSize.md,
  },
});
