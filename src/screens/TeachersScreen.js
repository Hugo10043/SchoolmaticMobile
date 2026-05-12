import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { API_ENDPOINTS } from "../config/api";
import ScreenScrollView from "../components/ScreenScrollView";
import { useAppAlert } from "../context/AlertContext";
import { useAuth } from "../context/AuthContext";
import { requestJson, withAuth } from "../services/apiClient";
import { colors, gradients } from "../styles/theme";
import { pickImageFromLibrary } from "../utils/imagePicker";

function TextInput(props) {
  return <RNTextInput placeholderTextColor={colors.muted} {...props} />;
}

const UPLOADS_BASE = "https://hugobr.alumnosatlantida.es/backend/uploads";

const initialTeacher = {
  id: "",
  nombre: "",
  apellidos: "",
  dni: "",
  materia: "",
  usuario: "",
  password: "",
  foto: "",
  fotoPreview: "",
  fotoFile: null,
};

function AvatarPreview({ uri, big = false }) {
  const avatarStyle = big ? styles.avatarBig : styles.avatar;
  if (!uri) {
    return (
      <View style={[avatarStyle, styles.avatarPlaceholder]}>
        <Text style={styles.avatarPlaceholderText}>Sin foto</Text>
      </View>
    );
  }
  return <Image source={{ uri }} style={avatarStyle} />;
}

function TeacherCard({ profesor, onEdit }) {
  const photoUri = profesor.foto ? `${UPLOADS_BASE}/${profesor.foto}` : "";

  return (
    <View style={styles.card}>
      <AvatarPreview uri={photoUri} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {profesor.nombre} {profesor.apellidos}
        </Text>
        <Text style={styles.meta}>{profesor.dni}</Text>
        <Text style={styles.meta}>Materia: {profesor.materia}</Text>
      </View>
      <TouchableOpacity style={styles.smallButton} onPress={() => onEdit(profesor)}>
        <Text style={styles.smallButtonText}>Editar</Text>
      </TouchableOpacity>
    </View>
  );
}

function FormModal({ visible, onClose, form, setForm, isEdit, onSubmit, saving, onPickPhoto }) {
  const fields = [
    ["nombre", "Nombre"],
    ["apellidos", "Apellidos"],
    ["dni", "DNI"],
    ["materia", "Materia"],
    ["usuario", "Usuario"],
    ["password", isEdit ? "Nueva contraseña (opcional)" : "Contraseña"],
  ];

  const photoUri = form.fotoPreview || (form.foto ? `${UPLOADS_BASE}/${form.foto}` : "");

  return (
    <Modal visible={visible} animationType="slide">
      <ScrollView style={styles.modalPage}>
        <LinearGradient colors={gradients.brand} style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{isEdit ? "Editar profesor" : "Nuevo profesor"}</Text>
        </LinearGradient>
        <View style={styles.modalBody}>
          <Text style={styles.label}>Foto</Text>
          <AvatarPreview uri={photoUri} big />
          <TouchableOpacity style={styles.secondaryButton} onPress={onPickPhoto}>
            <Text style={styles.secondaryText}>Cambiar foto</Text>
          </TouchableOpacity>

          {fields.map(([key, label]) => {
            if (isEdit && key === "usuario") return null;
            return (
              <View key={key} style={{ marginBottom: 8 }}>
                <Text style={styles.label}>{label}</Text>
                <TextInput
                  style={styles.input}
                  value={form[key]}
                  secureTextEntry={key === "password"}
                  autoCapitalize={key === "usuario" ? "none" : "sentences"}
                  onChangeText={(value) => setForm((prev) => ({ ...prev, [key]: value }))}
                />
              </View>
            );
          })}

          <TouchableOpacity onPress={onSubmit} disabled={saving}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
              <Text style={styles.buttonText}>
                {saving ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear profesor"}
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

export default function TeachersScreen() {
  const { session } = useAuth();
  const showAlert = useAppAlert();
  const headers = useMemo(() => withAuth(session.token), [session.token]);
  const isAdmin = session?.rol === "admin";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profesores, setProfesores] = useState([]);
  const [perfil, setPerfil] = useState(null);
  const [filtros, setFiltros] = useState({ nombre: "", apellidos: "", materia: "" });
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(initialTeacher);

  const fetchProfesores = async () => {
    setLoading(true);
    try {
      let url = API_ENDPOINTS.profesores;
      if (isAdmin) {
        const params = new URLSearchParams({ page: "1", limit: "30" });
        Object.entries(filtros).forEach(([k, v]) => v && params.set(k, v));
        url = `${url}?${params.toString()}`;
      }
      const data = await requestJson(url, { headers });
      const list = data?.datos || [];
      setProfesores(list);
      if (!isAdmin && list[0]) {
        setPerfil({ ...list[0], password: "", fotoFile: null, fotoPreview: "" });
      }
    } catch (error) {
      showAlert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfesores();
  }, []);

  const openCreate = () => {
    setEditing(false);
    setForm(initialTeacher);
    setFormVisible(true);
  };

  const openEdit = (profesor) => {
    setEditing(true);
    setForm({
      id: String(profesor.id),
      nombre: profesor.nombre || "",
      apellidos: profesor.apellidos || "",
      dni: profesor.dni || "",
      materia: profesor.materia || "",
      usuario: "",
      password: "",
      foto: profesor.foto || "",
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
      showAlert("Foto", error.message);
    }
  };

  const handlePickProfilePhoto = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) return;
      setPerfil((prev) => ({ ...prev, fotoPreview: file.uri, fotoFile: file }));
    } catch (error) {
      showAlert("Foto", error.message);
    }
  };

  const validateAdminForm = () => {
    if (!form.nombre.trim() || !form.apellidos.trim()) return "Nombre y apellidos obligatorios";
    if (!form.dni.trim()) return "DNI obligatorio";
    if (!form.materia.trim()) return "Materia obligatoria";
    if (!editing && !form.usuario.trim()) return "Usuario obligatorio";
    if (!editing && form.password.trim().length < 6) return "Contraseña mínima de 6 caracteres";
    if (editing && form.password && form.password.length > 0 && form.password.length < 6) {
      return "Si cambias la contraseña, mínimo 6 caracteres";
    }
    return null;
  };

  const submitAdminForm = async () => {
    const err = validateAdminForm();
    if (err) {
      showAlert("Validación", err);
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      if (editing) fd.append("id", form.id);
      fd.append("nombre", form.nombre.trim());
      fd.append("apellidos", form.apellidos.trim());
      fd.append("dni", form.dni.trim().toUpperCase());
      fd.append("materia", form.materia.trim());
      if (!editing) fd.append("usuario", form.usuario.trim());
      if (form.password.trim()) fd.append("password", form.password.trim());
      if (form.fotoFile?.uri) {
        fd.append("foto", {
          uri: form.fotoFile.uri,
          name: form.fotoFile.name,
          type: form.fotoFile.type,
        });
      }

      await requestJson(API_ENDPOINTS.profesores, {
        method: "POST",
        headers,
        body: fd,
      });
      setFormVisible(false);
      fetchProfesores();
    } catch (error) {
      showAlert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const updatePerfil = async () => {
    if (!perfil?.nombre?.trim() || !perfil?.apellidos?.trim()) {
      showAlert("Validación", "Nombre y apellidos obligatorios");
      return;
    }
    if (perfil.password && perfil.password.length > 0 && perfil.password.length < 6) {
      showAlert("Validación", "Nueva contraseña mínima de 6 caracteres");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("nombre", perfil.nombre.trim());
      fd.append("apellidos", perfil.apellidos.trim());
      fd.append("materia", perfil.materia.trim());
      if (perfil.password?.trim()) fd.append("password", perfil.password.trim());
      if (perfil.fotoFile?.uri) {
        fd.append("foto", {
          uri: perfil.fotoFile.uri,
          name: perfil.fotoFile.name,
          type: perfil.fotoFile.type,
        });
      }

      await requestJson(API_ENDPOINTS.profesores, {
        method: "POST",
        headers,
        body: fd,
      });
      showAlert("Éxito", "Perfil actualizado");
      setPerfil((prev) => ({ ...prev, password: "", fotoFile: null, fotoPreview: "" }));
      fetchProfesores();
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

  if (isAdmin) {
    return (
      <ScreenScrollView style={styles.page}>
        <LinearGradient colors={gradients.brand} style={styles.hero}>
          <Text style={styles.heroTitle}>Gestión de Profesores</Text>
          <Text style={styles.heroSubtitle}>Alta y edición de profesorado</Text>
        </LinearGradient>

        <View style={styles.panel}>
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
          <TextInput
            style={styles.input}
            placeholder="Materia"
            value={filtros.materia}
            onChangeText={(materia) => setFiltros((p) => ({ ...p, materia }))}
          />
          <TouchableOpacity onPress={fetchProfesores}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
              <Text style={styles.buttonText}>Aplicar filtros</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={openCreate}>
            <Text style={styles.secondaryText}>Nuevo profesor</Text>
          </TouchableOpacity>
        </View>

        {profesores.length === 0 ? (
          <Text style={styles.empty}>No hay profesores para esos filtros.</Text>
        ) : (
          profesores.map((profesor) => <TeacherCard key={profesor.id} profesor={profesor} onEdit={openEdit} />)
        )}

        <FormModal
          visible={formVisible}
          onClose={() => setFormVisible(false)}
          form={form}
          setForm={setForm}
          isEdit={editing}
          onSubmit={submitAdminForm}
          saving={saving}
          onPickPhoto={handlePickAdminPhoto}
        />
      </ScreenScrollView>
    );
  }

  const profilePhotoUri = perfil?.fotoPreview || (perfil?.foto ? `${UPLOADS_BASE}/${perfil.foto}` : "");

  return (
    <ScreenScrollView style={styles.page}>
      <LinearGradient colors={gradients.brand} style={styles.hero}>
        <Text style={styles.heroTitle}>Mi Perfil Docente</Text>
        <Text style={styles.heroSubtitle}>Actualiza tus datos</Text>
      </LinearGradient>
      {perfil && (
        <View style={styles.panel}>
          <AvatarPreview uri={profilePhotoUri} big />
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
            style={[styles.input, styles.inputReadonly]}
            value={perfil.materia}
            editable={false}
            selectTextOnFocus={false}
          />
          <TextInput
            style={[styles.input, styles.inputReadonly]}
            value={perfil.dni || ""}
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
          <TouchableOpacity onPress={updatePerfil} disabled={saving}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
              <Text style={styles.buttonText}>{saving ? "Guardando..." : "Guardar cambios"}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: 14 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  hero: { borderRadius: 16, padding: 16, marginBottom: 12 },
  heroTitle: { color: "#fff", fontSize: 24, fontWeight: "800" },
  heroSubtitle: { color: "#E0E7FF", marginTop: 4 },
  panel: {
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
