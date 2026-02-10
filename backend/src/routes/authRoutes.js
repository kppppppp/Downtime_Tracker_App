const express = require("express");
const router = express.Router();

/**
 * IMPORTANT:
 * 1. Import middleware FIRST
 * 2. Then controllers
 * This avoids TDZ / circular issues
 */
const { protect, allowRoles } = require("../middleware/authMiddleware");

const {
  login,
  createUser,
  getStaffOverview,
  toggleUserActive,
} = require("../controllers/authController");

// LOGIN (public)
router.post("/login", login);

// CREATE USER (ADMIN only)
router.post(
  "/create-user",
  protect,
  allowRoles("ADMIN"),
  createUser
);

// STAFF OVERVIEW (ADMIN only)
router.get(
  "/staff-overview",
  protect,
  allowRoles("ADMIN"),
  getStaffOverview
);

// ENABLE / DISABLE USER (ADMIN only)
router.patch(
  "/toggle-user/:userId",
  protect,
  allowRoles("ADMIN"),
  toggleUserActive
);

module.exports = router;
