import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
} from "react-native";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
  active: boolean;
};

export default function OperationsScreen() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);

  // Downtime modal state
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [reason, setReason] = useState("");

  // Add machine form
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");

  useEffect(() => {
    loadMachines();
  }, []);

  const loadMachines = async () => {
    try {
      const res = await api.getMachines();
      setMachines(res ?? []);
      setLoading(false);
    } catch {
      alert("Failed to load machines");
      setLoading(false);
    }
  };

  /* ▶️ START DOWNTIME */
  const startDowntime = async () => {
    if (!reason || !selectedMachine) {
      alert("Please enter downtime reason");
      return;
    }

    try {
      await api.startDowntime({
        machineId: selectedMachine._id,
        reason,
      });

      alert("Downtime started");
      setSelectedMachine(null);
      setReason("");
      loadMachines();
    } catch {
      alert("Failed to start downtime");
    }
  };

  /* ⏹ END DOWNTIME */
  const endDowntime = async (machineId: string) => {
    try {
      const active = await api.getActiveDowntimes();
      const dt = active.find(
        (d: any) => d.machineId._id === machineId
      );

      if (!dt) {
        alert("No active downtime found");
        return;
      }

      await api.endDowntime(dt._id);
      alert("Downtime ended");
      loadMachines();
    } catch {
      alert("Failed to end downtime");
    }
  };

  /* ➕ ADD MACHINE */
  const addMachine = async () => {
    if (!name || !department) {
      alert("Fill all fields");
      return;
    }

    try {
      await api.addMachine({ name, department });
      alert("Machine added");
      setName("");
      setDepartment("");
      loadMachines();
    } catch {
      alert("Failed to add machine");
    }
  };

  /* 🔁 REMOVE / RESTORE MACHINE */
  const toggleMachine = async (machineId: string) => {
    try {
      await api.toggleMachine(machineId);
      loadMachines();
    } catch {
      alert("Failed to update machine");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading operations...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={machines}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Operations</Text>

            {/* ADD MACHINE */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Add New Machine</Text>

              <TextInput
                placeholder="Machine Name"
                value={name}
                onChangeText={setName}
                style={styles.input}
              />
              <TextInput
                placeholder="Department"
                value={department}
                onChangeText={setDepartment}
                style={styles.input}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={addMachine}
              >
                <Text style={styles.buttonText}>Add Machine</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Machine List</Text>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.machineRow}>
            <Text style={styles.bold}>{item.name}</Text>
            <Text>Department: {item.department}</Text>

            <Text
              style={{
                color:
                  item.status === "RUN" ? "#16a34a" : "#dc2626",
                fontWeight: "600",
              }}
            >
              Status: {item.status}
            </Text>

            {/* START / END DOWNTIME */}
            {item.status === "RUN" ? (
              <TouchableOpacity
                style={styles.downtimeBtn}
                onPress={() => setSelectedMachine(item)}
              >
                <Text style={styles.statusText}>
                  Start Downtime
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.endBtn}
                onPress={() => endDowntime(item._id)}
              >
                <Text style={styles.statusText}>
                  End Downtime
                </Text>
              </TouchableOpacity>
            )}

            {/* REMOVE / RESTORE */}
            <TouchableOpacity
              style={[
                styles.statusBtn,
                {
                  backgroundColor: item.active
                    ? "#dc2626"
                    : "#16a34a",
                },
              ]}
              onPress={() => toggleMachine(item._id)}
            >
              <Text style={styles.statusText}>
                {item.active ? "Remove Machine" : "Restore Machine"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* DOWNTIME MODAL */}
      {selectedMachine && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>
              Start Downtime – {selectedMachine.name}
            </Text>

            <TextInput
              placeholder="Downtime reason"
              value={reason}
              onChangeText={setReason}
              style={styles.input}
            />

            <TouchableOpacity
              style={styles.button}
              onPress={startDowntime}
            >
              <Text style={styles.buttonText}>Confirm</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setSelectedMachine(null);
                setReason("");
              }}
            >
              <Text style={{ textAlign: "center", marginTop: 8 }}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  title: { fontSize: 22, fontWeight: "bold", marginBottom: 12 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 10,
  },

  card: {
    backgroundColor: "#f1f5f9",
    padding: 16,
    borderRadius: 10,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8 },

  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    backgroundColor: "#fff",
  },

  button: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  machineRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  bold: { fontWeight: "600" },

  statusBtn: {
    marginTop: 6,
    padding: 8,
    borderRadius: 6,
    alignSelf: "flex-start",
    backgroundColor: "#6b7280",
  },

  downtimeBtn: {
    marginTop: 6,
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#f59e0b",
    alignSelf: "flex-start",
  },

  endBtn: {
    marginTop: 6,
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#dc2626",
    alignSelf: "flex-start",
  },

  statusText: {
    color: "#fff",
    fontWeight: "bold",
  },

  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modal: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
  },
});
