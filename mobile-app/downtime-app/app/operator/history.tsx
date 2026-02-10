import { View, Text, FlatList, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function OperatorHistory() {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await api.getDowntimeHistory();
      setHistory(res);
    } catch {
      alert("Failed to load history");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Downtime History</Text>

      <FlatList
        data={history}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.machine}>
              {item.machineId.name}
            </Text>
            <Text style={styles.reason}>{item.reasonLabel}</Text>
            <Text style={styles.meta}>
              {new Date(item.startTime).toLocaleString()}
            </Text>
            <Text style={styles.status}>{item.status}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 40,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  machine: {
    fontSize: 16,
    fontWeight: "600",
  },
  reason: {
    marginTop: 4,
    color: "#334155",
  },
  meta: {
    marginTop: 6,
    fontSize: 12,
    color: "#64748b",
  },
  status: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
  },
});
