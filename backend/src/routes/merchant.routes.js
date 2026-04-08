const express = require("express");
const { body } = require("express-validator");
const { predictCategory } = require("../controllers/merchant.controller");
const { asyncHandler } = require("../middleware/async.middleware");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

const router = express.Router();

router.use(protect);

router.post(
  "/predict",
  [body("merchant").isString().isLength({ min: 2 }), validate],
  asyncHandler(predictCategory)
);

module.exports = router;
