console.log("✅ machineController loaded");

const Machine = require("../models/Machine");

// CREATE machine (ADMIN)
exports.createMachine = async (req, res) => {
  try {
    const { name, department } = req.body;

    if (!name || !department) {
      return res.status(400).json({ message: "name and department required" });
    }

    const machine = await Machine.create({ name, department });
    res.status(201).json(machine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LIST machines (ADMIN)
exports.getMachines = async (req, res) => {
  try {
    const machines = await Machine.find({ active: true }).sort({ createdAt: -1 });
    res.json(machines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE machine (ADMIN)
exports.updateMachine = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const machine = await Machine.findByIdAndUpdate(id, updates, { new: true });
    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    res.json(machine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE machine (soft delete)
exports.deleteMachine = async (req, res) => {
  try {
    const { id } = req.params;

    const machine = await Machine.findByIdAndUpdate(
      id,
      { active: false },
      { new: true }
    );

    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    res.json({ message: "Machine removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
