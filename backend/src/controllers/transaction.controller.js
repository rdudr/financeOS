const Transaction = require("../models/Transaction");
const { encryptText, decryptText } = require("../utils/crypto");
const { dedupeInsertOrMerge } = require("../services/dedupe.service");
const { sendPush } = require("../services/notification.service");
const { computeDecisionMetrics } = require("../services/decisionEngine.service");

const addTransaction = async (req, res) => {
  const payload = { ...req.body, source: req.body.source || ["manual"] };
  if (payload.notes) payload.notesEncrypted = encryptText(payload.notes);
  delete payload.notes;

  const result = await dedupeInsertOrMerge({ userId: req.user._id, payload });
  
  // Async background triggers
  (async () => {
    try {
      if (!result.deduped) {
        await sendPush(req.user._id, "Manual Entry Added", `Successfully saved ₹${payload.amount} for ${payload.merchant || payload.category}`);
      }
      const engine = await computeDecisionMetrics(req.user._id);
      if (engine.dailyStatus.status === "exceeded") {
        await sendPush(req.user._id, "Daily Limit Exceeded", engine.dailyStatus.message);
      }
    } catch (err) {
      console.log("Analytics/Push trigger failed", err);
    }
  })();

  return res.status(result.deduped ? 200 : 201).json(result);
};

const getTransactions = async (req, res) => {
  const data = await Transaction.find({ user: req.user._id }).sort({ date: -1 });
  const items = data.map((tx) => ({
    ...tx.toObject(),
    notes: tx.notesEncrypted ? decryptText(tx.notesEncrypted) : null
  }));
  res.json(items);
};

const updateTransaction = async (req, res) => {
  const update = { ...req.body };
  if (update.notes) {
    update.notesEncrypted = encryptText(update.notes);
    delete update.notes;
  }

  const updated = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    update,
    { new: true }
  );
  if (!updated) return res.status(404).json({ message: "Transaction not found" });
  return res.json(updated);
};

const deleteTransaction = async (req, res) => {
  const deleted = await Transaction.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });
  if (!deleted) return res.status(404).json({ message: "Transaction not found" });
  return res.status(204).send();
};

module.exports = {
  addTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
};
