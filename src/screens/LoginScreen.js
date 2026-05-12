import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../context/AuthContext";
import { colors, gradients } from "../styles/theme";
import { validateLogin } from "../utils/validators";

function TextInput(props) {
  return <RNTextInput placeholderTextColor={colors.muted} {...props} />;
}

export default function LoginScreen() {
  const { login } = useAuth();
  const [credenciales, setCredenciales] = useState({ usuario: "", password: "" });
  const [errores, setErrores] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    const nuevosErrores = validateLogin(credenciales);
    setErrores(nuevosErrores);
    setServerError("");
    if (Object.keys(nuevosErrores).length > 0) return;

    setLoading(true);
    try {
      await login(credenciales);
    } catch (error) {
      setServerError(error.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <LinearGradient colors={gradients.brand} style={styles.header}>
            <Image source={require("../../assets/logo.jpg")} style={styles.logo} />
            <Text style={styles.title}>Schoolmatic</Text>
            <Text style={styles.subtitle}>Plataforma educativa integral</Text>
          </LinearGradient>

          <Text style={styles.label}>Usuario</Text>
          <TextInput
            style={[styles.input, errores.usuario && styles.inputError]}
            placeholder="Tu usuario"
            value={credenciales.usuario}
            onChangeText={(usuario) => setCredenciales((p) => ({ ...p, usuario }))}
            autoCapitalize="none"
          />
          {!!errores.usuario && <Text style={styles.errorText}>{errores.usuario}</Text>}

          <Text style={styles.label}>Contraseña</Text>
          <View style={[styles.passwordWrapper, errores.password && styles.inputError]}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Tu contraseña"
              value={credenciales.password}
              onChangeText={(password) => setCredenciales((p) => ({ ...p, password }))}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              autoComplete="off"
              textContentType="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              style={styles.eyeButton}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>
          </View>
          {!!errores.password && <Text style={styles.errorText}>{errores.password}</Text>}
          {!!serverError && <Text style={styles.errorText}>{serverError}</Text>}

          <TouchableOpacity onPress={handleSubmit} disabled={loading}>
            <LinearGradient colors={gradients.brand} style={styles.button}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Entrar</Text>
            )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Credenciales de prueba</Text>
            <Text style={styles.demoItem}>admin / admin</Text>
            <Text style={styles.demoItem}>profe1 / profe1</Text>
            <Text style={styles.demoItem}>alum1 / alum1</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    padding: 18,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 0,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  header: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 20,
    marginBottom: 14,
    alignItems: "center",
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignSelf: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "#E0E7FF",
    marginTop: 4,
  },
  label: {
    color: colors.text,
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 8,
    paddingHorizontal: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: "#fff",
    marginHorizontal: 20,
    color: colors.text,
    fontSize: 16,
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginHorizontal: 20,
  },
  passwordInput: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: Platform.OS === "android" ? 0 : 11,
    minHeight: 46,
    color: colors.text,
    fontSize: 16,
    textAlignVertical: "center",
  },
  eyeButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    marginTop: 4,
    fontSize: 12,
    marginHorizontal: 20,
  },
  button: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginHorizontal: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  demoBox: {
    marginTop: 16,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  demoTitle: {
    fontWeight: "700",
    color: colors.primaryDark,
    marginBottom: 4,
  },
  demoItem: {
    color: colors.text,
    fontSize: 13,
  },
});
