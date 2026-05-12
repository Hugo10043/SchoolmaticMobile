import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateField from "../components/DateField";
import ScreenScrollView from "../components/ScreenScrollView";
import SelectField from "../components/SelectField";
import { API_ENDPOINTS } from "../config/api";
import { useAppAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { requestJson, withAuth } from "../services/apiClient";
import { colors } from "../styles/theme";
import { clasesDisponibles, cursosPorTipo, tiposEstudio } from "../utils/options";

function TextInput(props) {
  return <RNTextInput placeholderTextColor={colors.muted} {...props} />;
}

export default function AttendanceScreen() {
  const { session } = useAuth();
  const showAlert = useAppAlert();
  const rol = session?.rol;
  const headers = useMemo(() => withAuth(session.token), [session.token]);

  const [loading, setLoading] = useState(true);
  const [clases, setClases] = useState([]);
  const [profesores, setProfesores] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [misAsistencias, setMisAsistencias] = useState([]);
  const [asistenciasPendientes, setAsistenciasPendientes] = useState({});
  const [comentarios, setComentarios] = useState({});

  const [filtros, setFiltros] = useState({
    id_profesor: "",
    tipo: "",
    curso: "",
    clase: "",
  });
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date().toISOString().slice(0, 10));

  const getAlumnoId = (alumno) => String(alumno?.id ?? alumno?.id_alumno ?? alumno?.alumno_id ?? "");

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        if (rol === "profesor") {
          const data = await requestJson(`${API_ENDPOINTS.asistencia}?clases`, { headers });
          setClases(data.clases || []);
        } else if (rol === "alumno") {
          const data = await requestJson(API_ENDPOINTS.asistencia, { headers });
          setMisAsistencias(data.asistencias || []);
        } else if (rol === "admin") {
          const data = await requestJson(`${API_ENDPOINTS.asistencia}?profesores`, { headers });
          setProfesores(data.profesores || []);
        }
      } catch (error) {
        showAlert("Error", error.message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [headers, rol]);

  const tiposProfesor = useMemo(
    () =>
      [...new Set(clases.map((c) => c.tipo_curso))]
        .filter(Boolean)
        .sort((a, b) => String(a).localeCompare(String(b), "es")),
    [clases]
  );

  const cursosProfesor = useMemo(() => {
    const tipo = filtros.tipo;
    if (!tipo) return [];
    return [...new Set(clases.filter((c) => c.tipo_curso === tipo).map((c) => c.curso))].sort((a, b) =>
      String(a).localeCompare(String(b), "es")
    );
  }, [clases, filtros.tipo]);

  const clasesProfesor = useMemo(() => {
    if (!filtros.tipo || !filtros.curso) return [];
    return [...new Set(
      clases
      .filter((c) => c.tipo_curso === filtros.tipo && c.curso === filtros.curso)
      .map((c) => c.clase)
    )].sort((a, b) => String(a).localeCompare(String(b), "es"));
  }, [clases, filtros.tipo, filtros.curso]);

  useEffect(() => {
    if (rol !== "profesor") return;

    if (tiposProfesor.length === 1 && !filtros.tipo) {
      setFiltros((prev) => ({ ...prev, tipo: tiposProfesor[0] }));
    }
  }, [filtros.tipo, rol, tiposProfesor]);

  useEffect(() => {
    if (rol !== "profesor" || !filtros.tipo) return;

    if (cursosProfesor.length === 1 && !filtros.curso) {
      setFiltros((prev) => ({ ...prev, curso: cursosProfesor[0] }));
    }
  }, [cursosProfesor, filtros.curso, filtros.tipo, rol]);

  useEffect(() => {
    if (rol !== "profesor" || !filtros.tipo || !filtros.curso) return;

    if (clasesProfesor.length === 1 && !filtros.clase) {
      setFiltros((prev) => ({ ...prev, clase: clasesProfesor[0] }));
    }
  }, [clasesProfesor, filtros.clase, filtros.curso, filtros.tipo, rol]);

  useEffect(() => {
    setAlumnos([]);
    setAsistenciasPendientes({});
  }, [filtros.tipo, filtros.curso, filtros.clase, fechaSeleccionada]);

  const cargarAlumnosProfesor = async () => {
    if (!filtros.tipo || !filtros.curso || !filtros.clase) return;
    try {
      const params = new URLSearchParams({
        tipo: filtros.tipo,
        curso: filtros.curso,
        clase: filtros.clase,
        fecha: fechaSeleccionada,
      });
      const data = await requestJson(`${API_ENDPOINTS.asistencia}?${params}`, { headers });
      const normalized = (data.alumnos || []).map((a) => ({ ...a, _alumnoId: getAlumnoId(a) }));
      setAlumnos(normalized);
      const prev = {};
      normalized.forEach((a) => {
        if (a.estado_existente && a._alumnoId) prev[a._alumnoId] = a.estado_existente;
      });
      setAsistenciasPendientes(prev);
    } catch (error) {
      showAlert("Error", error.message);
    }
  };

  const guardarAsistenciaProfesor = async () => {
    const ids = Object.keys(asistenciasPendientes);
    if (ids.length === 0) return showAlert("Validacion", "Marca al menos una asistencia");
    try {
      for (const alumnoId of ids) {
        const numericId = Number(alumnoId);
        const safeId = Number.isFinite(numericId) ? numericId : alumnoId;
        await requestJson(API_ENDPOINTS.asistencia, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({
            id: safeId,
            id_alumno: safeId,
            alumno_id: safeId,
            fecha: fechaSeleccionada,
            estado: asistenciasPendientes[alumnoId],
          }),
        });
      }
      showAlert("Exito", "Asistencias guardadas");
      setAsistenciasPendientes({});
      cargarAlumnosProfesor();
    } catch (error) {
      showAlert("Error", error.message);
    }
  };

  const justificarFalta = async (id) => {
    const comentario = (comentarios[id] || "").trim();
    if (comentario.length < 10) {
      return showAlert("Validacion", "La justificacion debe tener minimo 10 caracteres");
    }
    try {
      await requestJson(API_ENDPOINTS.asistencia, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ id, comentario }),
      });
      showAlert("Exito", "Justificacion enviada");
      const data = await requestJson(API_ENDPOINTS.asistencia, { headers });
      setMisAsistencias(data.asistencias || []);
    } catch (error) {
      showAlert("Error", error.message);
    }
  };

  const asignarClaseAdmin = async () => {
    if (!filtros.id_profesor || !filtros.tipo || !filtros.curso || !filtros.clase) {
      return showAlert("Validacion", "Completa todos los campos");
    }

    const debugPayload = {
      id_profesor: String(filtros.id_profesor),
      tipo_curso: filtros.tipo,
      curso: filtros.curso,
      clase: filtros.clase,
    };

    try {
      const response = await requestJson(API_ENDPOINTS.asistencia, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(debugPayload),
      });

      if (response?.error || response?.ok === false || response?.success === false) {
        throw new Error(response.error || response.mensaje || "No se pudo asignar la clase");
      }

      showAlert("Exito", "Clase asignada correctamente");
      setFiltros({ id_profesor: "", tipo: "", curso: "", clase: "" });
    } catch (error) {
      console.error("Error al asignar clase", {
        endpoint: API_ENDPOINTS.asistencia,
        payload: debugPayload,
        error: error?.message,
      });

      const detailLines = [
        `Profesor ID: ${debugPayload.id_profesor || "(vacio)"}`,
        `Tipo: ${debugPayload.tipo_curso || "(vacio)"}`,
        `Curso: ${debugPayload.curso || "(vacio)"}`,
        `Clase: ${debugPayload.clase || "(vacio)"}`,
      ];

      const explanation =
        error?.message === "Datos incompletos"
          ? `El backend ha respondido "Datos incompletos" aunque la app envio estos valores:\n\n${detailLines.join(
              "\n"
            )}\n\nEso indica que la API probablemente espera otros nombres de campo o un formato distinto.`
          : error.message;

      showAlert("Error", explanation);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (rol === "profesor") {
    return (
      <ScreenScrollView style={styles.page}>
        <Text style={styles.title}>Registro de Asistencia</Text>
        <View style={styles.box}>
          <DateField
            label="Fecha"
            value={fechaSeleccionada}
            onChange={setFechaSeleccionada}
            placeholder="Selecciona una fecha"
          />

          <SelectField
            label="Tipo de estudio"
            value={filtros.tipo}
            onChange={(tipo) => setFiltros((p) => ({ ...p, tipo, curso: "", clase: "" }))}
            options={tiposProfesor.map((t) => ({ label: t, value: t }))}
            placeholder="Tipo de estudio"
          />
          <SelectField
            label="Curso"
            value={filtros.curso}
            onChange={(curso) => setFiltros((p) => ({ ...p, curso, clase: "" }))}
            options={cursosProfesor.map((c) => ({ label: c, value: c }))}
            placeholder="Curso"
          />
          <SelectField
            label="Clase"
            value={filtros.clase}
            onChange={(clase) => setFiltros((p) => ({ ...p, clase }))}
            options={clasesProfesor.map((c) => ({ label: c, value: c }))}
            placeholder="Clase"
          />

          <TouchableOpacity style={styles.button} onPress={cargarAlumnosProfesor}>
            <Text style={styles.buttonText}>Cargar alumnos</Text>
          </TouchableOpacity>
        </View>

        {alumnos.map((alumno, index) => (
          <View key={alumno._alumnoId || `${alumno.dni || "alumno"}-${index}`} style={styles.item}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                {alumno.nombre} {alumno.apellidos}
              </Text>
              <Text style={styles.meta}>{alumno.dni}</Text>
              {alumno.estado_existente === "Justificada" && alumno.comentario ? (
                <View style={styles.commentBox}>
                  <Text style={styles.commentLabel}>Motivo</Text>
                  <Text style={styles.commentText}>{alumno.comentario}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.statesRow}>
              {["Presente", "Ausente", "Justificada"].map((estado) => (
                <TouchableOpacity
                  key={estado}
                  onPress={() => setAsistenciasPendientes((p) => ({ ...p, [alumno._alumnoId]: estado }))}
                  style={[
                    styles.stateButton,
                    asistenciasPendientes[alumno._alumnoId] === estado && styles.stateActive,
                  ]}
                >
                  <Text style={styles.stateText}>{estado[0]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {alumnos.length > 0 && (
          <TouchableOpacity style={styles.button} onPress={guardarAsistenciaProfesor}>
            <Text style={styles.buttonText}>Guardar asistencias</Text>
          </TouchableOpacity>
        )}
      </ScreenScrollView>
    );
  }

  if (rol === "alumno") {
    const faltas = misAsistencias.filter((a) => a.estado !== "Presente");
    return (
      <ScreenScrollView style={styles.page}>
        <Text style={styles.title}>Mis Faltas de Asistencia</Text>
        {faltas.length === 0 ? <Text style={styles.empty}>No tienes faltas.</Text> : null}
        {faltas.map((asistencia) => (
          <View key={`${asistencia.id}-${asistencia.fecha}`} style={styles.box}>
            <Text style={styles.name}>
              {new Date(asistencia.fecha).toLocaleDateString("es-ES")} - {asistencia.estado}
            </Text>
            {asistencia.comentario ? (
              <Text style={styles.meta}>Justificacion: {asistencia.comentario}</Text>
            ) : (
              <>
                <TextInput
                  style={[styles.input, { marginTop: 8 }]}
                  placeholder="Escribe tu justificacion"
                  multiline
                  value={comentarios[asistencia.id] || ""}
                  onChangeText={(txt) => setComentarios((p) => ({ ...p, [asistencia.id]: txt }))}
                />
                <TouchableOpacity style={styles.button} onPress={() => justificarFalta(asistencia.id)}>
                  <Text style={styles.buttonText}>Enviar justificacion</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        ))}
      </ScreenScrollView>
    );
  }

  return (
    <ScreenScrollView style={styles.page}>
      <Text style={styles.title}>Asignar Clase a Profesor</Text>
      <View style={styles.box}>
        <SelectField
          label="Profesor"
          value={filtros.id_profesor}
          onChange={(id_profesor) => setFiltros((p) => ({ ...p, id_profesor }))}
          options={profesores
            .map((p) => ({ label: `${p.nombre} ${p.apellidos}`, value: String(p.id) }))
            .sort((a, b) => a.label.localeCompare(b.label, "es"))}
          placeholder="Selecciona un profesor"
        />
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
          options={(cursosPorTipo[filtros.tipo] || []).map((c) => ({ label: c, value: c }))}
          placeholder="Curso"
        />
        <SelectField
          label="Clase"
          value={filtros.clase}
          onChange={(clase) => setFiltros((p) => ({ ...p, clase }))}
          options={clasesDisponibles.map((c) => ({ label: c, value: c }))}
          placeholder="Clase"
        />
        <TouchableOpacity style={styles.button} onPress={asignarClaseAdmin}>
          <Text style={styles.buttonText}>Confirmar asignacion</Text>
        </TouchableOpacity>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontSize: 23, fontWeight: "800", marginBottom: 10 },
  box: { backgroundColor: colors.card, borderRadius: 14, padding: 12, marginBottom: 10 },
  item: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: "#fff",
  },
  label: { fontWeight: "600", color: colors.text, marginBottom: 5, marginTop: 2 },
  name: { fontSize: 16, fontWeight: "700", color: colors.text },
  meta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  commentBox: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  commentLabel: {
    color: "#92400E",
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 3,
    textTransform: "uppercase",
  },
  commentText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    marginTop: 10,
    backgroundColor: colors.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  statesRow: { flexDirection: "row", gap: 6 },
  stateButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  stateActive: { backgroundColor: "#DBEAFE", borderColor: colors.primary },
  stateText: { fontWeight: "700", color: colors.primaryDark, fontSize: 11 },
  empty: { color: colors.muted, textAlign: "center", marginTop: 14 },
});
