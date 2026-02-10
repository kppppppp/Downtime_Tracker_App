import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ScrollView,
} from "react-native";
import MachineCard from "./MachineCard";

/* ---------- TYPES ---------- */
type Machine = {
  _id: string;
  name: string;
  department: string;
  status: "RUN" | "DOWN";
};

type Downtime = {
  _id: string;
  machineId: {
    _id: string;
    name: string;
  };
  reasonLabel: string;
  startTime: string;
  status: "ACTIVE" | "CLOSED" | "ARCHIVED";
};

type Props = {
  machines: Machine[];
  activeDowntimes: Downtime[];
  history: Downtime[];
  onEndDowntime: (downtimeId: string) => void;
};

/* ---------- COMPONENT ---------- */
export default function ManagerDashboard({
  machines,
  activeDowntimes,
  history,
  onEndDowntime,
}: Props) {
  /* Map machineId → downtime */
 const downtimeMap = new Map<string, Downtime>();

(activeDowntimes ?? []).forEach((d) => {
  if (d?.machineId?._id) {
    downtimeMap.set(d.machineId._id, d);
  }
});


  /* Group machines by department */
 const safeMachines = Array.isArray(machines) ? machines : [];

const departments = safeMachines.reduce<Record<string, Machine[]>>(
  (acc, machine) => {
    if (!acc[machine.department]) acc[machine.department] = [];
    acc[machine.department].push(machine);
    return acc;
  },
  {}
);

  return (
    <ScrollView style={styles.container}>
      {Object.entries(departments).map(([department, deptMachines]) => (
        <View key={department}>
          <Text style={styles.departmentTitle}>{department}</Text>

          <FlatList
            data={deptMachines}
            keyExtractor={(item) => item._id}
            numColumns={2}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <MachineCard
                machine={item}
                role="MANAGER"
                downtime={downtimeMap.get(item._id) ?? null}
                onEndDowntime={onEndDowntime}
              />
            )}
          />
        </View>
      ))}
    </ScrollView>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 8,
  },
  departmentTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 8,
    marginLeft: 4,
  },
});
