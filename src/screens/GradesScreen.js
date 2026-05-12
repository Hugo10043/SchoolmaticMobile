import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from "react-native";
import SelectField from "../components/SelectField";
import ScreenScrollView from "../components/ScreenScrollView";
import { API_ENDPOINTS } from "../config/api";
import { useAppAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { requestJson, withAuth } from "../services/apiClient";
import { colors } from "../styles/theme";
import { cursosPorTipo, tiposEstudio, trimestres } from "../utils/options";

function TextInput(props) {
  return <RNTextInput placeholderTextColor={colors.muted} {...props} />;
}

function normalizeGradeInput(value) {
  const sanitized = String(value ?? "")
    .replace(",", ".")
    .replace(/[^0-9.]/g, "");

  const firstDotIndex = sanitized.indexOf(".");
  if (firstDotIndex === -1) {
    return sanitized;
  }

  return (
    sanitized.slice(0, firstDotIndex + 1) +
    sanitized
      .slice(firstDotIndex + 1)
      .replace(/\./g, "")
  );
}

function formatGradeOnBlur(value) {
  const normalized = normalizeGradeInput(value);
  if (!normalized || normalized === ".") return "";

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return "";

  const clamped = Math.min(10, Math.max(0, parsed));
  return Number.isInteger(clamped) ? String(clamped) : clamped.toFixed(2).replace(/\.?0+$/, "");
}

export default function GradesScreen() {
  const { session } = useAuth();
  const showAlert = useAppAlert();
  const [clases, setClases] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [materia, setMateria] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filtros, setFiltros] = useState({
    tipo: "",
    curso: "",
    clase: "",
    trimestre: "1",
  });
  const [notas, setNotas] = useState({});

  const headers = useMemo(() => withAuth(session.token), [session.token]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const [materiaData, clasesData] = await Promise.all([
          requestJson(`${API_ENDPOINTS.notas}?materia`, { headers }),
          requestJson(`${API_ENDPOINTS.notas}?clases`, { headers }),
        ]);
        setMateria(materiaData.materia || "");
        setClases(clasesData.clases || []);
      } catch (error) {
        showAlert("Error", error.message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [headers]);

  const cursosOptions = useMemo(() => {
    if (!filtros.tipo) return [];
    const fromApi = [...new Set(clases.filter((c) => c.tipo_curso === filtros.tipo).map((c) => c.curso))].sort(
      (a, b) => String(a).localeCompare(String(b), "es")
    );
    return (fromApi.length ? fromApi : cursosPorTipo[filtros.tipo] || []).map((c) => ({ label: c, value: c }));
  }, [clases, filtros.tipo]);

  const clasesOptions = useMemo(() => {
    if (!filtros.tipo || !filtros.curso) return [];
    const fromApi = [
      ...new Set(
        clases
          .filter((c) => c.tipo_curso === filtros.tipo && c.curso === filtros.curso)
          .map((c) => c.clase)
      ),
    ].sort((a, b) => String(a).localeCompare(String(b), "es"));
    return fromApi.map((c) => ({ label: c, value: c }));
  }, [clases, filtros.tipo, filtros.curso]);

  const loadAlumnos = async () => {
    if (!filtros.tipo || !filtros.curso || !filtros.clase) return;
    try {
      const params = new URLSearchParams(filtros);
      const data = await requestJson(`${API_ENDPOINTS.notas}?${params}`, { headers });
      const list = data.alumnos || [];
      setAlumnos(list);
      const initNotas = {};
      list.forEach((a) => {
        initNotas[a.id] = a.nota?.toString() || "";
      });
      setNotas(initNotas);
    } catch (error) {
      showAlert("Error", error.message);
    }
  };

  const saveNotas = async () => {
    setSaving(true);
    try {
      const payload = Object.entries(notas)
        .filter(([, value]) => value !== "")
        .map(([id_alumno, value]) => ({ id_alumno: Number(id_alumno), nota: Number(value) }));

      await requestJson(API_ENDPOINTS.notas, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ trimestre: filtros.trimestre, notas: payload }),
      });
      showAlert("Exito", "Notas guardadas");
      loadAlumnos();
    } catch (error) {
      showAlert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScreenScrollView style={styles.page}>
      <Text style={styles.title}>Registro de Calificaciones</Text>
      <Text style={styles.badge}>Materia: {materia || "No disponible"}</Text>

      <View style={styles.box}>
        <SelectField
          label="Tipo de estudio"
          value={filtros.tipo}
          onChange={(tipo) => setFiltros((p) => ({ ...p, tipo, curso: "", clase: "" }))}
          options={tiposEstudio.map((t) => ({ label: t, value: t }))}
          placeholder="Tipo de estudio"
        />
        <SelectField
          label="Curso"
          value={filtros.curso}
          onChange={(curso) => setFiltros((p) => ({ ...p, curso, clase: "" }))}
          options={cursosOptions}
          placeholder="Curso"
        />
        <SelectField
          label="Clase"
          value={filtros.clase}
          onChange={(clase) => setFiltros((p) => ({ ...p, clase }))}
          options={clasesOptions}
          placeholder="Clase"
        />
        <SelectField
          label="Trimestre"
          value={filtros.trimestre}
          onChange={(trimestre) => setFiltros((p) => ({ ...p, trimestre }))}
          options={trimestres}
          placeholder="Trimestre"
        />
        <TouchableOpacity style={styles.button} onPress={loadAlumnos}>
          <Text style={styles.buttonText}>Cargar alumnos</Text>
        </TouchableOpacity>
      </View>

      {alumnos.map((a) => (
        <View key={a.id} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>
              {a.nombre} {a.apellidos}
            </Text>
            <Text style={styles.meta}>{a.dni}</Text>
          </View>
          <TextInput
            style={styles.noteInput}
            keyboardType="decimal-pad"
            value={notas[a.id] || ""}
            placeholder="0-10"
            onChangeText={(value) =>
              setNotas((prev) => ({ ...prev, [a.id]: normalizeGradeInput(value) }))
            }
            onBlur={() =>
              setNotas((prev) => ({
                ...prev,
                [a.id]: formatGradeOnBlur(prev[a.id]),
              }))
            }
          />
        </View>
      ))}

      {alumnos.length > 0 && (
        <TouchableOpacity style={styles.button} onPress={saveNotas} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? "Guardando..." : "Guardar notas"}</Text>
        </TouchableOpacity>
      )}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 23, fontWeight: "800", marginBottom: 10 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#E0E7FF",
    color: colors.primaryDark,
    fontWeight: "700",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  box: { backgroundColor: colors.card, borderRadius: 14, padding: 12, marginBottom: 10 },
  row: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: { fontWeight: "600", color: colors.text, marginBottom: 5, marginTop: 2 },
  noteInput: {
    width: 80,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    textAlign: "center",
    backgroundColor: "#fff",
  },
  button: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  name: { fontSize: 15, fontWeight: "700", color: colors.text },
  meta: { color: colors.muted, fontSize: 12, marginTop: 3 },
});
