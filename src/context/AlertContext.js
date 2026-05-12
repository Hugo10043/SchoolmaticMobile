import { createContext, useContext, useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../styles/theme";

const AlertContext = createContext(() => {});

function getTone(title) {
  const normalized = String(title || "").toLowerCase();

  if (normalized.includes("error")) {
    return {
      accent: colors.danger,
      soft: "#FEE2E2",
      border: "#FECACA",
    };
  }

  if (normalized.includes("éxito") || normalized.includes("exito")) {
    return {
      accent: colors.success,
      soft: "#DCFCE7",
      border: "#BBF7D0",
    };
  }

  if (normalized.includes("valid")) {
    return {
      accent: colors.warning,
      soft: "#FEF3C7",
      border: "#FDE68A",
    };
  }

  return {
    accent: colors.primary,
    soft: "#EEF2FF",
    border: "#D6DAF5",
  };
}

export function AlertProvider({ children }) {
  const [alertState, setAlertState] = useState({
    visible: false,
    title: "",
    message: "",
  });

  const showAlert = useMemo(
    () => (title, message = "") => {
      setAlertState({
        visible: true,
        title: String(title || ""),
        message: String(message || ""),
      });
    },
    []
  );

  const hideAlert = () => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  };

  const tone = getTone(alertState.title);

  return (
    <AlertContext.Provider value={showAlert}>
      {children}

      <Modal
        visible={alertState.visible}
        transparent
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <Pressable style={styles.backdrop} onPress={hideAlert}>
          <Pressable style={styles.sheet}>
            <View style={[styles.header, { backgroundColor: tone.soft, borderBottomColor: tone.border }]}>
              <View style={[styles.accent, { backgroundColor: tone.accent }]} />
              <Text style={[styles.title, { color: tone.accent }]}>{alertState.title}</Text>
            </View>

            <View style={styles.body}>
              <Text style={styles.message}>{alertState.message}</Text>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={hideAlert}
                style={[styles.button, { backgroundColor: tone.accent }]}
              >
                <Text style={styles.buttonText}>Aceptar</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </AlertContext.Provider>
  );
}

export function useAppAlert() {
  return useContext(AlertContext);
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    padding: 18,
  },
  sheet: {
    backgroundColor: "#F8FAFF",
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#D6DAF5",
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  accent: {
    width: 10,
    height: 10,
    borderRadius: 999,
    marginRight: 10,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "800",
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 8,
  },
  message: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    padding: 18,
    paddingTop: 14,
  },
  button: {
    minHeight: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#312E81",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});
