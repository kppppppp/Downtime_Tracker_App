const express = require("express");
const router = express.Router();

const {
  addReason,
  getReasons,
  toggleReason,
} = require("../controllers/downtimeReasonController");

const { protect, allowRoles } = require("../middleware/authMiddleware");

router.get("/", protect, getReasons);

router.post(
  "/",
  protect,
  allowRoles("ADMIN"),
  addReason
);

router.patch(
  "/:id",
  protect,
  allowRoles("ADMIN"),
  toggleReason
);

module.exports = router;
