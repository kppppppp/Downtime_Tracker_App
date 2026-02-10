const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Downtime = require("../models/Downtime");

console.log("✅ authController loaded");

// ADMIN creates users (no public signup)
exports.createUser = async (req, res) => {
  try {
    const { name, username, password, role } = req.body;

    if (!name || !username || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Only ADMIN can create users
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      username,
      passwordHash,
      role,
      active: true,
    });

    res.status(201).json({
      message: "User created",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LOGIN (all roles)
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username, active: true });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ================================
 * ADMIN STAFF OVERVIEW (NEW)
 * ================================
 * Shows:
 * - staff names
 * - role
 * - downtime count
 * - last downtime activity
 */
exports.getStaffOverview = async (req, res) => {
  try {
    // ADMIN only
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    // Get operators & managers
    const staff = await User.find({
      role: { $in: ["OPERATOR", "MANAGER"] },
      active: true,
    }).select("name username role");

    const staffWithActivity = await Promise.all(
      staff.map(async (user) => {
        const downtimeCount = await Downtime.countDocuments({
          operatorId: user._id,
        });

        const lastDowntime = await Downtime.findOne({
          operatorId: user._id,
        }).sort({ startTime: -1 });

        return {
          id: user._id,
          name: user.name,
          username: user.username,
          role: user.role,
          active: user.active, // ✅ ADD THIS
          downtimeCount,
          lastDowntimeAt: lastDowntime
            ? lastDowntime.startTime
            : null,
        };
      })
    );

    res.json(staffWithActivity);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
exports.toggleUserActive = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent admin from disabling themselves
    if (String(user._id) === String(req.user.id)) {
      return res
        .status(400)
        .json({ message: "You cannot disable yourself" });
    }

    user.active = !user.active;
    await user.save();

    res.json({
      message: `User ${user.active ? "enabled" : "disabled"}`,
      active: user.active,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
