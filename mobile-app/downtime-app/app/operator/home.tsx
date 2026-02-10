import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from "react-native";
import { useEffect, useMemo, useState } from "react";
import { router } from "expo-router";
import { api, getUser } from "../lib/api";

type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
};

type StatusFilter = "ALL" | "RUN" | "DOWN";

export default function OperatorHome() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [userName, setUserName] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");

  useEffect(() => {
    loadUser();
    loadMachines();
  }, []);

  const loadUser = async () => {
    const user = await getUser();
    if (user?.name) setUserName(user.name);
  };

  const loadMachines = async () => {
    try {
      const res = await api.getMachines();
      setMachines(Array.isArray(res) ? res : []);
    } catch {
      alert("Failed to load machines");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMachines();
    setRefreshing(false);
  };

  const filteredMachines = useMemo(() => {
    return machines.filter((m) => {
      if (status !== "ALL" && m.status !== status) return false;

      const q = search.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
      );
    });
  }, [machines, search, status]);

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading machines…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* GREETING */}
      <Text style={styles.greeting}>
        Welcome{userName ? `, ${userName}` : ""} 👋
      </Text>
      <Text style={styles.sub}>
        Select a machine to start downtime
      </Text>

      {/* SEARCH */}
      <TextInput
        placeholder="Search machine or department"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* STATUS FILTER */}
      <View style={styles.filterRow}>
        {(["ALL", "RUN", "DOWN"] as StatusFilter[]).map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => setStatus(s)}
            style={[
              styles.filterBtn,
              status === s && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                status === s && styles.filterTextActive,
              ]}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* MACHINE LIST */}
      <FlatList
        data={filteredMachines}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 30 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2563eb"
          />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.machineName}>{item.name}</Text>
              <Text style={styles.department}>
                {item.department}
              </Text>
            </View>

            {item.status === "RUN" ? (
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() =>
                  router.push(
                    `/operator/start-downtime?machineId=${item._id}`
                  )
                }
              >
                <Text style={styles.startText}>
                  Start Downtime
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.downBadge}>
                <Text style={styles.downText}>
                  Downtime Active
                </Text>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 30,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    marginTop: 10,
    color: "#020617",
  },
  sub: {
    color: "#64748b",
    marginBottom: 16,
  },
  search: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
  },
  filterActive: {
    backgroundColor: "#2563eb",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  filterTextActive: {
    color: "#ffffff",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  machineName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#020617",
  },
  department: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  startBtn: {
    backgroundColor: "#020617",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  startText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 13,
  },
  downBadge: {
    backgroundColor: "#fee2e2",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  downText: {
    color: "#dc2626",
    fontWeight: "700",
    fontSize: 12,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
