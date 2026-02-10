import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */
type Stats = {
  machines: {
    total: number;
    running: number;
    down: number;
  };
  downtime: {
    active: number;
  };
};

export default function ManagerAnalytics() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await api.dashboardStats();
      setStats(res);
    } catch (err) {
      console.log("ANALYTICS ERROR:", err);
    }
  };

  if (!stats) {
    return (
      <View style={styles.center}>
        <Text>Loading analytics…</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ---------- HEADER ---------- */}
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>
          Operational overview & performance
        </Text>
      </View>

      {/* ---------- PRIMARY KPI ---------- */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Active Downtimes</Text>
        <Text style={styles.heroValue}>
          {stats.downtime.active}
        </Text>
      </View>

      {/* ---------- MACHINE STATS ---------- */}
      <Text style={styles.sectionTitle}>Machine Status</Text>

      <View style={styles.row}>
        <View style={[styles.card, styles.cardNeutral]}>
          <Text style={styles.cardLabel}>Total</Text>
          <Text style={styles.cardValue}>
            {stats.machines.total}
          </Text>
        </View>

        <View style={[styles.card, styles.cardGreen]}>
          <Text style={styles.cardLabel}>Running</Text>
          <Text style={styles.cardValue}>
            {stats.machines.running}
          </Text>
        </View>
      </View>

      <View style={[styles.card, styles.cardRed]}>
        <Text style={styles.cardLabel}>Down</Text>
        <Text style={styles.cardValue}>
          {stats.machines.down}
        </Text>
      </View>

      {/* ---------- INSIGHT ---------- */}
      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>Insight</Text>
        <Text style={styles.insightText}>
          Machines marked as DOWN are contributing directly to active
          downtime count. Focus on restoring these to improve
          productivity.
        </Text>
      </View>
    </ScrollView>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 16,
    marginTop: 40, // ✅ SAFE AREA / NOTCH FIX
  },

  /* Header */
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#64748b",
  },

  /* Hero */
  heroCard: {
    backgroundColor: "#020617",
    borderRadius: 20,
    padding: 24,
    marginBottom: 28,
  },
  heroLabel: {
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: "600",
  },
  heroValue: {
    marginTop: 8,
    fontSize: 42,
    fontWeight: "900",
    color: "#ffffff",
  },

  /* Sections */
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#0f172a",
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  /* Cards */
  card: {
    flex: 1,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    elevation: 3,
  },
  cardNeutral: {
    backgroundColor: "#ffffff",
  },
  cardGreen: {
    backgroundColor: "#ecfdf5",
  },
  cardRed: {
    backgroundColor: "#fef2f2",
  },
  cardLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
  cardValue: {
    marginTop: 6,
    fontSize: 28,
    fontWeight: "800",
    color: "#020617",
  },

  /* Insight */
  insightCard: {
    marginTop: 12,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    elevation: 2,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 6,
    color: "#0f172a",
  },
  insightText: {
    fontSize: 13,
    lineHeight: 20,
    color: "#475569",
  },

  /* Loading */
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
