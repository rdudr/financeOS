const express = require("express");
const multer = require("multer");
const { body } = require("express-validator");
const { parseReceipt, confirmReceiptTransaction } = require("../controllers/ocr.controller");
const { asyncHandler } = require("../middleware/async.middleware");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image uploads are allowed"));
    }
    return cb(null, true);
  }
});
const router = express.Router();

router.post("/parse", protect, upload.single("image"), asyncHandler(parseReceipt));
router.post(
  "/confirm",
  protect,
  [
    body("confirmationToken").isString().notEmpty(),
    body("confirmed").isBoolean().toBoolean(),
    body("data").optional().isObject(),
    body("data.merchant").optional().isString().isLength({ min: 2 }),
    body("data.amount").optional().isNumeric(),
    body("data.date").optional().isISO8601(),
    body("data.currency").optional().isString(),
    validate
  ],
  asyncHandler(confirmReceiptTransaction)
);

module.exports = router;
