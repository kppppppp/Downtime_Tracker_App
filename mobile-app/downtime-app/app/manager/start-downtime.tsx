import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { api } from "../lib/api";

type Reason = {
  _id: string;
  label: string;
  active?: boolean;
};

export default function ManagerStartDowntime() {
  const { machineId } = useLocalSearchParams<{ machineId: string }>();

  const [reasons, setReasons] = useState<Reason[]>([]);
  const [reasonId, setReasonId] = useState<string>("");

  useEffect(() => {
    loadReasons();
  }, []);

  const loadReasons = async () => {
    try {
      const res = await api.getDowntimeReasons();
      setReasons(
        Array.isArray(res) ? res.filter((r) => r.active !== false) : []
      );
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  const startDowntime = async () => {
    if (!reasonId) {
      Alert.alert("Select Reason", "Please select a downtime reason");
      return;
    }

    try {
      await api.startDowntime({
        machineId: machineId!,
        reasonId,
      });

      router.back(); // return to manager dashboard
    } catch (err: any) {
      Alert.alert("Failed to start downtime", err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Start Downtime</Text>

      <Text style={styles.label}>Downtime Reason</Text>

      <View style={styles.pickerBox}>
        <Picker
          selectedValue={reasonId}
          onValueChange={(v) => setReasonId(v)}
        >
          <Picker.Item label="Select reason..." value="" />
          {reasons.map((r) => (
            <Picker.Item
              key={r._id}
              label={r.label}
              value={r._id}
            />
          ))}
        </Picker>
      </View>

      <TouchableOpacity style={styles.button} onPress={startDowntime}>
        <Text style={styles.btnText}>Start Downtime</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 20,
    color: "#0f172a",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#0f172a",
  },
  pickerBox: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 12,
  },
  btnText: {
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "700",
  },
});
