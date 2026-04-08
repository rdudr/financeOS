const { google } = require("googleapis");

const oauth2Client = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

const setCredentials = (tokens) => {
  const client = oauth2Client();
  client.setCredentials(tokens);
  return client;
};

const extractTransactionsFromText = (text) => {
  const lower = text.toLowerCase();
  const amountMatch = lower.match(/(?:rs|inr|\$)\s?(\d+[.,]?\d*)/i);
  const merchantMatch = text.match(/(?:at|to)\s+([a-zA-Z0-9\s.&-]{3,40})/);
  const dateMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);

  if (!amountMatch || !merchantMatch) return null;
  return {
    amount: Number(String(amountMatch[1]).replace(",", "")),
    merchant: merchantMatch[1].trim(),
    date: dateMatch ? new Date(dateMatch[1]) : new Date(),
    source: ["gmail"]
  };
};

const incrementalSync = async ({ accessToken, refreshToken, historyId }) => {
  const auth = setCredentials({ access_token: accessToken, refresh_token: refreshToken });
  const gmail = google.gmail({ version: "v1", auth });

  // If historyId is missing, do a lightweight seed pass.
  if (!historyId) {
    const profile = await gmail.users.getProfile({ userId: "me" });
    return { historyId: profile.data.historyId, extracted: [] };
  }

  const history = await gmail.users.history.list({
    userId: "me",
    startHistoryId: historyId,
    historyTypes: ["messageAdded"],
    maxResults: 100
  });

  const messageIds = [];
  (history.data.history || []).forEach((h) => {
    (h.messagesAdded || []).forEach((entry) => {
      if (entry.message?.id) messageIds.push(entry.message.id);
    });
  });

  const extracted = [];
  for (const id of messageIds) {
    const msg = await gmail.users.messages.get({ userId: "me", id, format: "full" });
    const snippet = msg.data.snippet || "";
    const tx = extractTransactionsFromText(snippet);
    if (tx) extracted.push(tx);
  }

  return {
    historyId: history.data.historyId || historyId,
    extracted
  };
};

module.exports = { incrementalSync, extractTransactionsFromText };
