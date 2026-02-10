import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
} from "react-native";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */
type Downtime = {
  _id: string;
  machineId: {
    name: string;
    department: string;
  };
  operatorId?: {
    username: string;
  };
  reasonLabel: string;
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  status: "ACTIVE" | "CLOSED" | "ARCHIVED";
};

/* ---------- COLORS ---------- */
const COLORS = {
  bg: "#FAFAFA",
  card: "#E0E0E0",
  text: "#2E2E2E",
  muted: "#6B6B6B",
  primary: "#2F5D8A",
  danger: "#C65A2E",
  success: "#137333",
  border: "#D0D0D0",
};

const FILTERS = ["ALL", "ACTIVE", "CLOSED", "ARCHIVED"] as const;
type FilterType = typeof FILTERS[number];

const SORTS = [
  "NEWEST",
  "OLDEST",
  "LONGEST",
  "SHORTEST",
] as const;
type SortType = typeof SORTS[number];

export default function AdminDowntime() {
  const [downtimes, setDowntimes] = useState<Downtime[]>([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortType>("NEWEST");

  useEffect(() => {
    loadDowntimes();
  }, []);

  const loadDowntimes = async () => {
    try {
      const res = await api.getActiveDowntimes();
      setDowntimes(Array.isArray(res) ? res : []);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEndDowntime = async (id: string) => {
    Alert.alert(
      "End Downtime",
      "Are you sure you want to end this downtime?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "End",
          style: "destructive",
          onPress: async () => {
            try {
              await api.endDowntime(id);
              loadDowntimes();
            } catch {
              Alert.alert("Failed", "Unable to end downtime");
            }
          },
        },
      ]
    );
  };

  /* ---------- FILTER + SEARCH ---------- */
  const filtered = downtimes.filter((d) => {
    const matchesFilter =
      filter === "ALL" || d.status === filter;

    const q = search.toLowerCase();

    const matchesSearch =
      d.machineId.name.toLowerCase().includes(q) ||
      d.machineId.department.toLowerCase().includes(q) ||
      d.reasonLabel.toLowerCase().includes(q) ||
      d.operatorId?.username?.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  /* ---------- SORT ---------- */
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "NEWEST") {
      return (
        new Date(b.startTime).getTime() -
        new Date(a.startTime).getTime()
      );
    }

    if (sort === "OLDEST") {
      return (
        new Date(a.startTime).getTime() -
        new Date(b.startTime).getTime()
      );
    }

    if (sort === "LONGEST") {
      return (
        (b.durationMinutes ?? 0) -
        (a.durationMinutes ?? 0)
      );
    }

    if (sort === "SHORTEST") {
      return (
        (a.durationMinutes ?? 0) -
        (b.durationMinutes ?? 0)
      );
    }

    return 0;
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading downtimes...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Downtime Management</Text>

      {/* ---------- SEARCH ---------- */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search machine, operator, reason..."
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      {/* ---------- FILTER ---------- */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterBtn,
              filter === f && styles.filterActive,
            ]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={{
                fontWeight: "600",
                color:
                  filter === f ? "#fff" : COLORS.text,
              }}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ---------- SORT ---------- */}
      <View style={styles.filterRow}>
        {SORTS.map((s) => (
          <TouchableOpacity
            key={s}
            style={[
              styles.sortBtn,
              sort === s && styles.filterActive,
            ]}
            onPress={() => setSort(s)}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color:
                  sort === s ? "#fff" : COLORS.text,
              }}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ---------- LIST ---------- */}
      {sorted.length === 0 ? (
        <Text style={styles.muted}>No downtimes found.</Text>
      ) : (
        sorted.map((d) => (
          <View key={d._id} style={styles.card}>
            <Text style={styles.machine}>
              {d.machineId.name} •{" "}
              {d.machineId.department}
            </Text>

            <Text style={styles.muted}>
              Reason: {d.reasonLabel}
            </Text>
            <Text style={styles.muted}>
              Operator: {d.operatorId?.username ?? "-"}
            </Text>
            <Text style={styles.muted}>
              Started:{" "}
              {new Date(d.startTime).toLocaleString()}
            </Text>

            {d.endTime && (
              <>
                <Text style={styles.muted}>
                  Ended:{" "}
                  {new Date(d.endTime).toLocaleString()}
                </Text>
                <Text style={styles.muted}>
                  Duration: {d.durationMinutes} min
                </Text>
              </>
            )}

            <Text
              style={{
                fontWeight: "700",
                marginTop: 6,
                color:
                  d.status === "ACTIVE"
                    ? COLORS.danger
                    : d.status === "CLOSED"
                    ? COLORS.success
                    : COLORS.muted,
              }}
            >
              Status: {d.status}
            </Text>

            {d.status === "ACTIVE" && (
              <TouchableOpacity
                style={styles.endBtn}
                onPress={() =>
                  handleEndDowntime(d._id)
                }
              >
                <Text style={styles.btnText}>
                  End Downtime
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 10,
    color: COLORS.text,
  },

  searchBox: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  searchInput: {
    fontSize: 14,
    color: COLORS.text,
  },

  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  sortBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  filterActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  card: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  machine: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  muted: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  endBtn: {
    backgroundColor: COLORS.danger,
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
});
