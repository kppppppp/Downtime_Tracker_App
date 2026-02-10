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
import DateTimePicker from "@react-native-community/datetimepicker";
import { api } from "../lib/api";

type Downtime = {
  _id: string;
  machineId: {
    name: string;
    department: string;
  };
  reasonLabel: string;
  startTime: string;
  endTime?: string;
  status: "ACTIVE" | "CLOSED";
};

type StatusFilter = "ALL" | "ACTIVE" | "CLOSED";

export default function ManagerHistory() {
  const [history, setHistory] = useState<Downtime[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const res = await api.getDowntimeHistory();
    setHistory(Array.isArray(res) ? res : []);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("ALL");
    setFromDate(null);
    setToDate(null);
  };

  const filteredHistory = useMemo(() => {
    return history.filter((d) => {
      if (status !== "ALL" && d.status !== status) return false;

      const start = new Date(d.startTime);
      start.setHours(0, 0, 0, 0);

      if (fromDate) {
        const f = new Date(fromDate);
        f.setHours(0, 0, 0, 0);
        if (start < f) return false;
      }

      if (toDate) {
        const t = new Date(toDate);
        t.setHours(23, 59, 59, 999);
        if (start > t) return false;
      }

      const q = search.toLowerCase();
      return (
        d.machineId.name.toLowerCase().includes(q) ||
        d.machineId.department.toLowerCase().includes(q) ||
        d.reasonLabel.toLowerCase().includes(q)
      );
    });
  }, [history, search, status, fromDate, toDate]);

  const renderItem = ({ item }: { item: Downtime }) => {
    const duration =
      item.endTime
        ? Math.round(
            (new Date(item.endTime).getTime() -
              new Date(item.startTime).getTime()) /
              60000
          )
        : null;

    return (
      <View style={styles.card}>
        <Text style={styles.machine}>{item.machineId.name}</Text>
        <Text style={styles.meta}>
          {item.machineId.department} • {item.reasonLabel}
        </Text>

        <Text style={styles.time}>
          Start: {new Date(item.startTime).toLocaleString()}
        </Text>

        {item.endTime && (
          <Text style={styles.time}>
            End: {new Date(item.endTime).toLocaleString()}
          </Text>
        )}

        {duration !== null && (
          <Text style={styles.duration}>
            Duration: {duration} min
          </Text>
        )}

        <View
          style={[
            styles.statusBadge,
            item.status === "ACTIVE"
              ? styles.activeBadge
              : styles.closedBadge,
          ]}
        >
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Downtime History</Text>

      {/* SEARCH */}
      <TextInput
        placeholder="Search machine / reason"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* STATUS FILTER */}
      <View style={styles.filterRow}>
        {(["ALL", "ACTIVE", "CLOSED"] as StatusFilter[]).map((s) => (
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

      {/* DATE FILTER */}
      <View style={styles.dateRow}>
        <TouchableOpacity
          style={styles.dateBtn}
          onPress={() => setShowFromPicker(true)}
        >
          <Text style={styles.dateText}>
            From: {fromDate ? fromDate.toDateString() : "Any"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dateBtn}
          onPress={() => setShowToPicker(true)}
        >
          <Text style={styles.dateText}>
            To: {toDate ? toDate.toDateString() : "Any"}
          </Text>
        </TouchableOpacity>
      </View>

      {showFromPicker && (
        <DateTimePicker
          value={fromDate ?? new Date()}
          mode="date"
          onChange={(_, date) => {
            setShowFromPicker(false);
            if (date) setFromDate(date);
          }}
        />
      )}

      {showToPicker && (
        <DateTimePicker
          value={toDate ?? new Date()}
          mode="date"
          onChange={(_, date) => {
            setShowToPicker(false);
            if (date) setToDate(date);
          }}
        />
      )}

      {/* CLEAR FILTERS */}
      <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
        <Text style={styles.clearText}>Clear Filters</Text>
      </TouchableOpacity>

      <FlatList
        data={filteredHistory}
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
  search: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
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
  dateRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  dateBtn: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 10,
    borderRadius: 10,
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0f172a",
    textAlign: "center",
  },
  clearBtn: {
    backgroundColor: "#e5e7eb",
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 12,
  },
  clearText: {
    textAlign: "center",
    fontWeight: "700",
    color: "#0f172a",
    fontSize: 13,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  machine: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  meta: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 6,
  },
  time: {
    fontSize: 12,
    color: "#334155",
  },
  duration: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
    color: "#0f172a",
  },
  statusBadge: {
    marginTop: 8,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activeBadge: {
    backgroundColor: "#fde68a",
  },
  closedBadge: {
    backgroundColor: "#dcfce7",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
