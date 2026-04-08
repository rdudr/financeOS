const stringSimilarity = require("string-similarity");
const MerchantMapping = require("../models/MerchantMapping");

const predictCategory = async (req, res) => {
  const { merchant } = req.body;
  if (!merchant || typeof merchant !== "string" || merchant.length < 2) {
    return res.status(400).json({ category: "Other", confidence: 0 });
  }

  const normalizedInput = merchant.toLowerCase().replace(/[^a-z0-9&\s.-]/g, " ").replace(/\s+/g, " ").trim();

  // Fetch user's mappings
  const mappings = await MerchantMapping.find({ user: req.user._id });
  if (!mappings.length) {
    return res.json({ category: "Other", confidence: 0 });
  }

  const targets = mappings.map((m) => m.merchantNormalized);
  const match = stringSimilarity.findBestMatch(normalizedInput, targets);

  if (match.bestMatch.rating > 0.6) {
    const bestMapping = mappings.find((m) => m.merchantNormalized === match.bestMatch.target);
    return res.json({ category: bestMapping.category, confidence: match.bestMatch.rating });
  }

  return res.json({ category: "Other", confidence: 0 });
};

module.exports = { predictCategory };
