import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { api } from "../lib/api";
import { Modal, Pressable } from "react-native";
export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.dashboardStats()
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        alert(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>

      {/* Machines Stats */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Machines</Text>
        <Text>Total: {stats.machines.total}</Text>
        <Text>Running: {stats.machines.running}</Text>
        <Text>Down: {stats.machines.down}</Text>
      </View>

      {/* Downtime Stats */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Downtime</Text>
        <Text>Active: {stats.downtime.active}</Text>
        <Text>Pending Review: {stats.downtime.pendingReview}</Text>
      </View>

      {/* Actions */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/admin/operations")}
      >
        <Text style={styles.buttonText}>Machine Managment</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/admin/resources")}
      >
        <Text style={styles.buttonText}>Staff Managment</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/admin/downtime")}
      >
        <Text style={styles.buttonText}>Downtime Management</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,          // ✅ REQUIRED FOR TOUCHES
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#f1f5f9",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 8,
    marginTop: 12,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});
