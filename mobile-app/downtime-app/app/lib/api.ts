import AsyncStorage from "@react-native-async-storage/async-storage";

/* ---------- CONFIG ---------- */
const BASE_URL = "http://192.168.1.107:5000";
// update if IP changes

/* ---------- TOKEN ---------- */
let authToken: string | null = null;


export const setUser = async (user: any) => {
  await AsyncStorage.setItem("user", JSON.stringify(user));
};

export const getUser = async () => {
  const user = await AsyncStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const setToken = async (token: string) => {
  authToken = token;
  await AsyncStorage.setItem("token", token);
};

const getToken = async (): Promise<string> => {
  if (!authToken) {
    const stored = await AsyncStorage.getItem("token");
    if (!stored) throw new Error("No token found");
    authToken = stored;
  }
  return authToken;
};

const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

/* ---------- API ---------- */
export const api = {
  /* 🔐 LOGIN */
  login: async (username: string, password: string) => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) throw new Error("Login failed");
    return res.json();
  },

  /* 👤 CREATE USER (ADMIN) */
  createUser: async (payload: {
    name: string;
    username: string;
    password: string;
    role: "ADMIN" | "MANAGER" | "OPERATOR";
  }) => {
    const headers = await getAuthHeaders();

    const res = await fetch(`${BASE_URL}/api/auth/create-user`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.log("❌ CREATE USER FAILED:", {
        status: res.status,
        response: data,
      });
      throw new Error(data.message || "Failed to create user");
    }

    return data;
  },


  /* 👥 STAFF OVERVIEW (ADMIN) */
  getStaffOverview: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${BASE_URL}/api/auth/staff-overview`,
      { headers }
    );

    if (!res.ok) throw new Error("Failed to fetch staff overview");
    return res.json();
  },

  /* 🔁 REMOVE / RESTORE USER (ADMIN) */
  toggleUserActive: async (userId: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${BASE_URL}/api/auth/toggle-user/${userId}`,
      {
        method: "PATCH",
        headers,
      }
    );

    if (!res.ok) throw new Error("Failed to update user status");
    return res.json();
  },

  /* 🏭 MACHINES */
  getMachines: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/api/machines`, { headers });

    if (!res.ok) throw new Error("Failed to fetch machines");
    return res.json();
  },

  /* ➕ ADD MACHINE (ADMIN / MANAGER) */
  addMachine: async (payload: {
    name: string;
    department: string;
  }) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/api/machines`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Failed to add machine");
    return res.json();
  },

  /* 🔁 REMOVE / RESTORE MACHINE (SOFT DELETE) */
  toggleMachine: async (machineId: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${BASE_URL}/api/machines/toggle/${machineId}`,
      {
        method: "PATCH",
        headers,
      }
    );

    if (!res.ok) throw new Error("Failed to update machine");
    return res.json();
  },

  /* ⏱ ACTIVE DOWNTIMES */
  getActiveDowntimes: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${BASE_URL}/api/downtime/active`, {
      headers,
    });

    if (!res.ok) throw new Error("Failed to fetch active downtimes");
    return res.json();
  },

startDowntime: async (payload: {
  machineId: string;
  reasonId: string;
}) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${BASE_URL}/api/downtime/start`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Failed to start downtime");
  }

  return res.json();
},


  /* ⏹ END DOWNTIME */
  endDowntime: async (downtimeId: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${BASE_URL}/api/downtime/end/${downtimeId}`,
      {
        method: "POST",
        headers,
      }
    );

    if (!res.ok) throw new Error("Failed to end downtime");
    return res.json();
  },
archiveDowntime: async (downtimeId: string) => {
  const headers = await getAuthHeaders();
  const res = await fetch(
    `${BASE_URL}/api/downtime/archive/${downtimeId}`,
    {
      method: "POST",
      headers,
    }
  );

  if (!res.ok) throw new Error("Failed to archive downtime");
  return res.json();
},

  /* 📊 DASHBOARD STATS */
  dashboardStats: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${BASE_URL}/api/downtime/dashboard`,
      { headers }
    );

    if (!res.ok) throw new Error("Failed to fetch dashboard stats");
    return res.json();
  },
  /* 📜 OPERATOR / USER DOWNTIME HISTORY */
getDowntimeHistory: async () => {
  const headers = await getAuthHeaders();
  const res = await fetch(
    `${BASE_URL}/api/downtime/history`,
    { headers }
  );

  if (!res.ok) throw new Error("Failed to fetch downtime history");
  return res.json();
},
getDowntimeReasons: async () => {
  const headers = await getAuthHeaders();
  const res = await fetch(
    `${BASE_URL}/api/downtime-reasons`,
    { headers }
  );

  if (!res.ok) throw new Error("Failed to fetch downtime reasons");
  return res.json();
},
addDowntimeReason: async (payload: {
  label: string;
  category?: string;
}) => {
  const headers = await getAuthHeaders();

  // 🔑 AUTO-GENERATE CODE FROM LABEL
  const code = payload.label
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");

  const res = await fetch(`${BASE_URL}/api/downtime-reasons`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      code,
      label: payload.label,
      category: payload.category,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    console.log("❌ ADD REASON FAILED:", data);
    throw new Error(data.message || "Failed to add reason");
  }

  return data;
},


toggleDowntimeReason: async (id: string) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${BASE_URL}/api/downtime-reasons/${id}`, {
    method: "PATCH",
    headers,
  });
  if (!res.ok) throw new Error("Failed to toggle reason");
  return res.json();
},
exportDowntimeCSV: async () => {
  const headers = await getAuthHeaders();

  const res = await fetch(
    `${BASE_URL}/api/downtime/export/csv`,
    { headers }
  );

  if (!res.ok) {
    throw new Error("Failed to export CSV");
  }

  return res.text(); // IMPORTANT: text, not json
},



};

export default api; 