import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from "react-native";
import { useEffect, useMemo, useState } from "react";
import { router } from "expo-router";
import { api } from "../lib/api";

type Machine = {
  _id: string;
  name: string;
  department: string;
};

type Downtime = {
  _id: string;
  machineId: string | { _id: string };
  status: "ACTIVE" | "CLOSED";
};

type Filter = "ALL" | "RUN" | "DOWN";

export default function ManagerDashboard() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [downtimes, setDowntimes] = useState<Downtime[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const m = await api.getMachines();
    const d = await api.getActiveDowntimes();
    setMachines(Array.isArray(m) ? m : []);
    setDowntimes(Array.isArray(d) ? d : []);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const getActiveDowntime = (machineId: string) =>
    downtimes.find((d) => {
      const id =
        typeof d.machineId === "string"
          ? d.machineId
          : d.machineId?._id;
      return id === machineId && d.status === "ACTIVE";
    });

  const stats = useMemo(() => {
    let run = 0;
    let down = 0;
    machines.forEach((m) =>
      getActiveDowntime(m._id) ? down++ : run++
    );
    return { run, down, total: machines.length };
  }, [machines, downtimes]);

  const filteredMachines = useMemo(() => {
    return machines.filter((m) => {
      const isDown = !!getActiveDowntime(m._id);
      const status: Filter = isDown ? "DOWN" : "RUN";

      if (filter !== "ALL" && filter !== status) return false;

      const q = search.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
      );
    });
  }, [machines, downtimes, search, filter]);

  const endDowntime = async (id: string) => {
    await api.endDowntime(id);
    load();
  };

  const renderItem = ({ item }: { item: Machine }) => {
    const downtime = getActiveDowntime(item._id);
    const isDown = !!downtime;

    return (
      <View style={styles.card}>
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.dept}>{item.department}</Text>
          </View>

          <View
            style={[
              styles.badge,
              isDown ? styles.badgeDown : styles.badgeRun,
            ]}
          >
            <Text style={styles.badgeText}>
              {isDown ? "DOWN" : "RUN"}
            </Text>
          </View>
        </View>

        {isDown ? (
          <TouchableOpacity
            style={styles.endBtn}
            onPress={() => endDowntime(downtime!._id)}
            activeOpacity={0.8}
          >
            <Text style={styles.btnText}>End Downtime</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() =>
              router.push({
                pathname: "/manager/start-downtime",
                params: { machineId: item._id },
              })
            }
            activeOpacity={0.8}
          >
            <Text style={styles.btnText}>Start Downtime</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manager Dashboard</Text>

      {/* KPI */}
      <View style={styles.kpiRow}>
        <KPI label="Total" value={stats.total} />
        <KPI label="RUN" value={stats.run} color="#16a34a" />
        <KPI label="DOWN" value={stats.down} color="#dc2626" />
      </View>

      {/* SEARCH */}
      <TextInput
        placeholder="Search machine or department"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* FILTER */}
      <View style={styles.filterRow}>
        {(["ALL", "RUN", "DOWN"] as Filter[]).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterBtn,
              filter === f && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredMachines}
        keyExtractor={(i) => i._id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2563eb"
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

/* ---------- KPI COMPONENT ---------- */
function KPI({
  label,
  value,
  color = "#0f172a",
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <View style={styles.kpi}>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 40,
    backgroundColor: "#f8fafc",
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 10,
    color: "#0f172a",
  },
  kpiRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  kpi: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    elevation: 2,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  kpiLabel: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  search: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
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
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  dept: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeRun: {
    backgroundColor: "#dcfce7",
  },
  badgeDown: {
    backgroundColor: "#fee2e2",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  startBtn: {
    marginTop: 12,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 10,
  },
  endBtn: {
    marginTop: 12,
    backgroundColor: "#dc2626",
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: {
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "700",
  },
});
