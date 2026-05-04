import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";
import { API_ENDPOINTS } from "../config/api";
import { useAuth } from "../context/AuthContext";
import { requestJson, withAuth } from "../services/apiClient";
import { colors, gradients } from "../styles/theme";
import { pickImageFromLibrary } from "../utils/imagePicker";
import { clasesDisponibles, cursosPorTipo, tiposEstudio } from "../utils/options";
import { validatePhone } from "../utils/validators";

function TextInput(props) {
  return <RNTextInput placeholderTextColor={colors.muted} {...props} />;
}

const UPLOADS_BASE = "https://hugobr.alumnosatlantida.es/backend/uploads";

const initialStudent = {
  id: "",
  nombre: "",
  apellidos: "",
  telefono: "",
  dni: "",
  tipo: "",
  curso: "",
  clase: "",
  usuario: "",
  password: "",
  foto: "",
  fotoPreview: "",
  fotoFile: null,
};

function PickerField({ label, value, onChange, options, placeholder = "Selecciona una opción" }) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerWrap}>
        <Picker
          selectedValue={value}
          onValueChange={onChange}
          dropdownIconColor={colors.primaryDark}
          style={styles.picker}
          itemStyle={styles.pickerItem}
        >
          <Picker.Item label={placeholder} value="" />
          {options.map((o) => (
            <Picker.Item key={o.value} label={o.label} value={o.value} />
          ))}
        </Picker>
      </View>
    </View>
  );
}

function AvatarPreview({ uri, size = "small" }) {
  const avatarStyle = size === "big" ? styles.avatarBig : styles.avatar;
  if (!uri) {
    return (
      <View style={[avatarStyle, styles.avatarPlaceholder]}>
        <Text style={styles.avatarPlaceholderText}>Sin foto</Text>
      </View>
    );
  }
  return <Image source={{ uri }} style={avatarStyle} />;
}

function StudentCard({ alumno, onEdit }) {
  const photoUri = alumno.foto ? `${UPLOADS_BASE}/${alumno.foto}` : "";

  return (
    <View style={styles.card}>
      <AvatarPreview uri={photoUri} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {alumno.nombre} {alumno.apellidos}
        </Text>
        <Text style={styles.meta}>{alumno.dni}</Text>
        <Text style={styles.meta}>
          {alumno.tipo} {alumno.curso} - {alumno.clase}
        </Text>
      </View>
      <TouchableOpacity style={styles.smallButton} onPress={() => onEdit(alumno)}>
        <Text style={styles.smallButtonText}>Editar</Text>
      </TouchableOpacity>
    </View>
  );
}

function AdminFormModal({
  visible,
  onClose,
  title,
  form,
  setForm,
  onSubmit,
  saving,
  isEdit,
  onPickPhoto,
}) {
  const cursos = form.tipo ? cursosPorTipo[form.tipo] || [] : [];
  const photoUri = form.fotoPreview || (form.foto ? `${UPLOADS_BASE}/${form.foto}` : "");

  return (
    <Modal visible={visible} animationType="slide">
      <ScrollView style={styles.modalPage}>
        <LinearGradient colors={gradients.brand} style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
        </LinearGradient>

        <View style={styles.modalBody}>
          <Text style={styles.label}>Foto</Text>
          <AvatarPreview uri={photoUri} size="big" />
          <TouchableOpacity style={styles.secondaryButton} onPress={onPickPhoto}>
            <Text style={styles.secondaryText}>Cambiar foto</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={form.nombre}
            onChangeText={(nombre) => setForm((p) => ({ ...p, nombre }))}
          />

          <Text style={styles.label}>Apellidos</Text>
          <TextInput
            style={styles.input}
            value={form.apellidos}
            onChangeText={(apellidos) => setForm((p) => ({ ...p, apellidos }))}
          />

          <Text style={styles.label}>Teléfono</Text>
          <TextInput
            style={styles.input}
            keyboardType="phone-pad"
            value={form.telefono}
            onChangeText={(telefono) => setForm((p) => ({ ...p, telefono }))}
          />

          <Text style={styles.label}>DNI</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="characters"
            value={form.dni}
            onChangeText={(dni) => setForm((p) => ({ ...p, dni }))}
          />

          <PickerField
            label="Tipo de estudio"
            value={form.tipo}
            onChange={(tipo) => setForm((p) => ({ ...p, tipo, curso: "", clase: "" }))}
            options={tiposEstudio.map((t) => ({ label: t, value: t }))}
            placeholder="Tipo de estudio"
          />

          <PickerField
            label="Curso"
            value={form.curso}
            onChange={(curso) => setForm((p) => ({ ...p, curso, clase: "" }))}
            options={cursos.map((c) => ({ label: c, value: c }))}
            placeholder="Curso"
          />

          <PickerField
            label="Clase"
            value={form.clase}
            onChange={(clase) => setForm((p) => ({ ...p, clase }))}
            options={clasesDisponibles.map((c) => ({ label: c, value: c }))}
            placeholder="Clase"
          />

          {!isEdit && (
            <>
              <Text style={styles.label}>Usuario</Text>
              <TextInput
                style={styles.input}
                autoCapitalize="none"
                value={form.usuario}
                onChangeText={(usuario) => setForm((p) => ({ ...p, usuario }))}
              />
            </>
          )}

          <Text style={styles.label}>{isEdit ? "Nueva contraseña (opcional)" : "Contraseña"}</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={form.password}
            onChangeText={(password) => setForm((p) => ({ ...p, password }))}
          />

          <TouchableOpacity onPress={onSubmit} disabled={saving}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
              <Text style={styles.buttonText}>
                {saving ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear alumno"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Modal>
  );
}

export default function StudentsScreen() {
  const { session } = useAuth();
  const headers = useMemo(() => withAuth(session.token), [session.token]);
  const isAdmin = session?.rol === "admin";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alumnos, setAlumnos] = useState([]);
  const [perfil, setPerfil] = useState(null);
  const [filtros, setFiltros] = useState({ nombre: "", apellidos: "", tipo: "", curso: "", clase: "" });
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(initialStudent);

  const fetchAlumnos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (isAdmin) {
        params.set("page", "1");
        params.set("limit", "30");
        Object.entries(filtros).forEach(([k, v]) => v && params.set(k, v));
      }
      const url = isAdmin ? `${API_ENDPOINTS.alumnos}?${params.toString()}` : API_ENDPOINTS.alumnos;
      const data = await requestJson(url, { headers });
      const list = data?.datos || [];
      setAlumnos(list);
      if (!isAdmin && list[0]) {
        setPerfil({ ...list[0], password: "", fotoFile: null, fotoPreview: "" });
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumnos();
  }, []);

  const openCreate = () => {
    setEditing(false);
    setForm(initialStudent);
    setFormVisible(true);
  };

  const openEdit = (alumno) => {
    setEditing(true);
    setForm({
      id: String(alumno.id),
      nombre: alumno.nombre || "",
      apellidos: alumno.apellidos || "",
      telefono: String(alumno.telefono || ""),
      dni: alumno.dni || "",
      tipo: alumno.tipo || "",
      curso: alumno.curso || "",
      clase: alumno.clase || "",
      usuario: "",
      password: "",
      foto: alumno.foto || "",
      fotoPreview: "",
      fotoFile: null,
    });
    setFormVisible(true);
  };

  const handlePickAdminPhoto = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) return;
      setForm((prev) => ({ ...prev, fotoPreview: file.uri, fotoFile: file }));
    } catch (error) {
      Alert.alert("Foto", error.message);
    }
  };

  const handlePickProfilePhoto = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) return;
      setPerfil((prev) => ({ ...prev, fotoPreview: file.uri, fotoFile: file }));
    } catch (error) {
      Alert.alert("Foto", error.message);
    }
  };

  const validateAdminForm = () => {
    if (!form.nombre.trim() || !form.apellidos.trim()) return "Nombre y apellidos son obligatorios";
    if (!validatePhone(form.telefono)) return "Teléfono inválido (9 dígitos, empieza por 6, 7 o 9)";
    if (!form.dni.trim()) return "DNI obligatorio";
    if (!form.tipo || !form.curso || !form.clase) return "Tipo, curso y clase son obligatorios";
    if (!editing && !form.usuario.trim()) return "Usuario obligatorio para nuevo alumno";
    if (!editing && form.password.trim().length < 6) return "Contraseña mínima de 6 caracteres";
    if (editing && form.password && form.password.length > 0 && form.password.length < 6) {
      return "Si cambias la contraseña, mínimo 6 caracteres";
    }
    return null;
  };

  const submitAdminForm = async () => {
    const err = validateAdminForm();
    if (err) return Alert.alert("Validación", err);
    setSaving(true);
    try {
      const fd = new FormData();
      if (editing) fd.append("id", form.id);
      fd.append("nombre", form.nombre.trim());
      fd.append("apellidos", form.apellidos.trim());
      fd.append("telefono", form.telefono.trim());
      fd.append("dni", form.dni.trim().toUpperCase());
      fd.append("tipo", form.tipo);
      fd.append("curso", form.curso);
      fd.append("clase", form.clase);
      if (!editing) fd.append("usuario", form.usuario.trim());
      if (form.password.trim()) fd.append("password", form.password.trim());
      if (form.fotoFile?.uri) {
        fd.append("foto", {
          uri: form.fotoFile.uri,
          name: form.fotoFile.name,
          type: form.fotoFile.type,
        });
      }

      await requestJson(API_ENDPOINTS.alumnos, { method: "POST", headers, body: fd });
      setFormVisible(false);
      fetchAlumnos();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const updatePerfilAlumno = async () => {
    if (!perfil?.nombre?.trim() || !perfil?.apellidos?.trim()) {
      return Alert.alert("Validación", "Nombre y apellidos son obligatorios");
    }
    if (!validatePhone(perfil.telefono)) return Alert.alert("Validación", "Teléfono inválido");
    if (perfil.password && perfil.password.length > 0 && perfil.password.length < 6) {
      return Alert.alert("Validación", "Nueva contraseña mínima de 6 caracteres");
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("nombre", perfil.nombre.trim());
      fd.append("apellidos", perfil.apellidos.trim());
      fd.append("telefono", String(perfil.telefono).trim());
      if (perfil.password?.trim()) fd.append("password", perfil.password.trim());
      if (perfil.fotoFile?.uri) {
        fd.append("foto", {
          uri: perfil.fotoFile.uri,
          name: perfil.fotoFile.name,
          type: perfil.fotoFile.type,
        });
      }

      await requestJson(API_ENDPOINTS.alumnos, { method: "POST", headers, body: fd });
      Alert.alert("Éxito", "Perfil actualizado");
      setPerfil((prev) => ({ ...prev, password: "", fotoFile: null, fotoPreview: "" }));
      fetchAlumnos();
    } catch (error) {
      Alert.alert("Error", error.message);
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

  if (isAdmin) {
    const cursosFiltro = filtros.tipo ? cursosPorTipo[filtros.tipo] || [] : [];
    return (
      <ScrollView style={styles.page}>
        <LinearGradient colors={gradients.brand} style={styles.hero}>
          <Text style={styles.heroTitle}>Gestión de Alumnos</Text>
          <Text style={styles.heroSubtitle}>Alta, consulta y edición de datos</Text>
        </LinearGradient>

        <View style={styles.filterBox}>
          <Text style={styles.sectionTitle}>Filtros</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre"
            value={filtros.nombre}
            onChangeText={(nombre) => setFiltros((p) => ({ ...p, nombre }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Apellidos"
            value={filtros.apellidos}
            onChangeText={(apellidos) => setFiltros((p) => ({ ...p, apellidos }))}
          />
          <PickerField
            label="Tipo de estudio"
            value={filtros.tipo}
            onChange={(tipo) => setFiltros((p) => ({ ...p, tipo, curso: "", clase: "" }))}
            options={tiposEstudio.map((t) => ({ label: t, value: t }))}
            placeholder="Tipo de estudio"
          />
          <PickerField
            label="Curso"
            value={filtros.curso}
            onChange={(curso) => setFiltros((p) => ({ ...p, curso, clase: "" }))}
            options={cursosFiltro.map((c) => ({ label: c, value: c }))}
            placeholder="Curso"
          />
          <PickerField
            label="Clase"
            value={filtros.clase}
            onChange={(clase) => setFiltros((p) => ({ ...p, clase }))}
            options={clasesDisponibles.map((c) => ({ label: c, value: c }))}
            placeholder="Clase"
          />
          <TouchableOpacity onPress={fetchAlumnos}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
              <Text style={styles.buttonText}>Aplicar filtros</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={openCreate}>
            <Text style={styles.secondaryText}>Nuevo alumno</Text>
          </TouchableOpacity>
        </View>

        {alumnos.length === 0 ? (
          <Text style={styles.empty}>No hay alumnos para esos filtros.</Text>
        ) : (
          alumnos.map((alumno) => <StudentCard key={alumno.id} alumno={alumno} onEdit={openEdit} />)
        )}

        <AdminFormModal
          visible={formVisible}
          onClose={() => setFormVisible(false)}
          title={editing ? "Editar alumno" : "Nuevo alumno"}
          form={form}
          setForm={setForm}
          onSubmit={submitAdminForm}
          saving={saving}
          isEdit={editing}
          onPickPhoto={handlePickAdminPhoto}
        />
      </ScrollView>
    );
  }

  const profilePhotoUri = perfil?.fotoPreview || (perfil?.foto ? `${UPLOADS_BASE}/${perfil.foto}` : "");

  return (
    <ScrollView style={styles.page}>
      <LinearGradient colors={gradients.brand} style={styles.hero}>
        <Text style={styles.heroTitle}>Mi Perfil</Text>
        <Text style={styles.heroSubtitle}>Actualiza tus datos personales</Text>
      </LinearGradient>
      {perfil && (
        <View style={styles.filterBox}>
          <AvatarPreview uri={profilePhotoUri} size="big" />
          <TouchableOpacity style={styles.secondaryButton} onPress={handlePickProfilePhoto}>
            <Text style={styles.secondaryText}>Cambiar foto</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Nombre"
            value={perfil.nombre}
            onChangeText={(nombre) => setPerfil((p) => ({ ...p, nombre }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Apellidos"
            value={perfil.apellidos}
            onChangeText={(apellidos) => setPerfil((p) => ({ ...p, apellidos }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Teléfono"
            keyboardType="phone-pad"
            value={String(perfil.telefono || "")}
            onChangeText={(telefono) => setPerfil((p) => ({ ...p, telefono }))}
          />
          <TextInput
            style={[styles.input, styles.inputReadonly]}
            value={perfil.dni || ""}
            editable={false}
            selectTextOnFocus={false}
          />
          <TextInput
            style={[styles.input, styles.inputReadonly]}
            value={perfil.tipo || ""}
            editable={false}
            selectTextOnFocus={false}
          />
          <TextInput
            style={[styles.input, styles.inputReadonly]}
            value={perfil.curso || ""}
            editable={false}
            selectTextOnFocus={false}
          />
          <TextInput
            style={[styles.input, styles.inputReadonly]}
            value={perfil.clase || ""}
            editable={false}
            selectTextOnFocus={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Nueva contraseña (opcional)"
            secureTextEntry
            value={perfil.password || ""}
            onChangeText={(password) => setPerfil((p) => ({ ...p, password }))}
          />
          <TouchableOpacity onPress={updatePerfilAlumno} disabled={saving}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
              <Text style={styles.buttonText}>{saving ? "Guardando..." : "Guardar cambios"}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  hero: { borderRadius: 16, padding: 16, marginBottom: 12 },
  heroTitle: { color: "#fff", fontWeight: "800", fontSize: 24 },
  heroSubtitle: { color: "#E0E7FF", marginTop: 4 },
  filterBox: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: colors.primaryDark, marginBottom: 8 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  avatarBig: { width: 84, height: 84, borderRadius: 42, alignSelf: "center", marginBottom: 8 },
  avatarPlaceholder: {
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPlaceholderText: { color: "#475569", fontSize: 11, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: "#fff",
    marginBottom: 8,
  },
  inputReadonly: {
    backgroundColor: "#F3F4F6",
    borderColor: "#D1D5DB",
    color: "#6B7280",
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fff",
    minHeight: 50,
    justifyContent: "center",
  },
  picker: {
    height: Platform.OS === "android" ? 50 : 200,
    marginTop: 0,
  },
  pickerItem: {
    fontSize: 15,
    color: colors.text,
  },
  label: { fontWeight: "700", color: colors.text, marginBottom: 4 },
  name: { fontSize: 16, fontWeight: "700", color: colors.text },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  button: { borderRadius: 10, paddingVertical: 11, alignItems: "center", marginTop: 2 },
  buttonText: { color: "#fff", fontWeight: "800" },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  secondaryText: { color: colors.primaryDark, fontWeight: "800" },
  smallButton: {
    backgroundColor: "#EEF2FF",
    borderColor: "#C7D2FE",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  smallButtonText: { color: colors.primaryDark, fontWeight: "700" },
  empty: { color: colors.muted, textAlign: "center", marginTop: 14 },
  modalPage: { flex: 1, backgroundColor: colors.background },
  modalHeader: { padding: 16 },
  modalTitle: { color: "#fff", fontWeight: "800", fontSize: 22 },
  modalBody: { padding: 14 },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 8,
    backgroundColor: "#fff",
  },
  cancelText: { color: colors.text, fontWeight: "700" },
});
