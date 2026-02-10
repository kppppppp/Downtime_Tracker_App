import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { api, setToken, setUser } from "./lib/api";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "./context/ThemeContext";

export default function LoginScreen() {
  const { mode } = useLocalSearchParams(); // EMPLOYEE | ADMIN
  const { theme, toggleTheme } = useTheme();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDark = theme === "dark";

  const handleLogin = async () => {
    if (!username || !password) {
      alert("Please enter username and password");
      return;
    }

    try {
      setLoading(true);

      const data = await api.login(username, password);

      await setToken(data.token);
      await setUser(data.user);

      const role = data.user.role;

      if (role === "ADMIN") {
        router.replace("/admin");
      } else if (role === "MANAGER") {
        router.replace("/manager/home");
      } else if (role === "OPERATOR") {
        router.replace("/operator/home");
      } else {
        alert("Invalid role");
      }
    } catch (err: any) {
      alert(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={isDark ? ["#020617", "#020617"] : ["#f8fafc", "#e5e7eb"]}
      style={styles.background}
    >
      {/* 🌗 THEME TOGGLE */}
      <TouchableOpacity
        onPress={toggleTheme}
        style={[
          styles.themeToggle,
          {
            borderColor: isDark ? "#334155" : "#cbd5e1",
            backgroundColor: isDark ? "#020617" : "#f8fafc",
          },
        ]}
      >
        <Ionicons
          name={isDark ? "sunny-outline" : "moon-outline"}
          size={18}
          color={isDark ? "#f8fafc" : "#020617"}
        />
      </TouchableOpacity>

      {/* 🧱 LOGIN CARD */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: isDark ? "#020617" : "#ffffff",
            borderColor: isDark ? "#1e293b" : "#e5e7eb",
          },
        ]}
      >
        {/* ICON */}
        <View style={styles.iconWrapper}>
          <Ionicons
            name={mode === "ADMIN" ? "shield-checkmark" : "construct"}
            size={36}
            color={isDark ? "#f8fafc" : "#020617"}
          />
        </View>

        <Text style={[styles.brand, { color: isDark ? "#f8fafc" : "#020617" }]}>
          DownTime
        </Text>

        <Text
          style={[
            styles.brandSub,
            { color: isDark ? "#94a3b8" : "#64748b" },
          ]}
        >
          {mode === "ADMIN" ? "ADMIN / MANAGER ACCESS" : "EMPLOYEE ACCESS"}
        </Text>

        {/* USERNAME */}
        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" size={18} color="#94a3b8" />
          <TextInput
            placeholder="Username"
            placeholderTextColor="#94a3b8"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            style={[styles.input, { color: isDark ? "#f8fafc" : "#020617" }]}
          />
        </View>

        {/* PASSWORD */}
        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={18} color="#94a3b8" />
          <TextInput
            placeholder="Password"
            placeholderTextColor="#94a3b8"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={[styles.input, { color: isDark ? "#f8fafc" : "#020617" }]}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#94a3b8"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Authenticating…" : "Login"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/")}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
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
  iconWrapper: {
    alignItems: "center",
    marginBottom: 16,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 18,
    paddingVertical: 40,
    paddingHorizontal: 32,
    borderWidth: 1,
  },
  brand: {
    fontSize: 32,
    fontWeight: "600",
    textAlign: "center",
  },
  brandSub: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 30,
    letterSpacing: 2,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },
  button: {
    backgroundColor: "#020617",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  buttonText: {
    color: "#f8fafc",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 15,
  },
  backText: {
    marginTop: 18,
    textAlign: "center",
    color: "#64748b",
    fontSize: 13,
  },
  themeToggle: {
    position: "absolute",
    top: 50,
    right: 24,
    padding: 10,
    borderRadius: 20,
    borderWidth: 1,
    zIndex: 10,
  },
});
