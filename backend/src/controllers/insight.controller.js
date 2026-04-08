const { computeDecisionMetrics } = require("../services/decisionEngine.service");

const getInsights = async (req, res) => {
  try {
    const data = await computeDecisionMetrics(req.user._id);
    return res.json(data);
  } catch (error) {
    console.error("Decision Engine Error:", error);
    return res.status(500).json({ message: "Failed to assemble financial decisions." });
  }
};

module.exports = { getInsights };
