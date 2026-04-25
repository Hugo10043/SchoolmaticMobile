import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import DashboardScreen from "../screens/DashboardScreen";
import StudentsScreen from "../screens/StudentsScreen";
import TeachersScreen from "../screens/TeachersScreen";
import AttendanceScreen from "../screens/AttendanceScreen";
import GradesScreen from "../screens/GradesScreen";
import ReportCardScreen from "../screens/ReportCardScreen";
import SummaryScreen from "../screens/SummaryScreen";
import CalendarScreen from "../screens/CalendarScreen";
import { colors } from "../styles/theme";

const Tab = createBottomTabNavigator();

function LogoutButton() {
  const { logout } = useAuth();
  return (
    <TouchableOpacity style={{ marginRight: 14 }} onPress={logout}>
      <Ionicons name="log-out-outline" size={24} color={colors.danger} />
    </TouchableOpacity>
  );
}

export default function RoleTabs() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const rol = session?.rol;

  const iconByRoute = {
    Inicio: "home-outline",
    Alumnos: "people-outline",
    Profesores: "school-outline",
    Asistencia: "checkmark-done-outline",
    Notas: "create-outline",
    Boletin: "document-text-outline",
    Resumen: "bar-chart-outline",
    Calendario: "calendar-outline",
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerRight: () => <LogoutButton />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 10,
          height: 58 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 6,
          backgroundColor: "#fff",
        },
        headerStyle: { backgroundColor: "#fff" },
        headerShadowVisible: false,
        headerTitleStyle: { color: colors.primaryDark, fontWeight: "800" },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={iconByRoute[route.name] || "ellipse-outline"}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen name="Inicio" component={DashboardScreen} />
      {rol !== "profesor" && (
        <Tab.Screen
          name="Alumnos"
          component={StudentsScreen}
          options={{
            title: rol === "alumno" ? "Mi perfil" : "Alumnos",
            tabBarLabel: rol === "alumno" ? "Mi perfil" : "Alumnos",
          }}
        />
      )}
      {rol !== "alumno" && (
        <Tab.Screen
          name="Profesores"
          component={TeachersScreen}
          options={{
            title: rol === "profesor" ? "Mi perfil" : "Profesores",
            tabBarLabel: rol === "profesor" ? "Mi perfil" : "Profesores",
          }}
        />
      )}
      <Tab.Screen
        name="Asistencia"
        component={AttendanceScreen}
        options={{
          title: rol === "admin" ? "Asignación" : "Asistencia",
          tabBarLabel: rol === "admin" ? "Asignación" : "Asistencia",
        }}
      />
      {rol === "profesor" && <Tab.Screen name="Notas" component={GradesScreen} />}
      {rol === "alumno" && <Tab.Screen name="Boletin" component={ReportCardScreen} />}
      {rol === "admin" && <Tab.Screen name="Resumen" component={SummaryScreen} />}
      <Tab.Screen name="Calendario" component={CalendarScreen} />
    </Tab.Navigator>
  );
}
