import { Drawer } from "expo-router/drawer";
import { Ionicons } from "@expo/vector-icons";

export default function AdminLayout() {
  return (
    <Drawer
      screenOptions={{
        headerStyle: {
          backgroundColor: "#0f172a",
        },
        headerTintColor: "#ffffff",
        headerTitleStyle: {
          fontWeight: "700",
        },
        drawerActiveTintColor: "#2563eb",
        drawerInactiveTintColor: "#64748b",
        drawerLabelStyle: {
          fontSize: 14,
          fontWeight: "600",
        },
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          title: "Dashboard",
          drawerIcon: ({
            color,
            size,
          }: {
            color?: string;
            size?: number;
          }) => (
            <Ionicons
              name="grid-outline"
              size={size ?? 22}
              color={color ?? "#64748b"}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="machines"
        options={{
          title: "Machines",
          drawerIcon: ({
            color,
            size,
          }: {
            color?: string;
            size?: number;
          }) => (
            <Ionicons
              name="hardware-chip-outline"
              size={size ?? 22}
              color={color ?? "#64748b"}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="staff"
        options={{
          title: "Staff",
          drawerIcon: ({
            color,
            size,
          }: {
            color?: string;
            size?: number;
          }) => (
            <Ionicons
              name="people-outline"
              size={size ?? 22}
              color={color ?? "#64748b"}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="downtime"
        options={{
          title: "Downtime",
          drawerIcon: ({
            color,
            size,
          }: {
            color?: string;
            size?: number;
          }) => (
            <Ionicons
              name="time-outline"
              size={size ?? 22}
              color={color ?? "#64748b"}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="analytics"
        options={{
          title: "Analytics",
          drawerIcon: ({
            color,
            size,
          }: {
            color?: string;
            size?: number;
          }) => (
            <Ionicons
              name="stats-chart-outline"
              size={size ?? 22}
              color={color ?? "#64748b"}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="profile"
        options={{
          title: "Profile",
          drawerIcon: ({
            color,
            size,
          }: {
            color?: string;
            size?: number;
          }) => (
            <Ionicons
              name="person-outline"
              size={size ?? 22}
              color={color ?? "#64748b"}
            />
          ),
        }}
      />
      <Drawer.Screen
  name="reasons"
  options={{
    title: "Downtime Reasons",
    drawerLabel: "Downtime Reasons", // ✅ IMPORTANT
    drawerIcon: ({ color, size }: { color?: string; size?: number }) => (
      <Ionicons
        name="list-outline"
        size={size ?? 22}
        color={color ?? "#64748b"}
      />
    ),
  }}
/>

    </Drawer>
  );
}
