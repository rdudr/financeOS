const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    merchant: { type: String, required: true, trim: true },
    merchantNormalized: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    category: { type: String, required: true, default: "Other" },
    kind: { type: String, enum: ["income", "expense"], required: true, default: "expense" },
    date: { type: Date, required: true, index: true },
    source: {
      type: [String],
      default: ["manual"]
    },
    fingerprint: { type: String, required: true, index: true },
    notesEncrypted: { type: String }
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, fingerprint: 1 });

module.exports = mongoose.model("Transaction", transactionSchema);
