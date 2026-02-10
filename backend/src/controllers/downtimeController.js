console.log("✅ downtimeController loaded");

const Downtime = require("../models/Downtime");
const Machine = require("../models/Machine");
const User = require("../models/User");
const DowntimeReason = require("../models/DowntimeReason");

/* ▶️ START DOWNTIME */
exports.exportDowntimeCSV = async (req, res) => {
  console.log("✅ CSV EXPORT HIT BY:", req.user);
  const downtimes = await Downtime.find()
    .populate("machineId", "name")
    .populate("operatorId", "username")
    .sort({ startTime: -1 });

  let csv = "Machine,Operator,Reason,Start,End,Duration\n";

  downtimes.forEach((d) => {
    csv += `${d.machineId?.name},${d.operatorId?.username},${d.reasonLabel},${d.startTime},${d.endTime || ""},${d.durationMinutes || ""}\n`;
  });

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=downtime.csv");
  res.send(csv);
};

exports.startDowntime = async (req, res) => {
  try {
    console.log("🚨 START DOWNTIME HIT");
    console.log("USER:", req.user);
    console.log("BODY:", req.body);

    const { machineId, reasonId, remarks } = req.body;

    if (!machineId || !reasonId) {
      return res.status(400).json({
        message: "machineId and reasonId are required",
      });
    }

    const machine = await Machine.findById(machineId);
    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    if (machine.status === "DOWN") {
      return res.status(409).json({
        message: "Machine already in downtime",
      });
    }

    const reason = await DowntimeReason.findById(reasonId);
    if (!reason || !reason.active) {
      return res.status(400).json({
        message: "Invalid or inactive downtime reason",
      });
    }

    const existing = await Downtime.findOne({
      machineId,
      status: "ACTIVE",
    });

    if (existing) {
      return res.status(409).json({
        message: "Downtime already active for this machine",
      });
    }

    const downtime = await Downtime.create({
      machineId,
      operatorId: req.user.id,
      reasonId: reason._id,
      reasonLabel: reason.label,
      remarks,
      startTime: new Date(),
      status: "ACTIVE",
    });

    machine.status = "DOWN";
    await machine.save();

    res.status(201).json(downtime);
  } catch (err) {
    console.error("START DOWNTIME ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ⏹ END DOWNTIME */
exports.endDowntime = async (req, res) => {
  try {
    const { downtimeId } = req.params;

    const downtime = await Downtime.findById(downtimeId);
    if (!downtime || downtime.status !== "ACTIVE") {
      return res.status(404).json({
        message: "Active downtime not found",
      });
    }

    const endTime = new Date();
    const durationMinutes = Math.round(
      (endTime - downtime.startTime) / 60000
    );

    downtime.endTime = endTime;
    downtime.durationMinutes = durationMinutes;
    downtime.status = "CLOSED";

    await downtime.save();

    await Machine.findByIdAndUpdate(downtime.machineId, {
      status: "RUN",
    });

    res.json(downtime);
  } catch (err) {
    console.error("END DOWNTIME ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* 📌 ACTIVE + CLOSED (DOWNTIME MANAGEMENT) */
exports.getActiveDowntimes = async (req, res) => {
  try {
    const downtimes = await Downtime.find({
      status: { $in: ["ACTIVE", "CLOSED"] },
    })
      .populate("machineId", "name department")
      .populate("operatorId", "username role")
      .populate("reasonId", "label category")
      .sort({ startTime: -1 });

    res.json(downtimes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* 📜 DOWNTIME HISTORY */
exports.getDowntimeHistory = async (req, res) => {
  try {
    const { role, id } = req.user;
    let query = {};

    if (role === "OPERATOR") {
      query.operatorId = id;
    }

    const history = await Downtime.find(query)
      .populate("machineId", "name department")
      .populate("operatorId", "username role")
      .populate("reasonId", "label category")
      .sort({ startTime: -1 });

    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* 📊 DASHBOARD STATS (✅ FIXED SOURCE OF TRUTH) */
exports.getDashboardStats = async (req, res) => {
  try {
    const totalMachines = await Machine.countDocuments({ active: true });

    const runningMachines = await Machine.countDocuments({
      status: "RUN",
      active: true,
    });

    const downMachines = await Machine.countDocuments({
      status: "DOWN",
      active: true,
    });

    // ✅ FIX: active downtime = DOWN machines (not stale downtime rows)
    const activeDowntime = downMachines;

    const operators = await User.countDocuments({
      role: "OPERATOR",
      active: true,
    });

    const managers = await User.countDocuments({
      role: "MANAGER",
      active: true,
    });

    res.json({
      machines: {
        total: totalMachines,
        running: runningMachines,
        down: downMachines,
      },
      downtime: {
        active: activeDowntime,
      },
      users: {
        OPERATOR: operators,
        MANAGER: managers,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
