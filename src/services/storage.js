import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEYS = {
  token: "schoolmatic_token",
  usuario: "schoolmatic_usuario",
  rol: "schoolmatic_rol",
};

export async function saveSession({ token, usuario, rol }) {
  if (Platform.OS === "web") {
    localStorage.setItem(KEYS.token, token);
    localStorage.setItem(KEYS.usuario, usuario);
    localStorage.setItem(KEYS.rol, rol);
    return;
  }

  await SecureStore.setItemAsync(KEYS.token, token);
  await SecureStore.setItemAsync(KEYS.usuario, usuario);
  await SecureStore.setItemAsync(KEYS.rol, rol);
}

export async function loadSession() {
  if (Platform.OS === "web") {
    const token = localStorage.getItem(KEYS.token);
    const usuario = localStorage.getItem(KEYS.usuario);
    const rol = localStorage.getItem(KEYS.rol);
    if (!token || !usuario || !rol) return null;
    return { token, usuario, rol };
  }

  const [token, usuario, rol] = await Promise.all([
    SecureStore.getItemAsync(KEYS.token),
    SecureStore.getItemAsync(KEYS.usuario),
    SecureStore.getItemAsync(KEYS.rol),
  ]);

  if (!token || !usuario || !rol) return null;
  return { token, usuario, rol };
}

export async function clearSession() {
  if (Platform.OS === "web") {
    localStorage.removeItem(KEYS.token);
    localStorage.removeItem(KEYS.usuario);
    localStorage.removeItem(KEYS.rol);
    return;
  }

  await Promise.all([
    SecureStore.deleteItemAsync(KEYS.token),
    SecureStore.deleteItemAsync(KEYS.usuario),
    SecureStore.deleteItemAsync(KEYS.rol),
  ]);
}
