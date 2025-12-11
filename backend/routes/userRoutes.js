// backend/routes/userRoutes.js
const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/requireAuth");
const {
  getMe,
  updateMe,
  getUserById,
  updateUserById,
} = require("../controllers/userControllers");

router.get("/me", requireAuth, getMe);
router.put("/me", requireAuth, updateMe);

router.get("/:id", getUserById);
router.put("/:id", updateUserById);

module.exports = router;
