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
type User = {
  _id: string;
  name: string;
  username: string;
  role: "OPERATOR" | "MANAGER" | "ADMIN";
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

export default function AdminStaff() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] =
    useState<"OPERATOR" | "MANAGER">("OPERATOR");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const res = await api.getStaffOverview();
    setUsers(Array.isArray(res) ? res : []);
  };

  const createUser = async () => {
    if (!name || !username || !password) {
      alert("All fields are required");
      return;
    }

    try {
      await api.createUser({
        name: name.trim(),
        username: username.trim(),
        password,
        role,
      });

      setName("");
      setUsername("");
      setPassword("");
      setRole("OPERATOR");
      loadUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Staff Management</Text>

      {/* ---------- ADD USER ---------- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add New User</Text>

        <TextInput
          placeholder="Full Name"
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
          placeholder="Temporary Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <View style={styles.roleRow}>
          <RoleButton
            label="Operator"
            active={role === "OPERATOR"}
            onPress={() => setRole("OPERATOR")}
          />
          <RoleButton
            label="Manager"
            active={role === "MANAGER"}
            onPress={() => setRole("MANAGER")}
          />
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={createUser}
        >
          <Text style={styles.btnText}>Create User</Text>
        </TouchableOpacity>
      </View>

      {/* ---------- STAFF LIST ---------- */}
      <Text style={styles.sectionTitle}>Staff List</Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.muted}>
                @{item.username}
              </Text>
            </View>

            <View
              style={[
                styles.roleChip,
                {
                  backgroundColor:
                    item.role === "MANAGER"
                      ? "#E8EEF5"
                      : "#E6F4EA",
                },
              ]}
            >
              <Text
                style={{
                  fontWeight: "600",
                  color:
                    item.role === "MANAGER"
                      ? COLORS.primary
                      : "#137333",
                }}
              >
                {item.role}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.muted}>
            No staff found.
          </Text>
        }
      />
    </View>
  );
}

/* ---------- ROLE BUTTON ---------- */
function RoleButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.roleBtn,
        active && styles.roleActive,
      ]}
    >
      <Text
        style={{
          color: active ? "#ffffff" : COLORS.text,
          fontWeight: "600",
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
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

  roleRow: {
    flexDirection: "row",
    gap: 10,
    marginVertical: 10,
  },

  roleBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#DADADA",
    alignItems: "center",
  },

  roleActive: {
    backgroundColor: COLORS.primary,
  },

  primaryBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 6,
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

  userCard: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  userName: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  muted: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },

  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
});
