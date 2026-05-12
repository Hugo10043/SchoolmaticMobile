import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../styles/theme";

const WEEK_DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function parseISODate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!match) return null;

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function toISODate(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDisplayDate(value) {
  const parsed = parseISODate(value);
  if (!parsed) return "Selecciona una fecha";

  return new Date(parsed.year, parsed.month - 1, parsed.day).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatFooterDate(value) {
  const parsed = parseISODate(value);
  if (!parsed) return "DD / MM / YYYY";
  return `${String(parsed.day).padStart(2, "0")} / ${String(parsed.month).padStart(2, "0")} / ${parsed.year}`;
}

function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let index = 0; index < startOffset; index += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

export default function DateField({ label, value, onChange, placeholder = "Selecciona una fecha" }) {
  const [open, setOpen] = useState(false);
  const today = useMemo(() => new Date(), []);
  const parsedValue = parseISODate(value);
  const initialYear = parsedValue?.year || today.getFullYear();
  const initialMonth = parsedValue?.month || today.getMonth() + 1;
  const [visibleYear, setVisibleYear] = useState(initialYear);
  const [visibleMonth, setVisibleMonth] = useState(initialMonth);
  const [draftValue, setDraftValue] = useState(value || "");

  useEffect(() => {
    if (!open) return;
    const nextParsed = parseISODate(value);
    setVisibleYear(nextParsed?.year || today.getFullYear());
    setVisibleMonth(nextParsed?.month || today.getMonth() + 1);
    setDraftValue(value || "");
  }, [open, today, value]);

  const cells = useMemo(() => buildCalendarCells(visibleYear, visibleMonth), [visibleMonth, visibleYear]);
  const monthLabel = useMemo(
    () =>
      new Date(visibleYear, visibleMonth - 1, 1).toLocaleDateString("en-US", {
        month: "long",
      }),
    [visibleMonth, visibleYear]
  );

  const selectedValue = draftValue || "";
  const todayIso = toISODate(today.getFullYear(), today.getMonth() + 1, today.getDate());

  const goPrevMonth = () => {
    if (visibleMonth === 1) {
      setVisibleYear((prev) => prev - 1);
      setVisibleMonth(12);
      return;
    }
    setVisibleMonth((prev) => prev - 1);
  };

  const goNextMonth = () => {
    if (visibleMonth === 12) {
      setVisibleYear((prev) => prev + 1);
      setVisibleMonth(1);
      return;
    }
    setVisibleMonth((prev) => prev + 1);
  };

  const handleSelect = (day) => {
    setDraftValue(toISODate(visibleYear, visibleMonth, day));
  };

  const applyDate = () => {
    onChange(draftValue || todayIso);
    setOpen(false);
  };

  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity activeOpacity={0.85} onPress={() => setOpen(true)} style={styles.trigger}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.triggerText, !value && styles.placeholderText]} numberOfLines={1}>
            {value ? formatDisplayDate(value) : placeholder}
          </Text>
          {value ? <Text style={styles.isoText}>{value}</Text> : null}
        </View>
        <Ionicons name="calendar-outline" size={18} color={colors.primaryDark} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet}>
            <View style={styles.calendarBody}>
              <View style={styles.monthRow}>
                <TouchableOpacity onPress={goPrevMonth} style={styles.navButton}>
                  <Ionicons name="chevron-back" size={18} color="#6B7280" />
                </TouchableOpacity>

                <View style={styles.monthLabelWrap}>
                  <Text style={styles.monthLabel}>{monthLabel}</Text>
                  <Text style={styles.monthYear}>{visibleYear}</Text>
                </View>

                <TouchableOpacity onPress={goNextMonth} style={styles.navButton}>
                  <Ionicons name="chevron-forward" size={18} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.weekHeader}>
                {WEEK_DAYS.map((day) => (
                  <View key={day} style={styles.weekHeaderCell}>
                    <Text style={styles.weekHeaderText}>{day}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.grid}>
                {cells.map((day, index) => {
                  if (!day) {
                    return <View key={`empty-${index}`} style={styles.dayCell} />;
                  }

                  const iso = toISODate(visibleYear, visibleMonth, day);
                  const isSelected = iso === selectedValue;
                  const isToday = iso === todayIso;

                  return (
                    <TouchableOpacity
                      key={iso}
                      activeOpacity={0.85}
                      onPress={() => handleSelect(day)}
                      style={styles.dayCell}
                    >
                      <View
                        style={[
                          styles.dayBubble,
                          isToday && styles.todayCell,
                          isSelected && styles.selectedCell,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            isToday && styles.todayText,
                            isSelected && styles.selectedText,
                          ]}
                        >
                          {day}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.footer}>
                <View style={styles.footerValueBox}>
                  <Text style={[styles.footerValueText, !draftValue && styles.placeholderFooterText]}>
                    {formatFooterDate(draftValue)}
                  </Text>
                </View>

                <TouchableOpacity style={styles.confirmButton} onPress={applyDate}>
                  <Text style={styles.confirmButtonText}>Seleccionar fecha</Text>
                </TouchableOpacity>
              </View>
            </View>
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
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  placeholderText: {
    color: colors.muted,
    fontWeight: "500",
  },
  isoText: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 3,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.14)",
    justifyContent: "center",
    padding: 18,
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#111827",
    shadowOpacity: 0.15,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
  },
  calendarBody: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
  },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEEF5",
  },
  monthLabelWrap: {
    flex: 1,
    alignItems: "center",
  },
  monthLabel: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
  },
  monthYear: {
    marginTop: 2,
    color: "#9CA3AF",
    fontSize: 12,
    fontWeight: "600",
  },
  weekHeader: {
    flexDirection: "row",
    marginBottom: 12,
  },
  weekHeaderCell: {
    flex: 1,
    alignItems: "center",
  },
  weekHeaderText: {
    color: "#9CA3AF",
    fontSize: 11,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10,
    columnGap: "1.3%",
  },
  dayCell: {
    width: "13.1%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  dayText: {
    color: "#4B5563",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    lineHeight: 14,
  },
  todayCell: {
    backgroundColor: "#F3F4F6",
  },
  todayText: {
    color: "#374151",
    fontWeight: "700",
  },
  selectedCell: {
    backgroundColor: "#7C5CFA",
    shadowColor: "#7C5CFA",
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  selectedText: {
    color: "#FFFFFF",
    fontWeight: "800",
    lineHeight: 14,
  },
  footer: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  footerValueBox: {
    flex: 1,
    minHeight: 42,
    borderRadius: 8,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  footerValueText: {
    color: "#4B5563",
    fontSize: 14,
    fontWeight: "600",
  },
  placeholderFooterText: {
    color: "#9CA3AF",
  },
  confirmButton: {
    minWidth: 108,
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#7C5CFA",
    shadowColor: "#7C5CFA",
    shadowOpacity: 0.26,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
