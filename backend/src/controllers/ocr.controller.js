const fs = require("node:fs/promises");
const { dedupeInsertOrMerge } = require("../services/dedupe.service");
const { extractTransactionFromImage } = require("../services/ocr.service");
const {
  createConfirmationToken,
  getTokenValidation,
  markTokenUsed
} = require("../services/confirmationToken.service");
const { sendPush } = require("../services/notification.service");
const { computeDecisionMetrics } = require("../services/decisionEngine.service");

const parseReceipt = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Image is required" });

  const result = await extractTransactionFromImage(req.file.path);
  await fs.unlink(req.file.path).catch(() => null);
  const token = createConfirmationToken({
    userId: req.user._id,
    data: result.parsed || { merchant: null, amount: null, date: null, currency: "INR" }
  });

  if (!result.parsed) {
    return res.status(200).json({
      requiresConfirmation: true,
      ocrFailed: result.ocrFailed,
      message: "Could not confidently parse transaction. Please confirm manually.",
      rawText: result.rawText,
      normalizedText: result.normalizedText,
      data: { merchant: null, amount: null, date: null, currency: "INR" },
      confirmationToken: token
    });
  }

  return res.status(200).json({
    requiresConfirmation: true,
    ocrFailed: false,
    message: "Parsed successfully. Confirm before saving.",
    rawText: result.rawText,
    normalizedText: result.normalizedText,
    data: result.parsed,
    confidence: result.confidence,
    confirmationToken: token
  });
};

const confirmReceiptTransaction = async (req, res) => {
  if (req.body.confirmed !== true) {
    return res.status(400).json({
      message: "Confirmation required. Set `confirmed: true` to save this OCR transaction."
    });
  }

  const { confirmationToken } = req.body;
  const validation = getTokenValidation({
    token: confirmationToken,
    userId: req.user._id
  });
  if (!validation.valid) {
    return res.status(400).json({
      message: "Invalid confirmation token.",
      reason: validation.reason
    });
  }

  const overrideData = req.body.data || {};
  const resolvedData = { ...validation.entry.data, ...overrideData };
  if (!resolvedData.merchant || !resolvedData.amount || !resolvedData.date) {
    return res.status(400).json({
      message: "Incomplete transaction data. Provide merchant, amount and date."
    });
  }

  const payload = {
    merchant: resolvedData.merchant,
    amount: Number(resolvedData.amount),
    date: resolvedData.date,
    currency: resolvedData.currency || "INR",
    source: ["ocr"]
  };

  const mergeResult = await dedupeInsertOrMerge({
    userId: req.user._id,
    payload
  });
  markTokenUsed(confirmationToken);

  // Background Triggers
  (async () => {
    try {
      await sendPush(req.user._id, "Receipt Digested", `Successfully extracted and confirmed ₹${payload.amount} at ${payload.merchant}`);
      const metrics = await computeDecisionMetrics(req.user._id);
      if (metrics.dailyStatus.status === "exceeded") {
        await sendPush(req.user._id, "Daily Limit Overshoot", metrics.dailyStatus.message);
      }
    } catch (e) {
      console.error(e);
    }
  })();

  return res.status(mergeResult.deduped ? 200 : 201).json({
    message: "Transaction processed",
    data: payload,
    result: mergeResult
  });
};

module.exports = { parseReceipt, confirmReceiptTransaction };
