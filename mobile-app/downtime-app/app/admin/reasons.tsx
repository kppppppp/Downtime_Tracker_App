import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */
type Reason = {
  _id: string;
  label: string;
  category?: string;
  active: boolean;
};

/* ---------- CATEGORY CONFIG ---------- */
const CATEGORY_COLORS: Record<string, string> = {
  Electrical: "#2563eb",
  Mechanical: "#7c3aed",
  Quality: "#f59e0b",
  Safety: "#dc2626",
  Other: "#64748b",
};

const CATEGORY_ICONS: Record<string, any> = {
  Electrical: "flash-outline",
  Mechanical: "settings-outline",
  Quality: "checkmark-circle-outline",
  Safety: "warning-outline",
  Other: "pricetag-outline",
};

export default function DowntimeReasons() {
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  const [reasons, setReasons] = useState<Reason[]>([]);

  useEffect(() => {
    loadReasons();
  }, []);

  const loadReasons = async () => {
    const res = await api.getDowntimeReasons();
    setReasons(Array.isArray(res) ? res : []);
  };

  const addReason = async () => {
    if (!label.trim()) return;

    await api.addDowntimeReason({
      label: label.trim(),
      category: category.trim(),
    });

    setLabel("");
    setCategory("");
    loadReasons();
  };

  const toggleReason = async (id: string) => {
    await api.toggleDowntimeReason(id);
    loadReasons();
  };

  const filteredReasons = useMemo(() => {
    return reasons.filter((r) => {
      const matchesSearch = r.label
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesFilter = filter ? r.category === filter : true;
      return matchesSearch && matchesFilter;
    });
  }, [reasons, search, filter]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Downtime Reasons</Text>

      {/* ADD */}
      <View style={styles.card}>
        <Text style={styles.section}>Add New Reason</Text>

        <TextInput
          placeholder="Reason label"
          value={label}
          onChangeText={setLabel}
          style={styles.input}
        />

        <TextInput
          placeholder="Category (Electrical, Mechanical, etc)"
          value={category}
          onChangeText={setCategory}
          style={styles.input}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={addReason}>
          <Text style={styles.primaryText}>Add Reason</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH */}
      <TextInput
        placeholder="Search reasons..."
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* FILTER */}
      <View style={styles.filterRow}>
        {Object.keys(CATEGORY_COLORS).map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setFilter(filter === cat ? null : cat)}
            style={[
              styles.filterChip,
              filter === cat && {
                backgroundColor: CATEGORY_COLORS[cat],
              },
            ]}
          >
            <Text
              style={{
                color: filter === cat ? "#fff" : "#0f172a",
                fontWeight: "600",
              }}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* LIST */}
      <FlatList
        data={filteredReasons}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => {
          const cat = item.category || "Other";
          return (
            <View style={styles.reasonCard}>
              <View style={styles.iconWrap}>
                <Ionicons
                  name={CATEGORY_ICONS[cat] || CATEGORY_ICONS.Other}
                  size={20}
                  color={CATEGORY_COLORS[cat] || "#64748b"}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.reasonLabel}>{item.label}</Text>
                <View style={styles.metaRow}>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: CATEGORY_COLORS[cat] },
                    ]}
                  >
                    <Text style={styles.badgeText}>{cat}</Text>
                  </View>
                  <Text style={styles.status}>
                    {item.active ? "Active" : "Disabled"}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => toggleReason(item._id)}
                style={[
                  styles.toggleBtn,
                  !item.active && styles.enableBtn,
                ]}
              >
                <Text style={styles.toggleText}>
                  {item.active ? "Disable" : "Enable"}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
    color: "#0f172a",
  },
  section: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#f1f5f9",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 12,
  },
  primaryText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
  search: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    backgroundColor: "#e5e7eb",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  reasonCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  reasonLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  status: {
    fontSize: 12,
    color: "#64748b",
  },
  toggleBtn: {
    backgroundColor: "#dc2626",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  enableBtn: {
    backgroundColor: "#16a34a",
  },
  toggleText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
});
