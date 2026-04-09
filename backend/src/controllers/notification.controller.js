const notificationService = require("../services/notification.service");

exports.saveToken = async (req, res) => {
  try {
    const { token, deviceType } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: "Push token is required" });
    }

    await notificationService.saveToken(req.user._id, token, deviceType);
    
    res.status(200).json({ message: "Push token saved successfully" });
  } catch (error) {
    console.error("Save Push Token Error:", error);
    res.status(500).json({ error: error.message || "Failed to save push token" });
  }
};
