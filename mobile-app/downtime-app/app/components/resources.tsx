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

type Role = "ADMIN" | "MANAGER" | "OPERATOR";

type StaffItem = {
  id: string;
  name: string;
  username: string;
  role: Role;
  downtimeCount: number;
  lastDowntimeAt: string | null;
  active: boolean;
};

export default function ResourcesScreen() {
  const [stats, setStats] = useState<any>(null);
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Add user form
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("OPERATOR");

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      const statsRes = await api.dashboardStats();
      const staffRes = await api.getStaffOverview();

      setStats(statsRes ?? {});
      setStaff(staffRes ?? []);
      setLoading(false);
    } catch {
      alert("Failed to load resources");
      setLoading(false);
    }
  };

  const createUser = async () => {
    if (!name || !username || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      await api.createUser({ name, username, password, role });
      alert("User created");

      setName("");
      setUsername("");
      setPassword("");
      setRole("OPERATOR");

      loadResources();
    } catch (err: any) {
      alert(err.message || "Failed to create user");
    }
  };

  const toggleUser = async (userId: string) => {
    try {
      await api.toggleUserActive(userId);
      loadResources();
    } catch {
      alert("Failed to update user status");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading resources...</Text>
      </View>
    );
  }

  const operatorsCount = stats?.users?.OPERATOR ?? 0;
  const managersCount = stats?.users?.MANAGER ?? 0;

  return (
    <FlatList
      data={staff}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <>
          <Text style={styles.title}>Resources</Text>

          {/* STAFF OVERVIEW */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Staff Overview</Text>
            <Text>Operators: {operatorsCount}</Text>
            <Text>Managers: {managersCount}</Text>
          </View>

          {/* ADD USER */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add New User</Text>

            <TextInput
              placeholder="Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
            <TextInput
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
            />
            <TextInput
              placeholder="Password"
              value={password}
              secureTextEntry
              onChangeText={setPassword}
              style={styles.input}
            />

            <View style={styles.roleRow}>
              {(["OPERATOR", "MANAGER", "ADMIN"] as Role[]).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.roleBtn,
                    role === r && styles.roleBtnActive,
                  ]}
                  onPress={() => setRole(r)}
                >
                  <Text
                    style={{
                      color: role === r ? "#fff" : "#000",
                      fontWeight: "600",
                    }}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.button} onPress={createUser}>
              <Text style={styles.buttonText}>Create User</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Staff List</Text>
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.staffRow}>
          <Text
            style={[
              styles.bold,
              { color: item.active ? "#000" : "#9ca3af" },
            ]}
          >
            {item.name} ({item.role})
          </Text>

          <Text>Username: {item.username}</Text>
          <Text>Downtimes: {item.downtimeCount}</Text>

          <Text>
            Last Activity:{" "}
            {item.lastDowntimeAt
              ? new Date(item.lastDowntimeAt).toLocaleString()
              : "No downtime yet"}
          </Text>

          <TouchableOpacity
            style={[
              styles.statusBtn,
              {
                backgroundColor: item.active
                  ? "#dc2626"
                  : "#16a34a",
              },
            ]}
            onPress={() => toggleUser(item.id)}
          >
            <Text style={styles.statusText}>
              {item.active ? "Remove User" : "Restore User"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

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

  roleRow: { flexDirection: "row", marginBottom: 8 },
  roleBtn: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  roleBtnActive: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },

  staffRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  statusBtn: {
    marginTop: 6,
    padding: 8,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  statusText: {
    color: "#fff",
    fontWeight: "bold",
  },

  bold: { fontWeight: "600" },
});
