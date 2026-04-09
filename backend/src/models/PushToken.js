const mongoose = require("mongoose");

const pushTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    deviceType: {
      type: String,
      enum: ["ios", "android", "web", "unknown"],
      default: "unknown",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PushToken", pushTokenSchema);
