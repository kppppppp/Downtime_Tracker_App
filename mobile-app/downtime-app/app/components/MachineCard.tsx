import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

/* ---------- TYPES ---------- */
type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
};

type Downtime = {
  _id: string;
  reasonLabel: string;
  startTime: string;
  status: "ACTIVE" | "CLOSED" | "ARCHIVED";
};

type Props = {
  machine: Machine;
  role: "ADMIN" | "MANAGER" | "OPERATOR";
  downtime: Downtime | null;
  onStartDowntime?: () => void;
  onEndDowntime?: (downtimeId: string) => void;
};

/* ---------- COMPONENT ---------- */
export default function MachineCard({
  machine,
  role,
  downtime,
  onStartDowntime,
  onEndDowntime,
}: Props) {
  const isDown = machine.status === "DOWN";

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isDown ? "#fee2e2" : "#dcfce7" },
      ]}
    >
      <Text style={styles.machineName}>{machine.name}</Text>
      <Text style={styles.department}>{machine.department}</Text>

      <Text style={styles.status}>
        Status:{" "}
        <Text style={{ fontWeight: "bold" }}>
          {isDown ? "DOWN" : "RUNNING"}
        </Text>
      </Text>

      {/* Downtime Info */}
      {downtime && (
        <View style={styles.downtimeBox}>
          <Text style={styles.downtimeText}>
            Reason: {downtime.reasonLabel}
          </Text>
          <Text style={styles.downtimeText}>
            Started: {new Date(downtime.startTime).toLocaleTimeString()}
          </Text>
        </View>
      )}

      {/* OPERATOR → Start Downtime */}
      {!isDown && role === "OPERATOR" && onStartDowntime && (
        <TouchableOpacity style={styles.button} onPress={onStartDowntime}>
          <Text style={styles.buttonText}>Start Downtime</Text>
        </TouchableOpacity>
      )}

      {/* MANAGER → End Downtime */}
      {isDown &&
        role === "MANAGER" &&
        downtime &&
        downtime.status === "ACTIVE" &&
        onEndDowntime && (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#16a34a" }]}
            onPress={() => onEndDowntime(downtime._id)}
          >
            <Text style={styles.buttonText}>End Downtime</Text>
          </TouchableOpacity>
        )}
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    padding: 12,
    borderRadius: 12,
    elevation: 2,
  },
  machineName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  department: {
    fontSize: 13,
    color: "#555",
    marginBottom: 6,
  },
  status: {
    fontSize: 14,
    marginBottom: 6,
  },
  downtimeBox: {
    backgroundColor: "#fff",
    padding: 6,
    borderRadius: 6,
    marginBottom: 8,
  },
  downtimeText: {
    fontSize: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 8,
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});
