const mongoose = require("mongoose");

const futureExpenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    link: { type: String },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    targetDate: { type: Date },
    status: { type: String, enum: ["planned", "achieved", "dropped"], default: "planned" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("FutureExpense", futureExpenseSchema);
