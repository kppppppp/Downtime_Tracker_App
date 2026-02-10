require("dotenv").config();
console.log("🔥 INDEX.JS LOADED FROM:", __filename);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

/* ---------- MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());

/* ---------- DATABASE ---------- */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

/* ---------- ROUTES (✅ FIXED) ---------- */
const authRoutes = require("./routes/authRoutes");
const downtimeRoutes = require("./routes/downtimeRoutes");
const machineRoutes = require("./routes/machineRoutes");
const downtimeReasonRoutes = require("./routes/downtimeReasonRoutes"); // ✅ MISSING LINE (FIX)

app.use("/api/auth", authRoutes);
app.use("/api/downtime", downtimeRoutes);
app.use("/api/machines", machineRoutes);
app.use("/api/downtime-reasons", downtimeReasonRoutes); // ✅ NOW WORKS

/* ---------- ROOT ---------- */
app.get("/", (req, res) => {
  res.send("Downtime Tracker Backend Running");
});

/* ---------- START SERVER ---------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

