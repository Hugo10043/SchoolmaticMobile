import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { API_ENDPOINTS } from "../config/api";
import ScreenScrollView from "../components/ScreenScrollView";
import { useAppAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { requestJson, withAuth } from "../services/apiClient";
import { colors } from "../styles/theme";

function getColor(nota) {
  if (nota >= 9) return "#16A34A";
  if (nota >= 7) return "#2563EB";
  if (nota >= 5) return "#D97706";
  return "#DC2626";
}

export default function ReportCardScreen() {
  const { session } = useAuth();
  const showAlert = useAppAlert();
  const [loading, setLoading] = useState(true);
  const [datos, setDatos] = useState(null);
  const [notas, setNotas] = useState([]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const data = await requestJson(API_ENDPOINTS.notas, {
          headers: withAuth(session.token),
        });
        setDatos(data);

        const materias = {};
        (data.notas || []).forEach((item) => {
          if (!materias[item.materia]) {
            materias[item.materia] = { materia: item.materia, q1: null, q2: null, q3: null };
          }
          const quarterKey = `q${item.trimestre}`;
          materias[item.materia][quarterKey] = Number(item.nota);
        });
        setNotas(Object.values(materias));
      } catch (error) {
        showAlert("Error", error.message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const promedios = useMemo(() => {
    const out = { q1: 0, q2: 0, q3: 0 };
    const count = { q1: 0, q2: 0, q3: 0 };
    notas.forEach((m) => {
      ["q1", "q2", "q3"].forEach((q) => {
        if (m[q] !== null) {
          out[q] += m[q];
          count[q] += 1;
        }
      });
    });
    ["q1", "q2", "q3"].forEach((q) => {
      out[q] = count[q] ? out[q] / count[q] : 0;
    });
    return out;
  }, [notas]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScreenScrollView style={styles.page}>
      <Text style={styles.title}>Boletin de Calificaciones</Text>
      {datos?.alumno ? (
        <Text style={styles.meta}>
          {datos.alumno.nombre} {datos.alumno.apellidos} - {datos.alumno.curso} {datos.alumno.tipo}{" "}
          {datos.alumno.clase}
        </Text>
      ) : null}

      <View style={styles.avgRow}>
        {["q1", "q2", "q3"].map((q) => (
          <View key={q} style={styles.avgBox}>
            <Text style={styles.avgLabel}>{q.toUpperCase()}</Text>
            <Text style={[styles.avgValue, { color: getColor(promedios[q]) }]}>
              {promedios[q].toFixed(1)}
            </Text>
          </View>
        ))}
      </View>

      {notas.map((m) => {
        const values = [m.q1, m.q2, m.q3].filter((v) => v !== null);
        const media = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
        return (
          <View key={m.materia} style={styles.subject}>
            <Text style={styles.subjectTitle}>{m.materia}</Text>
            <Text style={styles.subjectMeta}>T1: {m.q1 ?? "-"} | T2: {m.q2 ?? "-"} | T3: {m.q3 ?? "-"}</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressBar, { width: `${Math.max(0, media) * 10}%`, backgroundColor: getColor(media) }]} />
            </View>
            <Text style={[styles.mediaText, { color: getColor(media) }]}>Media: {media.toFixed(1)}</Text>
          </View>
        );
      })}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 23, fontWeight: "800", marginBottom: 8 },
  meta: { color: colors.muted, marginBottom: 10 },
  avgRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  avgBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
  },
  avgLabel: { color: colors.muted, fontWeight: "700" },
  avgValue: { fontWeight: "900", fontSize: 20 },
  subject: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  subjectTitle: { color: colors.text, fontWeight: "800", fontSize: 16 },
  subjectMeta: { color: colors.muted, marginTop: 4, marginBottom: 6 },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 5,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },
  progressBar: { height: "100%" },
  mediaText: { marginTop: 6, fontWeight: "700" },
});
