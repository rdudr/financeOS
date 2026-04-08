const express = require("express");
const { body, param } = require("express-validator");
const {
  addTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
} = require("../controllers/transaction.controller");
const { asyncHandler } = require("../middleware/async.middleware");
const { protect } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

const router = express.Router();

router.use(protect);

router.get("/", asyncHandler(getTransactions));
router.post(
  "/",
  [
    body("merchant").isString().isLength({ min: 2 }),
    body("amount").isNumeric(),
    body("date").isISO8601(),
    body("currency").optional().isString(),
    body("notes").optional().isString(),
    validate
  ],
  asyncHandler(addTransaction)
);

router.patch(
  "/:id",
  [param("id").isMongoId(), body("notes").optional().isString(), validate],
  asyncHandler(updateTransaction)
);
router.delete("/:id", [param("id").isMongoId(), validate], asyncHandler(deleteTransaction));

module.exports = router;
