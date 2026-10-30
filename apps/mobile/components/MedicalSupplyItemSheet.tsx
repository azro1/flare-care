import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { FormSheet, SheetFieldLabel, formFieldStyle, formSheetStyles } from "./FormSheet";
import { flareFieldErrorStyle, FlareTextInput } from "./FlareInput";
import { type MedicalSupplyFormState } from "../lib/medicalSuppliesShared";
import { useFlareColors } from "../theme";

export function MedicalSupplyItemSheet({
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
  initialValues: MedicalSupplyFormState;
  saving: boolean;
  saveError: string;
  onClose: () => void;
  onSave: (values: MedicalSupplyFormState) => void;
}) {
  const c = useFlareColors();
  const errTextStyle = flareFieldErrorStyle(c, "input");
  const fieldStyle = formFieldStyle(c);
  const [form, setForm] = useState<MedicalSupplyFormState>(initialValues);
  const [nameError, setNameError] = useState("");
  const [quantityError, setQuantityError] = useState("");

  useEffect(() => {
    if (visible) {
      setForm(initialValues);
      setNameError("");
      setQuantityError("");
    }
  }, [visible, initialValues]);

  const setField = <K extends keyof MedicalSupplyFormState>(key: K, value: MedicalSupplyFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePress = () => {
    const nameMissing = !form.name.trim();
    const quantityMissing = !form.quantity.trim();
    setNameError(nameMissing ? "Item name is required." : "");
    setQuantityError(quantityMissing ? "Quantity is required." : "");
    if (nameMissing || quantityMissing) return;
    onSave(form);
  };

  return (
    <FormSheet
      visible={visible}
      title={editingId ? "Edit item" : "Add item"}
      saveLabel="Save item"
      saving={saving}
      onClose={onClose}
      onSave={handleSavePress}
    >
      <View>
        <SheetFieldLabel>Item name *</SheetFieldLabel>
        <FlareTextInput
          value={form.name}
          onChangeText={(name) => setField("name", name)}
          placeholder="e.g. Dressings, giving sets"
          placeholderTextColor={c.sheetPlaceholder}
          autoCapitalize="sentences"
          style={fieldStyle}
        />
        {nameError ? <Text style={errTextStyle}>{nameError}</Text> : null}
      </View>

      <View>
        <SheetFieldLabel>Quantity *</SheetFieldLabel>
        <FlareTextInput
          value={form.quantity}
          onChangeText={(quantity) => setField("quantity", quantity)}
          placeholder="e.g. 7 or 1 pack"
          placeholderTextColor={c.sheetPlaceholder}
          style={fieldStyle}
        />
        {quantityError ? <Text style={errTextStyle}>{quantityError}</Text> : null}
      </View>

      <View>
        <SheetFieldLabel>Notes</SheetFieldLabel>
        <FlareTextInput
          multiline
          value={form.notes}
          onChangeText={(notes) => setField("notes", notes)}
          placeholder="Optional"
          placeholderTextColor={c.sheetPlaceholder}
          style={[fieldStyle, formSheetStyles.notesInput]}
        />
      </View>

      {saveError ? <Text style={errTextStyle}>{saveError}</Text> : null}
    </FormSheet>
  );
}
