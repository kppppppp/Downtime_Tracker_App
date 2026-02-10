import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import MachineCard from "../components/MachineCard";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */
type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
};

type Downtime = {
  _id: string;
  machineId: {
    _id: string;
    name: string;
  };
  reasonLabel: string;
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  status: "ACTIVE" | "CLOSED" | "ARCHIVED";
};

/* ---------- COMPONENT ---------- */
export default function OperatorDashboard() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeDowntimes, setActiveDowntimes] = useState<Downtime[]>([]);
  const [history, setHistory] = useState<Downtime[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const machinesRes = await api.getMachines();
      const activeRes = await api.getActiveDowntimes();
      const historyRes = await api.getDowntimeHistory();

      setMachines(machinesRes ?? []);
      setActiveDowntimes(activeRes ?? []);
      setHistory(historyRes ?? []);
    } catch (err: any) {
      alert(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- MAP machineId -> active downtime ---------- */
  const downtimeMap = new Map<string, Downtime>();
  activeDowntimes.forEach((d) => {
    downtimeMap.set(d.machineId._id, d);
  });

  /* ---------- GROUP BY DEPARTMENT ---------- */
  const departments = machines.reduce<Record<string, Machine[]>>(
    (acc, machine) => {
      if (!acc[machine.department]) acc[machine.department] = [];
      acc[machine.department].push(machine);
      return acc;
    },
    {}
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* ================= MACHINES ================= */}
      {Object.entries(departments).map(([department, deptMachines]) => (
        <View key={department}>
          <Text style={styles.departmentTitle}>{department}</Text>

          <FlatList
            data={deptMachines}
            keyExtractor={(item) => item._id}
            numColumns={2}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <MachineCard
                machine={item}
                role="OPERATOR"
                downtime={downtimeMap.get(item._id) ?? null}
                onStartDowntime={() =>
                  router.push(
                    `/operator/start-downtime?machineId=${item._id}`
                  )
                }
              />
            )}
          />
        </View>
      ))}

      {/* ================= HISTORY ================= */}
      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>My Downtime History</Text>

        {history.length === 0 ? (
          <Text style={styles.emptyText}>
            No downtimes recorded yet.
          </Text>
        ) : (
          history.map((d) => (
            <View key={d._id} style={styles.historyCard}>
              <Text style={styles.bold}>
                {d.machineId?.name}
              </Text>

              <Text>Reason: {d.reasonLabel}</Text>
              <Text>
                Started:{" "}
                {new Date(d.startTime).toLocaleString()}
              </Text>

              {d.endTime && (
                <Text>
                  Ended:{" "}
                  {new Date(d.endTime).toLocaleString()}
                </Text>
              )}

              {d.durationMinutes !== undefined && (
                <Text>
                  Duration: {d.durationMinutes} min
                </Text>
              )}

              <Text>Status: {d.status}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
  departmentTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 8,
    marginLeft: 4,
  },
  historySection: {
    marginTop: 20,
    paddingHorizontal: 4,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  historyCard: {
    backgroundColor: "#f1f5f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  bold: {
    fontWeight: "600",
  },
  emptyText: {
    color: "#6b7280",
    fontStyle: "italic",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
