const { randomUUID } = require("node:crypto");

const TOKEN_TTL_MS = Number(process.env.OCR_CONFIRM_TTL_MS || 5 * 60 * 1000);
const CLEANUP_INTERVAL_MS = 60 * 1000;
const tokenStore = new Map();

const isExpired = (entry) => Date.now() > entry.expiresAt;

const cleanupExpiredTokens = () => {
  for (const [token, entry] of tokenStore.entries()) {
    if (entry.used || isExpired(entry)) {
      tokenStore.delete(token);
    }
  }
};

setInterval(cleanupExpiredTokens, CLEANUP_INTERVAL_MS).unref();

const createConfirmationToken = ({ userId, data }) => {
  const token = randomUUID();
  const now = Date.now();
  tokenStore.set(token, {
    userId: String(userId),
    data,
    createdAt: now,
    expiresAt: now + TOKEN_TTL_MS,
    used: false
  });
  return token;
};

const getTokenValidation = ({ token, userId }) => {
  if (!token) return { valid: false, reason: "token-missing" };
  const entry = tokenStore.get(token);
  if (!entry) return { valid: false, reason: "token-invalid" };
  if (entry.userId !== String(userId)) return { valid: false, reason: "token-user-mismatch" };
  if (entry.used) return { valid: false, reason: "token-used" };
  if (isExpired(entry)) {
    tokenStore.delete(token);
    return { valid: false, reason: "token-expired" };
  }
  return { valid: true, entry };
};

const markTokenUsed = (token) => {
  const entry = tokenStore.get(token);
  if (!entry) return false;
  entry.used = true;
  tokenStore.set(token, entry);
  return true;
};

module.exports = {
  createConfirmationToken,
  getTokenValidation,
  markTokenUsed,
  cleanupExpiredTokens
};
