const express = require("express");
const { saveToken } = require("../controllers/notification.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/save-token", protect, saveToken);

module.exports = router;
