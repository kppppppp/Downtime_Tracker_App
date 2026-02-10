import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useTheme } from "./context/ThemeContext";
import { MaterialIcons, MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";

export default function LandingScreen() {
  // ✅ HOOK MUST BE INSIDE COMPONENT
  const { theme, toggleTheme } = useTheme();

  return (
    <LinearGradient
      colors={theme === "dark" ? ["#020617", "#020617"] : ["#f8fafc", "#e5e7eb"]}
      style={styles.background}
    >
      {/* THEME TOGGLE */}
      <TouchableOpacity
        onPress={toggleTheme}
        style={[
          styles.themeToggle,
          {
            borderColor:
              theme === "dark" ? "#334155" : "#cbd5e1",
          },
        ]}
      >
        <Text
          style={{
            color:
              theme === "dark" ? "#e5e7eb" : "#020617",
            fontWeight: "600",
          }}
        >
          {theme === "dark" ? "Light" : "Dark"}
        </Text>
      </TouchableOpacity>

      {/* MAIN CARD */}
      <View
        style={[
          styles.card,
          {
            backgroundColor:
              theme === "dark" ? "#020617" : "#ffffff",
            borderColor:
              theme === "dark" ? "#1e293b" : "#e5e7eb",
          },
        ]}
      >
        <MaterialIcons
  name="precision-manufacturing"
  size={44}
  color={theme === "dark" ? "#e5e7eb" : "#020617"}
  style={{ alignSelf: "center", marginBottom: 12 }}
/>

        <Text
          style={[
            styles.brand,
            { color: theme === "dark" ? "#f8fafc" : "#020617" },
          ]}
        >
          DownTime
        </Text>

        <Text style={styles.brandSub}>
          Industrial Intelligence
        </Text>

        <Text
          style={[
            styles.tagline,
            { color: theme === "dark" ? "#cbd5e1" : "#475569" },
          ]}
        >
          Precision downtime tracking for modern manufacturing
        </Text>

      {/* EMPLOYEE */}
<TouchableOpacity
  style={[styles.button, styles.primaryBtn]}
  onPress={() => router.push("/login?mode=EMPLOYEE")}
>
  <View style={styles.buttonContent}>
    <MaterialCommunityIcons
      name="account-hard-hat"
      size={22}
      color="#ffffff"
    />
    <Text style={styles.primaryText}>Employee Access</Text>
  </View>
</TouchableOpacity>


{/* ADMIN */}
<TouchableOpacity
  style={[styles.button, styles.adminBtn]}
  onPress={() => router.push("/login?mode=ADMIN")}
>
  <View style={styles.buttonContent}>
    <Ionicons
      name="shield-checkmark"
      size={20}
      color="#0f172a"
    />
    <Text style={styles.adminText}>
      Admin / Manager Access
    </Text>
  </View>
</TouchableOpacity>



        <Text style={styles.footer}>
          Built for operational excellence
        </Text>
      </View>
    </LinearGradient>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  adminBtn: {
  backgroundColor: "#ffffff",
  borderWidth: 1,
  borderColor: "#e2e8f0",
},

adminText: {
  color: "#0f172a",
  fontSize: 15,
  fontWeight: "600",
  letterSpacing: 0.3,
},

buttonContent: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
},



  themeToggle: {
    position: "absolute",
    top: 50,
    right: 24,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },

  card: {
    width: "100%",
    maxWidth: 420,
    paddingVertical: 40,
    paddingHorizontal: 32,
    borderRadius: 18,
    borderWidth: 1,
  },

  brand: {
    fontSize: 34,
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 1,
  },

  brandSub: {
    fontSize: 12,
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 4,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  tagline: {
    marginTop: 24,
    marginBottom: 36,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },

  button: {
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 14,
  },

primaryBtn: {
  backgroundColor: "#020617",
},

primaryText: {
  color: "#ffffff",
  fontWeight: "600",
  fontSize: 15,
  letterSpacing: 0.3,
},


  secondaryBtn: {
    borderWidth: 1,
    borderColor: "#334155",
  },

  secondaryText: {
    textAlign: "center",
    color: "#64748b",
    fontWeight: "500",
    fontSize: 14,
  },

  footer: {
    marginTop: 28,
    fontSize: 11,
    textAlign: "center",
    color: "#64748b",
    letterSpacing: 0.5,
  },
});
