const mongoose = require("mongoose");
require("dotenv").config();

const DowntimeReason = require("../models/DowntimeReason");

const reasons = [
  { code: "DR-001", label: "Power Failure", category: "Electrical" },
  { code: "DR-002", label: "Hydraulic Leak", category: "Mechanical" },
  { code: "DR-003", label: "Sensor Fault", category: "Electrical" },
  { code: "DR-004", label: "Planned Maintenance", category: "Maintenance" },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await DowntimeReason.deleteMany();
    await DowntimeReason.insertMany(reasons);

    console.log("✅ Downtime reasons seeded");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
