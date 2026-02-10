import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { api } from "../lib/api";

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

export default function AdminAnalytics() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await api.dashboardStats();
      setStats(res);
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- CSV EXPORT (REAL FILE) ---------- */
  const exportCSV = async () => {
    try {
      const csv = await api.exportDowntimeCSV();

      const fileUri =
        FileSystem.cacheDirectory +
        `downtime-report-${Date.now()}.csv`;

      await FileSystem.writeAsStringAsync(fileUri, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert(
          "Exported",
          "CSV saved at:\n" + fileUri
        );
      }
    } catch (err: any) {
      Alert.alert("Export Failed", err.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Analytics</Text>

      {/* ---------- KPI GRID ---------- */}
      <View style={styles.kpiRow}>
        <KpiCard
          label="Total Machines"
          value={stats.machines.total}
        />
        <KpiCard
          label="Running"
          value={stats.machines.running}
          color={COLORS.success}
        />
        <KpiCard
          label="Down"
          value={stats.machines.down}
          color={COLORS.danger}
        />
        <KpiCard
          label="Active Downtime"
          value={stats.downtime.active}
          color={COLORS.danger}
        />
      </View>

      {/* ---------- SYSTEM HEALTH ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          System Health
        </Text>

        {stats.machines.down > 0 ? (
          <Text style={styles.alert}>
            ⚠ {stats.machines.down} machine(s)
            currently down. Immediate action
            recommended.
          </Text>
        ) : (
          <Text style={styles.success}>
            ✓ All machines are running normally.
          </Text>
        )}
      </View>

      {/* ---------- CSV EXPORT ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Data Export
        </Text>

        <Text style={styles.muted}>
          Export downtime records for audits,
          reporting, and analysis.
        </Text>

        <TouchableOpacity
          style={styles.exportBtn}
          onPress={exportCSV}
        >
          <Text style={styles.btnText}>
            Export Downtime CSV
          </Text>
        </TouchableOpacity>
      </View>

      {/* ---------- DOWNTIME TRENDS ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Downtime Trends
        </Text>

        <View style={styles.chartPlaceholder}>
          <Text style={styles.muted}>
            Weekly & Monthly charts will be
            displayed here.
          </Text>
        </View>
      </View>

      {/* ---------- OPERATOR PERFORMANCE ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Operator Performance
        </Text>

        <Text style={styles.muted}>
          Insights into downtime frequency per
          operator.
        </Text>

        <Text style={styles.muted}>
          Detailed rankings coming soon.
        </Text>
      </View>
    </View>
  );
}

/* ---------- KPI CARD ---------- */
function KpiCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <View style={styles.kpiCard}>
      <Text
        style={[
          styles.kpiValue,
          color && { color },
        ]}
      >
        {value}
      </Text>
      <Text style={styles.kpiLabel}>
        {label}
      </Text>
    </View>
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
    marginBottom: 16,
    color: COLORS.text,
  },

  kpiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  kpiCard: {
    backgroundColor: COLORS.card,
    width: "23%",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
  },
  kpiLabel: {
    fontSize: 11,
    color: COLORS.muted,
    textAlign: "center",
  },

  card: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
    color: COLORS.text,
  },

  alert: {
    color: COLORS.danger,
    fontWeight: "600",
  },
  success: {
    color: COLORS.success,
    fontWeight: "600",
  },
  muted: {
    color: COLORS.muted,
    fontSize: 12,
    marginBottom: 10,
  },

  exportBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 4,
  },
  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },

  chartPlaceholder: {
    height: 160,
    borderRadius: 10,
    backgroundColor: "#F1F1F1",
    justifyContent: "center",
    alignItems: "center",
  },
});
