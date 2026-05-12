import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import ScreenScrollView from "../components/ScreenScrollView";
import { colors, gradients } from "../styles/theme";

const secretariaImg = require("../../assets/home/secretaria.jpg");
const mariaImg = require("../../assets/home/maria.webp");
const carlosImg = require("../../assets/home/carlos.jpg");
const anaImg = require("../../assets/home/ana.jpg");

function FeatureCard({ icon, title, description, bg, color }) {
  return (
    <View style={styles.featureCard}>
      <View style={[styles.featureIconWrap, { backgroundColor: bg }]}> 
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDesc}>{description}</Text>
    </View>
  );
}

function StepCard({ number, title, description, circleColor, lightColor }) {
  return (
    <View style={styles.stepCard}>
      <View style={[styles.stepOuter, { backgroundColor: lightColor }]}> 
        <View style={[styles.stepInner, { backgroundColor: circleColor }]}> 
          <Text style={styles.stepNumber}>{number}</Text>
        </View>
      </View>
      <Text style={styles.stepTitle}>{title}</Text>
      <Text style={styles.stepDesc}>{description}</Text>
    </View>
  );
}

function TestimonialCard({ image, name, role, text }) {
  return (
    <View style={styles.testimonialCard}>
      <View style={styles.testimonialHead}>
        <Image source={image} style={styles.testimonialAvatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.testimonialName}>{name}</Text>
          <Text style={styles.testimonialRole}>{role}</Text>
        </View>
      </View>
      <Text style={styles.testimonialText}>"{text}"</Text>
    </View>
  );
}

export default function DashboardScreen() {
  return (
    <ScreenScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <LinearGradient colors={gradients.brand} style={styles.hero}>
        <Text style={styles.heroTitle}>Transformando la educación con tecnología avanzada</Text>
        <Text style={styles.heroSubtitle}>
          SchoolMatic es la plataforma integral para la gestión educativa del siglo XXI.
        </Text>
        <View style={styles.heroButtons}>
          <TouchableOpacity style={styles.heroBtnPrimary}>
            <Text style={styles.heroBtnPrimaryText}>Comenzar ahora</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.heroBtnGhost}>
            <Text style={styles.heroBtnGhostText}>Ver demostración</Text>
          </TouchableOpacity>
        </View>

        <Image source={secretariaImg} style={styles.heroImage} />
      </LinearGradient>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Todo lo que necesitas en una sola plataforma</Text>
        <Text style={styles.sectionSubtitle}>
          Gestiona estudiantes, profesores, clases y calificaciones con herramientas integradas.
        </Text>

        <FeatureCard
          icon="school-outline"
          title="Gestión de Alumnos"
          description="Administra toda la información de tus estudiantes de forma eficiente y segura."
          bg="#DBEAFE"
          color="#2563EB"
        />
        <FeatureCard
          icon="people-outline"
          title="Panel de Profesores"
          description="Herramientas para que los docentes gestionen sus clases y evaluaciones."
          bg="#DCFCE7"
          color="#16A34A"
        />
        <FeatureCard
          icon="bar-chart-outline"
          title="Seguimiento Académico"
          description="Reportes detallados y estadísticas para analizar el rendimiento."
          bg="#EDE9FE"
          color="#7C3AED"
        />
      </View>

      <View style={[styles.section, styles.graySection]}>
        <Text style={styles.sectionTitle}>Cómo funciona SchoolMatic</Text>
        <Text style={styles.sectionSubtitle}>Un proceso simple en tres pasos</Text>

        <StepCard
          number="1"
          title="Configura tu institución"
          description="Define cursos, asignaturas, horarios y estructura académica."
          circleColor="#3B82F6"
          lightColor="#DBEAFE"
        />
        <StepCard
          number="2"
          title="Registra tu comunidad"
          description="Agrega estudiantes, profesores y personal administrativo."
          circleColor="#22C55E"
          lightColor="#DCFCE7"
        />
        <StepCard
          number="3"
          title="Comienza a gestionar"
          description="Usa las herramientas para optimizar toda tu gestión educativa."
          circleColor="#A855F7"
          lightColor="#F3E8FF"
        />
      </View>

      <LinearGradient colors={["#4F46E5", "#7C3AED"]} style={styles.statsBand}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>250+</Text>
          <Text style={styles.statLabel}>Instituciones</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>50K+</Text>
          <Text style={styles.statLabel}>Estudiantes</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>5K+</Text>
          <Text style={styles.statLabel}>Profesores</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>99%</Text>
          <Text style={styles.statLabel}>Satisfacción</Text>
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lo que dicen nuestros usuarios</Text>
        <Text style={styles.sectionSubtitle}>
          Descubre cómo SchoolMatic transforma instituciones educativas.
        </Text>

        <TestimonialCard
          image={mariaImg}
          name="María López"
          role="Directora, Colegio San José"
          text="SchoolMatic ha revolucionado nuestra gestión académica."
        />
        <TestimonialCard
          image={carlosImg}
          name="Carlos Martínez"
          role="Profesor de Matemáticas"
          text="Tener calificaciones y asistencia en un solo lugar ha sido un cambio radical."
        />
        <TestimonialCard
          image={anaImg}
          name="Ana Torres"
          role="Madre de estudiante"
          text="Me encanta poder ver el progreso de mi hijo en tiempo real."
        />
      </View>

      <LinearGradient colors={gradients.brand} style={styles.ctaSection}>
        <Text style={styles.ctaTitle}>¿Listo para transformar tu institución educativa?</Text>
        <Text style={styles.ctaSubtitle}>
          Únete a cientos de instituciones que ya usan SchoolMatic.
        </Text>
        <TouchableOpacity style={styles.ctaPrimary}>
          <Text style={styles.ctaPrimaryText}>Solicitar demo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ctaGhost}>
          <Text style={styles.ctaGhostText}>Contactar ventas</Text>
        </TouchableOpacity>
      </LinearGradient>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },
  pageContent: {
    paddingBottom: 26,
  },
  hero: {
    padding: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
  },
  heroSubtitle: {
    color: "#DBEAFE",
    marginTop: 10,
    fontSize: 16,
    lineHeight: 22,
  },
  heroButtons: {
    marginTop: 14,
    gap: 10,
  },
  heroBtnPrimary: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  heroBtnPrimaryText: {
    color: "#2563EB",
    fontWeight: "800",
    fontSize: 16,
  },
  heroBtnGhost: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  heroBtnGhostText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
  heroImage: {
    width: "100%",
    height: 210,
    borderRadius: 14,
    marginTop: 14,
  },
  section: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    marginTop: 12,
  },
  graySection: {
    backgroundColor: "#F8FAFC",
  },
  sectionTitle: {
    color: "#1F2937",
    fontSize: 28 / 1.15,
    lineHeight: 31,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: "#64748B",
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  featureCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  featureIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  featureTitle: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "800",
  },
  featureDesc: {
    color: "#4B5563",
    marginTop: 4,
    lineHeight: 19,
  },
  stepCard: {
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 10,
  },
  stepOuter: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  stepInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },
  stepTitle: {
    fontSize: 18,
    color: "#1F2937",
    fontWeight: "800",
    textAlign: "center",
  },
  stepDesc: {
    marginTop: 4,
    textAlign: "center",
    color: "#64748B",
    lineHeight: 19,
  },
  statsBand: {
    marginTop: 12,
    marginHorizontal: 12,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 10,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  statItem: {
    width: "50%",
    alignItems: "center",
    marginVertical: 8,
  },
  statNumber: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 30,
  },
  statLabel: {
    color: "#EDE9FE",
    marginTop: 2,
    fontSize: 14,
  },
  testimonialCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  testimonialHead: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  testimonialAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginRight: 10,
  },
  testimonialName: {
    color: "#1F2937",
    fontWeight: "800",
    fontSize: 15,
  },
  testimonialRole: {
    color: "#64748B",
    marginTop: 2,
    fontSize: 12,
  },
  testimonialText: {
    color: "#4B5563",
    fontStyle: "italic",
    lineHeight: 20,
  },
  ctaSection: {
    marginTop: 12,
    marginHorizontal: 12,
    borderRadius: 16,
    padding: 16,
  },
  ctaTitle: {
    color: "#FFFFFF",
    fontSize: 26 / 1.2,
    lineHeight: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  ctaSubtitle: {
    color: "#DBEAFE",
    marginTop: 8,
    marginBottom: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  ctaPrimary: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  ctaPrimaryText: {
    color: colors.primaryDark,
    fontWeight: "800",
    fontSize: 15,
  },
  ctaGhost: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  ctaGhostText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
  },
});
