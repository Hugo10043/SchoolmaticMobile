import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { API_ENDPOINTS } from "../config/api";
import { useAuth } from "../context/AuthContext";
import { requestJson, withAuth } from "../services/apiClient";
import { colors } from "../styles/theme";
import { trimestres } from "../utils/options";

const chartColors = [
  "#F472B6",
  "#60A5FA",
  "#FBBF24",
  "#4FD1C5",
  "#A78BFA",
  "#FB923C",
  "#34D399",
  "#F87171",
  "#22D3EE",
  "#818CF8",
];

const getGradeBadgeColor = (value) => {
  const grade = Number(value);
  if (grade >= 9) return "#059669";
  if (grade >= 7) return "#16A34A";
  if (grade >= 5) return "#F59E0B";
  return "#EF4444";
};

function ChartLegend({ materias }) {
  return (
    <View style={styles.legendWrap}>
      {materias.map((m, i) => (
        <View key={m} style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: chartColors[i % chartColors.length] }]} />
          <Text style={styles.legendText}>{m}</Text>
        </View>
      ))}
    </View>
  );
}

function GroupedBarChart({ courses, materias, selectedBar, onBarPress }) {
  const maxY = 10;
  const chartHeight = 220;
  const courseBlockWidth = 120;
  const barWidth = Math.max(8, Math.floor((courseBlockWidth - 20) / Math.max(1, materias.length)));

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
      <View style={styles.chartContainer}>
        <View style={styles.yAxisLabels}>
          {[10, 8, 6, 4, 2, 0].map((v) => (
            <Text key={v} style={styles.yAxisText}>
              {v}
            </Text>
          ))}
        </View>

        <View style={styles.chartPlot}>
          {[0, 2, 4, 6, 8, 10].map((v) => (
            <View key={v} style={[styles.gridLine, { bottom: (v / maxY) * chartHeight }]} />
          ))}

          <View style={styles.groupsRow}>
            {courses.map((course) => {
              const key = `${course.tipo} ${course.curso} ${course.clase}`;
              return (
                <View key={key} style={[styles.courseGroup, { width: courseBlockWidth }]}>
                  <View style={styles.barsRow}>
                    {materias.map((m, i) => {
                      const value = Number(course.materias?.[m] ?? 0);
                      const height = Math.max(2, (value / maxY) * chartHeight);
                      const isSelected =
                        selectedBar &&
                        selectedBar.courseKey === key &&
                        selectedBar.materia === m;

                      return (
                        <View
                          key={`${key}-${m}`}
                          style={[styles.barCol, isSelected && styles.barColActive]}
                        >
                          <Pressable
                            onPress={() =>
                              onBarPress({
                                courseKey: key,
                                materia: m,
                                value,
                              })
                            }
                            style={styles.barPressable}
                          >
                            {isSelected ? (
                              <View style={styles.barTooltip}>
                                <Text style={styles.barTooltipTitle}>{key}</Text>
                                <View style={styles.tooltipRow}>
                                  <View
                                    style={[
                                      styles.tooltipDot,
                                      { backgroundColor: chartColors[i % chartColors.length] },
                                    ]}
                                  />
                                  <Text style={styles.barTooltipText}>
                                    {m}: {value.toFixed(2)}
                                  </Text>
                                </View>
                              </View>
                            ) : null}

                            <View
                              style={{
                                width: barWidth,
                                height,
                                backgroundColor: chartColors[i % chartColors.length],
                                borderTopLeftRadius: 4,
                                borderTopRightRadius: 4,
                              }}
                            />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                  <Text style={styles.courseLabel} numberOfLines={2}>
                    {key}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

export default function SummaryScreen() {
  const { session } = useAuth();
  const rol = session?.rol;
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [trimestre, setTrimestre] = useState("1");
  const [filtroCurso, setFiltroCurso] = useState("");
  const [selectedBar, setSelectedBar] = useState(null);

  const loadResumen = async () => {
    setLoading(true);
    try {
      const url = `${API_ENDPOINTS.notas}?resumen=medias&trimestre=${trimestre}`;
      const res = await requestJson(url, { headers: withAuth(session.token) });
      setData(Array.isArray(res) ? res : []);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumen();
  }, [trimestre]);

  useEffect(() => {
    setSelectedBar(null);
  }, [trimestre, filtroCurso, data]);

  const filtered = filtroCurso
    ? data.filter((d) => `${d.tipo} ${d.curso} ${d.clase}`.toLowerCase().includes(filtroCurso.toLowerCase()))
    : data;

  const cursosDisponibles = useMemo(() => {
    const uniques = Array.from(new Set(data.map((d) => `${d.tipo} ${d.curso} ${d.clase}`)));
    return uniques.sort((a, b) => a.localeCompare(b, "es"));
  }, [data]);

  const materias = useMemo(() => {
    const set = new Set();
    filtered.forEach((c) => Object.keys(c.materias || {}).forEach((m) => set.add(m)));
    return Array.from(set);
  }, [filtered]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.page}>
      <Text style={styles.title}>{rol === "profesor" ? "Resumen de mi materia" : "Gráfico de Medias"}</Text>

      <Text style={styles.label}>Trimestre</Text>
      <View style={styles.pickerWrap}>
        <Picker
          selectedValue={trimestre}
          onValueChange={setTrimestre}
          dropdownIconColor={colors.primaryDark}
          style={styles.picker}
          itemStyle={styles.pickerItem}
        >
          {trimestres.map((t) => (
            <Picker.Item key={t.value} label={t.label} value={t.value} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Curso</Text>
      <View style={styles.pickerWrap}>
        <Picker
          selectedValue={filtroCurso}
          onValueChange={setFiltroCurso}
          dropdownIconColor={colors.primaryDark}
          style={styles.picker}
          itemStyle={styles.pickerItem}
        >
          <Picker.Item label="Todos los cursos" value="" />
          {cursosDisponibles.map((curso) => (
            <Picker.Item key={curso} label={curso} value={curso} />
          ))}
        </Picker>
      </View>

      {filtered.length === 0 ? (
        <Text style={styles.empty}>No hay datos disponibles.</Text>
      ) : (
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Medias de Notas - Trimestre {trimestre}</Text>
          <ChartLegend materias={materias} />
          <GroupedBarChart
            courses={filtered}
            materias={materias}
            selectedBar={selectedBar}
            onBarPress={(bar) =>
              setSelectedBar((current) =>
                current?.courseKey === bar.courseKey && current?.materia === bar.materia ? null : bar
              )
            }
          />
        </View>
      )}

      <Text style={styles.detailTitle}>Detalle por Cursos</Text>
      {filtered.map((curso, idx) => (
        <View key={`${curso.tipo}-${curso.curso}-${curso.clase}-${idx}`} style={styles.courseCard}>
          <Text style={styles.courseTitle}>
            {curso.tipo} {curso.curso} {curso.clase}
          </Text>

          {Object.entries(curso.materias || {}).map(([materia, media]) => (
            <View key={materia} style={styles.row}>
              <Text style={styles.rowLabel}>{materia}</Text>
              <Text style={[styles.rowValue, { backgroundColor: getGradeBadgeColor(media) }]}>
                {Number(media).toFixed(2)}
              </Text>
            </View>
          ))}

          {rol === "admin" && (
            <View style={styles.avgWrap}>
              <Text style={styles.avgLabel}>Media General:</Text>
              <Text style={styles.avgValue}>
                {(
                  Object.values(curso.materias || {}).reduce((sum, value) => sum + Number(value || 0), 0) /
                  Math.max(1, Object.keys(curso.materias || {}).length)
                ).toFixed(2)}
              </Text>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 26, fontWeight: "800", marginBottom: 10 },
  label: { fontWeight: "700", color: colors.text, marginBottom: 4 },
  pickerWrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fff",
    minHeight: 50,
    justifyContent: "center",
    marginBottom: 8,
  },
  picker: {
    height: Platform.OS === "android" ? 50 : 200,
  },
  pickerItem: {
    fontSize: 15,
    color: colors.text,
  },
  empty: { color: colors.muted, textAlign: "center", marginTop: 14 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 12 },
  chartTitle: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "800",
    color: colors.primaryDark,
    marginBottom: 8,
  },
  legendWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", marginRight: 10 },
  legendColor: { width: 10, height: 10, borderRadius: 3, marginRight: 6 },
  legendText: { color: colors.muted, fontSize: 12 },
  chartContainer: { flexDirection: "row", alignItems: "flex-end" },
  yAxisLabels: { height: 220, justifyContent: "space-between", marginRight: 8, paddingBottom: 20 },
  yAxisText: { color: colors.muted, fontSize: 11 },
  chartPlot: { position: "relative", minHeight: 250, paddingTop: 6, paddingBottom: 30, overflow: "visible" },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  groupsRow: { flexDirection: "row", alignItems: "flex-end", minHeight: 220, overflow: "visible" },
  courseGroup: { marginRight: 8, alignItems: "center" },
  barsRow: { height: 220, flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 4, overflow: "visible" },
  barCol: { justifyContent: "flex-end", alignItems: "center", marginHorizontal: 1, height: 220, overflow: "visible" },
  barColActive: { zIndex: 100, elevation: 12 },
  barPressable: { alignItems: "center", justifyContent: "flex-end", height: 220, position: "relative" },
  barTooltip: {
    position: "absolute",
    top: 4,
    left: -20,
    backgroundColor: "#1F1F1F",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    minWidth: 110,
    zIndex: 20,
    elevation: 8,
  },
  barTooltipTitle: { color: "#fff", fontWeight: "700", marginBottom: 4, fontSize: 12 },
  tooltipRow: { flexDirection: "row", alignItems: "center" },
  tooltipDot: { width: 10, height: 10, marginRight: 5, borderWidth: 1, borderColor: "#fff" },
  barTooltipText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  courseLabel: { marginTop: 8, fontSize: 11, color: colors.text, textAlign: "center", width: 108 },
  detailTitle: { fontWeight: "800", color: colors.primaryDark, fontSize: 20, marginBottom: 8 },
  courseCard: { backgroundColor: colors.card, borderRadius: 12, padding: 12, marginBottom: 8 },
  courseTitle: {
    fontWeight: "800",
    color: colors.primaryDark,
    marginBottom: 10,
    fontSize: 19,
    borderBottomWidth: 2,
    borderBottomColor: "#DBEAFE",
    paddingBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  rowLabel: { color: "#1F2937", fontWeight: "600", fontSize: 15 },
  rowValue: {
    color: "#fff",
    fontWeight: "800",
    minWidth: 64,
    textAlign: "center",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: "hidden",
  },
  avgWrap: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: "#DBEAFE",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  avgLabel: { color: "#1F2937", fontWeight: "800", fontSize: 18 },
  avgValue: { color: "#1D4ED8", fontWeight: "800", fontSize: 18 },
});
