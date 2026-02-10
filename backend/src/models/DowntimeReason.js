const mongoose = require("mongoose");

const downtimeReasonSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true, // e.g. DR-001
    },
    label: {
      type: String,
      required: true, // e.g. "Hydraulic Leak"
    },
    category: {
      type: String, // Mechanical / Electrical / etc
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DowntimeReason", downtimeReasonSchema);
