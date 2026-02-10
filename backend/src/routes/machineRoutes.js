const express = require("express");
const router = express.Router();

const {
  createMachine,
  getMachines,
  updateMachine,
  deleteMachine
} = require("../controllers/machineController");

const { protect, allowRoles } = require("../middleware/authMiddleware");

/* ✅ ALL LOGGED-IN USERS CAN SEE MACHINES */
router.get(
  "/",
  protect,
  allowRoles("ADMIN", "MANAGER", "OPERATOR"),
  getMachines
);

/* 🔒 ONLY ADMIN CAN MODIFY MACHINES */
router.post(
  "/",
  protect,
  allowRoles("ADMIN"),
  createMachine
);

router.put(
  "/:id",
  protect,
  allowRoles("ADMIN"),
  updateMachine
);

router.delete(
  "/:id",
  protect,
  allowRoles("ADMIN"),
  deleteMachine
);

module.exports = router;
