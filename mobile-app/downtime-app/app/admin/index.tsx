import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  FlatList,
} from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */
type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
};

type Reason = {
  _id: string;
  label: string;
};

type Downtime = {
  _id: string;
  machineId: {
    name: string;
    department: string;
  };
  reasonLabel: string;
  startTime: string;
  status: "ACTIVE" | "CLOSED";
};

/* ---------- COLORS (INDUSTRIAL) ---------- */
const COLORS = {
  bg: "#FAFAFA",
  card: "#E0E0E0",
  text: "#2E2E2E",
  muted: "#6B6B6B",
  danger: "#C65A2E",   // downtime
  primary: "#2F5D8A",  // navigation
  border: "#D0D0D0",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeDowntimes, setActiveDowntimes] = useState<Downtime[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedMachine, setSelectedMachine] =
    useState<Machine | null>(null);
  const [selectedReason, setSelectedReason] =
    useState<string | null>(null);
  const [showStartModal, setShowStartModal] =
    useState(false);

  /* ---------- LOAD DATA ---------- */
  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [statsRes, machinesRes, dtRes] =
        await Promise.all([
          api.dashboardStats(),
          api.getMachines(),
          api.getActiveDowntimes(),
        ]);

      setStats(statsRes);
      setMachines(
        Array.isArray(machinesRes) ? machinesRes : []
      );
      setActiveDowntimes(
        Array.isArray(dtRes)
          ? dtRes.filter((d) => d.status === "ACTIVE")
          : []
      );
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadReasons = async () => {
    const res = await api.getDowntimeReasons();
    setReasons(Array.isArray(res) ? res : []);
  };

  /* ---------- START DOWNTIME ---------- */
  const startDowntime = async () => {
    if (!selectedMachine || !selectedReason) {
      alert("Please select a downtime reason");
      return;
    }

    try {
      await api.startDowntime({
        machineId: selectedMachine._id,
        reasonId: selectedReason,
      });

      setShowStartModal(false);
      setSelectedMachine(null);
      setSelectedReason(null);
      loadAll();
    } catch (err: any) {
      alert(err.message || "Failed to start downtime");
    }
  };

  /* ---------- END DOWNTIME ---------- */
  const endDowntime = async (id: string) => {
    try {
      await api.endDowntime(id);
      loadAll();
    } catch {
      alert("Failed to end downtime");
    }
  };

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

      {/* ---------- KPI CARDS ---------- */}
      <View style={styles.kpiRow}>
        <KpiCard label="Total Machines" value={stats.machines.total} />
        <KpiCard label="Running" value={stats.machines.running} />
        <KpiCard label="Down" value={stats.machines.down} />
        <KpiCard label="Active DT" value={stats.downtime.active} />
      </View>

      {/* ---------- START DOWNTIME ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Start Downtime</Text>

        {machines
          .filter((m) => m.status === "RUN")
          .map((m) => (
            <View key={m._id} style={styles.row}>
              <Text>{m.name}</Text>
              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => {
                  setSelectedMachine(m);
                  loadReasons();
                  setShowStartModal(true);
                }}
              >
                <Text style={styles.btnText}>Start</Text>
              </TouchableOpacity>
            </View>
          ))}
      </View>

      {/* ---------- END DOWNTIME ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Active Downtimes</Text>

        {activeDowntimes.length === 0 ? (
          <Text style={styles.muted}>No active downtimes</Text>
        ) : (
          activeDowntimes.map((d) => (
            <View key={d._id} style={styles.row}>
              <View>
                <Text>{d.machineId.name}</Text>
                <Text style={styles.muted}>
                  {d.reasonLabel}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.endBtn}
                onPress={() => endDowntime(d._id)}
              >
                <Text style={styles.btnText}>End</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      {/* ---------- NAV ---------- */}
      <NavButton label="Machine Management" path="/admin/machines" />
      <NavButton label="Staff Management" path="/admin/staff" />
      <NavButton label="Downtime Management" path="/admin/downtime" />

      {/* ---------- START MODAL ---------- */}
      <Modal visible={showStartModal} transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Start Downtime</Text>

            <Text style={styles.muted}>
              Machine: {selectedMachine?.name}
            </Text>

            {reasons.map((r) => (
              <Pressable
                key={r._id}
                style={[
                  styles.reasonItem,
                  selectedReason === r._id &&
                    styles.reasonActive,
                ]}
                onPress={() => setSelectedReason(r._id)}
              >
                <Text>{r.label}</Text>
              </Pressable>
            ))}

            <TouchableOpacity
              style={styles.navBtn}
              onPress={startDowntime}
            >
              <Text style={styles.btnText}>Confirm</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navBtn, { backgroundColor: COLORS.muted }]}
              onPress={() => setShowStartModal(false)}
            >
              <Text style={styles.btnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ---------- SMALL COMPONENTS ---------- */

function KpiCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.kpiCard}>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function NavButton({ label, path }: { label: string; path: string }) {
  return (
    <TouchableOpacity
      style={styles.navBtn}
      onPress={() => router.push(path)}
    >
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 16 },

  kpiRow: { flexDirection: "row", justifyContent: "space-between" },
  kpiCard: {
    backgroundColor: COLORS.card,
    width: "23%",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  kpiValue: { fontSize: 18, fontWeight: "700" },
  kpiLabel: { fontSize: 11, color: COLORS.muted },

  card: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 10,
    marginTop: 14,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },

  startBtn: { backgroundColor: COLORS.danger, padding: 8, borderRadius: 6 },
  endBtn: { backgroundColor: COLORS.primary, padding: 8, borderRadius: 6 },
  btnText: { color: "#fff", fontWeight: "600" },

  navBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },

  muted: { color: COLORS.muted, fontSize: 12 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
  },
  reasonItem: {
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    marginTop: 6,
  },
  reasonActive: {
    backgroundColor: "#E8EEF5",
    borderColor: COLORS.primary,
  },
});
