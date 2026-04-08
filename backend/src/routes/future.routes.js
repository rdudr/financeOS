const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { 
  addFutureExpense, 
  getFutureExpenses, 
  updateFutureExpense, 
  deleteFutureExpense 
} = require("../controllers/future.controller");

const router = express.Router();

router.use(protect);

router.post("/add", addFutureExpense);
router.get("/", getFutureExpenses);
router.patch("/update/:id", updateFutureExpense);
router.delete("/delete/:id", deleteFutureExpense);

module.exports = router;
