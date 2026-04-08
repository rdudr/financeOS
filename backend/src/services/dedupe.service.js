const dayjs = require("dayjs");
const stringSimilarity = require("string-similarity");
const Transaction = require("../models/Transaction");
const MerchantMapping = require("../models/MerchantMapping");

const normalizeMerchant = (merchant) =>
  merchant.toLowerCase().trim().replace(/\s+/g, " ");

const normalizeDate = (dateInput) => dayjs(dateInput).startOf("minute").toDate();

const fingerprintFor = ({ amount, merchant, date }) => {
  const normalizedMerchant = normalizeMerchant(merchant);
  const normalizedDate = dayjs(date).toISOString();
  return `${Number(amount).toFixed(2)}|${normalizedMerchant}|${normalizedDate}`;
};

const upsertMerchantMemory = async (userId, normalizedMerchant, category) => {
  if (!category || category === "Other") return;
  await MerchantMapping.findOneAndUpdate(
    { user: userId, merchantNormalized: normalizedMerchant },
    { $set: { category }, $inc: { overridesCount: 1 } },
    { upsert: true, new: true }
  );
};

const findDuplicateCandidate = async ({ userId, amount, merchant, date }) => {
  const normalizedMerchant = normalizeMerchant(merchant);
  const targetDate = dayjs(date);
  const from = targetDate.subtract(24, "hour").toDate();
  const to = targetDate.add(24, "hour").toDate();

  const candidates = await Transaction.find({
    user: userId,
    amount,
    date: { $gte: from, $lte: to }
  });

  return candidates.find((tx) => {
    const score = stringSimilarity.compareTwoStrings(
      tx.merchantNormalized,
      normalizedMerchant
    );
    return score >= 0.85;
  });
};

const dedupeInsertOrMerge = async ({ userId, payload }) => {
  const normalizedDate = normalizeDate(payload.date);
  const normalizedMerchant = normalizeMerchant(payload.merchant);
  const fingerprint = fingerprintFor({
    amount: payload.amount,
    merchant: normalizedMerchant,
    date: normalizedDate
  });

  let activeTransaction;
  let isDeduped = false;
  let dedupReason = null;

  const exact = await Transaction.findOne({ user: userId, fingerprint });
  if (exact) {
    exact.source = [...new Set([...(exact.source || []), ...(payload.source || ["manual"])])];
    if (payload.category && payload.category !== "Other") {
       exact.category = payload.category;
    }
    await exact.save();
    activeTransaction = exact;
    isDeduped = true;
    dedupReason = "exact-fingerprint";
  } else {
    const fuzzy = await findDuplicateCandidate({
      userId,
      amount: payload.amount,
      merchant: payload.merchant,
      date: normalizedDate
    });

    if (fuzzy) {
      fuzzy.source = [...new Set([...(fuzzy.source || []), ...(payload.source || ["manual"])])];
      if (payload.category && payload.category !== "Other") {
        fuzzy.category = payload.category;
      }
      await fuzzy.save();
      activeTransaction = fuzzy;
      isDeduped = true;
      dedupReason = "fuzzy-window-24h";
    } else {
      activeTransaction = await Transaction.create({
        ...payload,
        user: userId,
        date: normalizedDate,
        merchantNormalized: normalizedMerchant,
        fingerprint
      });
    }
  }

  await upsertMerchantMemory(userId, normalizedMerchant, activeTransaction.category);
  
  return { transaction: activeTransaction, deduped: isDeduped, reason: dedupReason };
};

module.exports = {
  normalizeMerchant,
  normalizeDate,
  fingerprintFor,
  dedupeInsertOrMerge
};
