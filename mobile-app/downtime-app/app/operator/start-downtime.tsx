import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { api } from "../lib/api";

export default function StartDowntime() {
  const { machineId } = useLocalSearchParams<{ machineId: string }>();

  const [reasons, setReasons] = useState<any[]>([]);
  const [reasonId, setReasonId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReasons();
  }, []);

  const loadReasons = async () => {
    try {
      const res = await api.getDowntimeReasons();
      setReasons(res);
    } catch {
      alert("Failed to load downtime reasons");
    }
  };

  const handleStart = async () => {
    if (!reasonId) {
      alert("Please select a downtime reason");
      return;
    }

    try {
      setLoading(true);
      await api.startDowntime({
        machineId,
        reasonId,
      });

      alert("Downtime started successfully");
      router.replace("/operator/home");
    } catch (err: any) {
      alert(err.message || "Failed to start downtime");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Start Downtime</Text>

      <Text style={styles.label}>Select Reason</Text>

      <View style={styles.pickerBox}>
        <Picker
          selectedValue={reasonId}
          onValueChange={(v) => setReasonId(v)}
        >
          <Picker.Item label="-- Select Reason --" value="" />
          {reasons.map((r) => (
            <Picker.Item
              key={r._id}
              label={`${r.category} • ${r.label}`}
              value={r._id}
            />
          ))}
        </Picker>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          (!reasonId || loading) && { opacity: 0.6 },
        ]}
        onPress={handleStart}
        disabled={!reasonId || loading}
      >
        {loading ? (
          <ActivityIndicator color="#020617" />
        ) : (
          <Text style={styles.buttonText}>Confirm Downtime</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#f8fafc",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    color: "#020617",
  },
  label: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 6,
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#020617",
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: "#f8fafc",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 15,
  },
});
