const express = require("express");
const { body } = require("express-validator");
const { connectGmail, syncGmail } = require("../controllers/email.controller");
const { asyncHandler } = require("../middleware/async.middleware");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

const router = express.Router();

router.post(
  "/gmail/connect",
  protect,
  [body("accessToken").isString().notEmpty(), body("refreshToken").optional().isString(), validate],
  asyncHandler(connectGmail)
);
router.post("/gmail/sync", protect, asyncHandler(syncGmail));

module.exports = router;
