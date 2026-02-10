const express = require("express");
const router = express.Router();

const downtimeController = require("../controllers/downtimeController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

/* ▶️ START DOWNTIME (OPERATOR / ADMIN / MANAGER) */
router.post(
  "/start",
  protect,
  allowRoles("OPERATOR", "ADMIN", "MANAGER"),
  downtimeController.startDowntime
);

/* ⏹ END DOWNTIME (ADMIN / MANAGER) */
router.post(
  "/end/:downtimeId",
  protect,
  allowRoles("ADMIN", "MANAGER"),
  downtimeController.endDowntime
);

/* 📌 ACTIVE + CLOSED DOWNTIMES */
router.get(
  "/active",
  protect,
  downtimeController.getActiveDowntimes
);

/* 📜 HISTORY */
router.get(
  "/history",
  protect,
  downtimeController.getDowntimeHistory
);

/* 📊 DASHBOARD */
router.get(
  "/dashboard",
  protect,
  downtimeController.getDashboardStats
  
);
/* 📤 EXPORT DOWNTIME CSV (ADMIN ONLY) */
router.get(
  "/export/csv",
  protect,
  allowRoles("ADMIN"),
  downtimeController.exportDowntimeCSV
);

module.exports = router;
