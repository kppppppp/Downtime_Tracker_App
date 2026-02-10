const mongoose = require("mongoose");

const downtimeSchema = new mongoose.Schema(
  {
    machineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Machine",
      required: true,
    },

    operatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ✅ FIXED
    reasonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DowntimeReason",
      required: true,
    },

    reasonLabel: {
      type: String,
      required: true,
    },

    remarks: String,

    startTime: {
      type: Date,
      required: true,
    },

    endTime: Date,
    durationMinutes: Number,

    status: {
      type: String,
      enum: ["ACTIVE", "CLOSED", "ARCHIVED"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Downtime", downtimeSchema);
