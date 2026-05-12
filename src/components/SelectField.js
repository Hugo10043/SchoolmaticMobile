import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../styles/theme";

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Selecciona una opción",
}) {
  const [open, setOpen] = useState(false);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value]
  );

  const displayLabel = selectedOption?.label || placeholder;

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity activeOpacity={0.85} onPress={() => setOpen(true)} style={styles.trigger}>
        <Text style={[styles.triggerText, !selectedOption && styles.placeholderText]} numberOfLines={1}>
          {displayLabel}
        </Text>
        <Text style={styles.chevron}>{open ? "▲" : "▼"}</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{label || placeholder}</Text>
              <TouchableOpacity onPress={() => setOpen(false)} hitSlop={8}>
                <Text style={styles.closeText}>Cerrar</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={[{ label: placeholder, value: "" }, ...options]}
              keyExtractor={(item, index) => `${String(item.value)}-${index}`}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = item.value === value;

                return (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleSelect(item.value)}
                    style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                  >
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                      {item.label}
                    </Text>
                    {isSelected ? <Text style={styles.optionCheck}>●</Text> : null}
                  </TouchableOpacity>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 8,
  },
  label: {
    fontWeight: "700",
    color: colors.text,
    marginBottom: 5,
    marginTop: 2,
  },
  trigger: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#D6DAF5",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#312E81",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  triggerText: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    paddingRight: 12,
  },
  placeholderText: {
    color: colors.muted,
    fontWeight: "500",
  },
  chevron: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "800",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    padding: 18,
  },
  sheet: {
    backgroundColor: "#F8FAFF",
    borderRadius: 22,
    overflow: "hidden",
    maxHeight: "72%",
    borderWidth: 1,
    borderColor: "#D6DAF5",
  },
  sheetHeader: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: "#EEF2FF",
    borderBottomWidth: 1,
    borderBottomColor: "#D6DAF5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    flex: 1,
    color: colors.primaryDark,
    fontSize: 17,
    fontWeight: "800",
    paddingRight: 12,
  },
  closeText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    padding: 12,
  },
  optionRow: {
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  optionRowSelected: {
    backgroundColor: "#EEF2FF",
    borderColor: "#818CF8",
  },
  optionText: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "500",
    paddingRight: 12,
  },
  optionTextSelected: {
    color: colors.primaryDark,
    fontWeight: "700",
  },
  optionCheck: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "800",
  },
});

export default SelectField;
