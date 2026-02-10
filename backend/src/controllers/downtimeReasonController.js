const DowntimeReason = require("../models/DowntimeReason");

/**
 * ✅ GET ALL ACTIVE DOWNTIME REASONS
 * Roles: ADMIN / MANAGER / OPERATOR
 */
exports.getReasons = async (req, res) => {
  try {
    const reasons = await DowntimeReason.find({ active: true })
      .sort({ label: 1 });

    res.json(reasons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ ADD DOWNTIME REASON (ADMIN ONLY)
 */
exports.addReason = async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    const { code, label, category } = req.body;

    if (!code || !label) {
      return res.status(400).json({
        message: "code and label are required",
      });
    }

    const reason = await DowntimeReason.create({
      code,
      label,
      category,
      active: true,
    });

    res.status(201).json(reason);
  } catch (err) {
    console.error("ADD REASON ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ ENABLE / DISABLE DOWNTIME REASON (ADMIN ONLY)
 */
exports.toggleReason = async (req, res) => {
  try {
    const reason = await DowntimeReason.findById(req.params.id);

    if (!reason) {
      return res.status(404).json({
        message: "Downtime reason not found",
      });
    }

    reason.active = !reason.active;
    await reason.save();

    res.json(reason);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
