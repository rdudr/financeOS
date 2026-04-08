const User = require("../models/User");
const { dedupeInsertOrMerge } = require("../services/dedupe.service");
const { incrementalSync } = require("../services/gmail.service");
const { encryptText, decryptText } = require("../utils/crypto");

const connectGmail = async (req, res) => {
  const { accessToken, refreshToken, historyId } = req.body;
  const user = await User.findById(req.user._id);

  user.gmail = {
    accessTokenEncrypted: encryptText(accessToken),
    refreshTokenEncrypted: refreshToken ? encryptText(refreshToken) : undefined,
    historyId: historyId || user.gmail?.historyId,
    connectedAt: new Date()
  };

  await user.save();
  return res.json({ connected: true, historyId: user.gmail.historyId || null });
};

const syncGmail = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user?.gmail?.accessTokenEncrypted) {
    return res.status(400).json({ message: "Gmail not connected for this account" });
  }

  const { historyId, extracted } = await incrementalSync({
    accessToken: decryptText(user.gmail.accessTokenEncrypted),
    refreshToken: user.gmail.refreshTokenEncrypted
      ? decryptText(user.gmail.refreshTokenEncrypted)
      : undefined,
    historyId: user.gmail.historyId
  });

  const results = [];
  for (const tx of extracted) {
    // eslint-disable-next-line no-await-in-loop
    const merged = await dedupeInsertOrMerge({ userId: req.user._id, payload: tx });
    results.push(merged);
  }

  user.gmail.historyId = historyId;
  await user.save();

  return res.json({ synced: results.length, results, historyId });
};

module.exports = { connectGmail, syncGmail };
