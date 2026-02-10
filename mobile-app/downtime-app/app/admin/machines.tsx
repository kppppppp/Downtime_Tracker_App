import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */
type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
};

/* ---------- COLORS ---------- */
const COLORS = {
  bg: "#FAFAFA",
  card: "#E0E0E0",
  text: "#2E2E2E",
  muted: "#6B6B6B",
  primary: "#2F5D8A",
  danger: "#C65A2E",
  border: "#D0D0D0",
};

export default function AdminMachines() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");

  useEffect(() => {
    loadMachines();
  }, []);

  const loadMachines = async () => {
    const res = await api.getMachines();
    setMachines(Array.isArray(res) ? res : []);
  };

  const addMachine = async () => {
    if (!name || !department) {
      alert("Machine name and department are required");
      return;
    }

    try {
      await api.addMachine({
        name: name.trim(),
        department: department.trim(),
      });

      setName("");
      setDepartment("");
      loadMachines();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Machines</Text>

      {/* ---------- ADD MACHINE ---------- */}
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
          style={styles.primaryBtn}
          onPress={addMachine}
        >
          <Text style={styles.btnText}>Add Machine</Text>
        </TouchableOpacity>
      </View>

      {/* ---------- MACHINE LIST ---------- */}
      <Text style={styles.sectionTitle}>Machine List</Text>

      <FlatList
        data={machines}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.machineCard}>
            <View>
              <Text style={styles.machineName}>{item.name}</Text>
              <Text style={styles.muted}>{item.department}</Text>
            </View>

            <View
              style={[
                styles.statusChip,
                {
                  backgroundColor:
                    item.status === "RUN"
                      ? "#E6F4EA"
                      : "#FDECEA",
                },
              ]}
            >
              <Text
                style={{
                  fontWeight: "600",
                  color:
                    item.status === "RUN"
                      ? "#137333"
                      : COLORS.danger,
                }}
              >
                {item.status}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.muted}>No machines added yet.</Text>
        }
      />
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

  title: {
    fontSize: 24,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 16,
  },

  card: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 12,
    marginBottom: 18,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    color: COLORS.text,
  },

  input: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },

  primaryBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 4,
  },

  btnText: {
    color: "#ffffff",
    fontWeight: "600",
    textAlign: "center",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: COLORS.text,
  },

  machineCard: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  machineName: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  muted: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },

  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
});
