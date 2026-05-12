import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import ScreenScrollView from "../components/ScreenScrollView";
import { colors, gradients } from "../styles/theme";

const WEEK_DAYS = ["L", "M", "X", "J", "V", "S", "D"];
const PAGE_PADDING = 12;
const CONTENT_PADDING = 10;
const CELL_GAP = 6;

const toISODate = (year, month, day) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const chunkByWeeks = (cells) => {
  const rows = [];
  for (let index = 0; index < cells.length; index += 7) {
    rows.push(cells.slice(index, index + 7));
  }
  return rows;
};

export default function CalendarScreen() {
  const today = new Date();
  const { width } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [holidays, setHolidays] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const calendarInnerWidth = width - PAGE_PADDING * 2 - CONTENT_PADDING * 2;
  const rawCellSize = (calendarInnerWidth - CELL_GAP * 6) / 7;
  const cellSize = Math.max(40, Math.min(70, Math.floor(rawCellSize)));

  useEffect(() => {
    let isMounted = true;

    const loadHolidays = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/ES`);
        if (!response.ok) {
          throw new Error("No se pudieron cargar los festivos");
        }
        const data = await response.json();
        if (isMounted) {
          setHolidays(Array.isArray(data) ? data : []);
        }
      } catch (fetchError) {
        if (isMounted) {
          setHolidays([]);
          setError(fetchError?.message || "Error de red al cargar festivos");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHolidays();
    return () => {
      isMounted = false;
    };
  }, [year]);

  const holidaysByDate = useMemo(() => {
    const mapped = {};
    holidays.forEach((holiday) => {
      const holidayMonth = Number(holiday.date?.split("-")[1]);
      if (holidayMonth !== month) {
        return;
      }
      if (!mapped[holiday.date]) {
        mapped[holiday.date] = [];
      }
      mapped[holiday.date].push(holiday.localName || holiday.name);
    });
    return mapped;
  }, [holidays, month]);

  const weeks = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells = [];

    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toISODate(year, month, day);
      cells.push({
        day,
        iso,
        holidays: holidaysByDate[iso] || [],
        isToday:
          day === today.getDate() &&
          month === today.getMonth() + 1 &&
          year === today.getFullYear(),
      });
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return chunkByWeeks(cells);
  }, [holidaysByDate, month, today, year]);

  const monthLabel = new Date(year, month - 1, 1)
    .toLocaleDateString("es-ES", { month: "long", year: "numeric" })
    .toUpperCase();

  const goPrevMonth = () => {
    setMonth((current) => {
      if (current === 1) {
        setYear((prev) => prev - 1);
        return 12;
      }
      return current - 1;
    });
  };

  const goNextMonth = () => {
    setMonth((current) => {
      if (current === 12) {
        setYear((prev) => prev + 1);
        return 1;
      }
      return current + 1;
    });
  };

  const openDayEvents = (cell) => {
    setSelectedDay(cell);
    setIsModalVisible(true);
  };

  const closeDayEvents = () => {
    setIsModalVisible(false);
    setSelectedDay(null);
  };

  const formatDate = (isoDate) =>
    new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScreenScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <View style={styles.card}>
        <LinearGradient colors={gradients.brand} style={styles.header}>
          <View style={styles.headerTitleWrap}>
            <Ionicons name="calendar-outline" size={22} color="#fff" />
            <Text style={styles.headerTitle}>Calendario Escolar</Text>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity style={styles.ctrlBtn} onPress={() => setYear((prev) => prev - 1)}>
              <Ionicons name="chevron-back" size={15} color="#fff" />
              <Text style={styles.ctrlTxt}>Año</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.ctrlBtn} onPress={goPrevMonth}>
              <Ionicons name="chevron-back" size={15} color="#fff" />
              <Text style={styles.ctrlTxt}>Mes</Text>
            </TouchableOpacity>
            <View style={styles.monthBox}>
              <Text style={styles.monthTxt}>{monthLabel}</Text>
            </View>
            <TouchableOpacity style={styles.ctrlBtn} onPress={goNextMonth}>
              <Text style={styles.ctrlTxt}>Mes</Text>
              <Ionicons name="chevron-forward" size={15} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.ctrlBtn} onPress={() => setYear((prev) => prev + 1)}>
              <Text style={styles.ctrlTxt}>Año</Text>
              <Ionicons name="chevron-forward" size={15} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={[styles.weekHeaderRow, { marginBottom: CELL_GAP }]}>
            {WEEK_DAYS.map((weekday, index) => (
              <View
                key={weekday}
                style={[
                  styles.weekHeaderCell,
                  { width: cellSize, marginRight: index === 6 ? 0 : CELL_GAP },
                ]}
              >
                <Text style={styles.weekHeaderText}>{weekday}</Text>
              </View>
            ))}
          </View>

          {weeks.map((week, weekIndex) => (
            <View key={`week-${weekIndex}`} style={[styles.weekRow, { marginBottom: CELL_GAP }]}>
              {week.map((cell, dayIndex) => {
                const spacing = { width: cellSize, marginRight: dayIndex === 6 ? 0 : CELL_GAP };

                if (!cell) {
                  return <View key={`empty-${weekIndex}-${dayIndex}`} style={[styles.dayEmpty, spacing]} />;
                }

                const isHoliday = cell.holidays.length > 0;
                return (
                  <TouchableOpacity
                    key={cell.iso}
                    activeOpacity={0.85}
                    onPress={() => openDayEvents(cell)}
                    style={[
                      styles.dayCell,
                      spacing,
                      { minHeight: cellSize },
                      isHoliday && styles.dayCellHoliday,
                      cell.isToday && styles.dayCellToday,
                    ]}
                  >
                    <View style={styles.dayNumberWrap}>
                      <Text style={[styles.dayNumber, cell.isToday && styles.dayNumberToday]}>{cell.day}</Text>
                    </View>
                    {isHoliday ? (
                      <View style={styles.holidayChip}>
                        <Text style={styles.holidayChipText} numberOfLines={1}>
                          {cell.holidays[0]}
                        </Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.legendCard}>
        <Text style={styles.legendTitle}>Leyenda del calendario</Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={styles.legendNormal} />
            <Text style={styles.legendLabel}>Días normales</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.legendToday} />
            <Text style={styles.legendLabel}>Día actual</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.legendHoliday} />
            <Text style={styles.legendLabel}>Días festivos</Text>
          </View>
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeDayEvents}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <LinearGradient colors={gradients.brand} style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedDay ? `Eventos del ${formatDate(selectedDay.iso)}` : "Eventos del día"}
              </Text>
              <TouchableOpacity onPress={closeDayEvents} hitSlop={8}>
                <Ionicons name="close" size={22} color="#fff" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.modalBody} contentContainerStyle={styles.modalBodyContent}>
              {selectedDay?.holidays?.length ? (
                selectedDay.holidays.map((eventName, index) => (
                  <View key={`${selectedDay.iso}-${eventName}-${index}`} style={styles.eventCard}>
                    <Text style={styles.eventName}>{eventName}</Text>
                    <Text style={styles.eventType}>Tipo: Festivo oficial</Text>
                    <Text style={styles.eventDescription}>
                      Descripción: Día festivo registrado en el calendario escolar.
                    </Text>
                  </View>
                ))
              ) : (
                <View style={styles.emptyEventCard}>
                  <Text style={styles.emptyEventTitle}>Sin eventos para este día</Text>
                  <Text style={styles.emptyEventText}>
                    Este día no tiene festivos ni eventos marcados.
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity onPress={closeDayEvents} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#E2E8F0",
  },
  pageContent: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: PAGE_PADDING,
    paddingBottom: 18,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E2E8F0",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  header: {
    padding: 12,
  },
  headerTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    marginLeft: 8,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  ctrlBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(37,31,130,0.6)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  ctrlTxt: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginHorizontal: 1,
  },
  monthBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  monthTxt: {
    color: colors.primaryDark,
    fontWeight: "800",
    fontSize: 14,
  },
  content: {
    padding: CONTENT_PADDING,
  },
  weekHeaderRow: {
    flexDirection: "row",
  },
  weekHeaderCell: {
    backgroundColor: "#E5E7EB",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  weekHeaderText: {
    color: colors.primaryDark,
    fontWeight: "800",
  },
  weekRow: {
    flexDirection: "row",
  },
  dayEmpty: {
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
  },
  dayCell: {
    borderWidth: 1,
    borderColor: "#C7D2FE",
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 3,
    backgroundColor: "#FFFFFF",
  },
  dayCellHoliday: {
    backgroundColor: "#FFF1F2",
    borderColor: "#FECACA",
  },
  dayCellToday: {
    borderColor: "#6366F1",
    borderWidth: 2,
  },
  dayNumberWrap: {
    alignItems: "center",
    marginBottom: 4,
  },
  dayNumber: {
    color: "#1F2937",
    fontWeight: "700",
    fontSize: 15,
  },
  dayNumberToday: {
    backgroundColor: "#6366F1",
    color: "#FFFFFF",
    width: 26,
    height: 26,
    textAlign: "center",
    textAlignVertical: "center",
    borderRadius: 13,
    overflow: "hidden",
  },
  holidayChip: {
    backgroundColor: "#FEE2E2",
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  holidayChipText: {
    color: "#DC2626",
    fontSize: 9.5,
  },
  legendCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 1.5,
  },
  legendTitle: {
    color: colors.primaryDark,
    fontWeight: "800",
    fontSize: 13,
    marginBottom: 10,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 140,
  },
  legendLabel: {
    marginLeft: 8,
    color: "#1F2937",
  },
  legendNormal: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#6366F1",
    backgroundColor: "#FFFFFF",
  },
  legendToday: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#6366F1",
    backgroundColor: "#EEF2FF",
  },
  legendHoliday: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FFF1F2",
  },
  errorText: {
    marginTop: 10,
    color: colors.danger,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
  },
  modalCard: {
    width: "100%",
    maxWidth: 430,
    maxHeight: "78%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
  },
  modalHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    flex: 1,
    marginRight: 12,
  },
  modalBody: {
    maxHeight: 360,
  },
  modalBodyContent: {
    padding: 14,
    gap: 10,
  },
  eventCard: {
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    borderRadius: 10,
    padding: 10,
  },
  eventName: {
    color: colors.primaryDark,
    fontWeight: "800",
    marginBottom: 4,
  },
  eventType: {
    color: "#334155",
    fontSize: 13,
    marginBottom: 2,
  },
  eventDescription: {
    color: "#475569",
    fontSize: 13,
    lineHeight: 18,
  },
  emptyEventCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 12,
  },
  emptyEventTitle: {
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 4,
  },
  emptyEventText: {
    color: "#475569",
  },
  modalFooter: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  closeBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 10,
  },
  closeBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
