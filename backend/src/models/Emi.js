const mongoose = require("mongoose");

const emiSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    lender: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    monthlyAmount: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ["active", "closed"], default: "active" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Emi", emiSchema);
