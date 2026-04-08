const mongoose = require("mongoose");

const merchantMappingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    merchantNormalized: { type: String, required: true },
    category: { type: String, required: true },
    overridesCount: { type: Number, default: 0 } // Tracks confidence heuristically based on user forced updates
  },
  { timestamps: true }
);

merchantMappingSchema.index({ user: 1, merchantNormalized: 1 }, { unique: true });

module.exports = mongoose.model("MerchantMapping", merchantMappingSchema);
