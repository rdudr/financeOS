const Tesseract = require("tesseract.js");
const dayjs = require("dayjs");

const NOISE_PATTERNS = [
  /txn id[:\s-]*[a-z0-9-]+/gi,
  /ref(?:erence)? no[:\s-]*[a-z0-9-]+/gi,
  /available balance[:\s-]*[\d,.\s]+/gi,
  /thank you/gi,
  /success(?:ful)?/gi,
  /transaction (?:complete|successful)/gi,
  /utr[:\s-]*[a-z0-9]+/gi
];

const normalizeText = (input) => {
  if (!input) return "";
  let text = String(input);
  NOISE_PATTERNS.forEach((pattern) => {
    text = text.replace(pattern, " ");
  });
  text = text
    .replace(/[|`~_*]+/g, " ")
    .replace(/₹/g, " INR ")
    .replace(/\b(?:Rs\.?|Rupees)\b/gi, " INR ")
    .replace(/\s+/g, " ")
    .trim();
  return text;
};

const extractAmount = (text) => {
  // Catch "Paid INR 500", "Amount INR 40.50", "INR 1,234.56"
  const match = text.match(/(?:(?:paid|amount|total)[:\s]*)?(?:INR|USD|\$)\s*(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/i);
  if (!match) return null;
  return Number(match[1].replace(/,/g, ""));
};

const extractDate = (text) => {
  const candidates = [
    /\b(\d{4}-\d{2}-\d{2})\b/, // YYYY-MM-DD
    /\b(\d{2}[/-]\d{2}[/-]\d{4})\b/, // DD/MM/YYYY
    /\b(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}(?:\s+\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)?)\b/, // 12 Dec 2023 [12:00 PM]
    /\b([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/ // Dec 12, 2023
  ];

  for (const regex of candidates) {
    const match = text.match(regex);
    if (!match) continue;
    const parsed = dayjs(match[1]);
    if (parsed.isValid()) return parsed.toDate();
  }
  return new Date(); // fallback to today
};

const extractMerchant = (text) => {
  // Check for UPI variants "Paid to XYZ", "Sent to XYZ", "Merchant: XYZ"
  const upiDirect = text.match(/(?:paid to|sent to|merchant[:\-])\s+([A-Za-z0-9&.\- ]{3,40})(?:\b| INR|\d)/i);
  if (upiDirect) {
    const clean = upiDirect[1].replace(/INR|\d/gi, '').trim();
    if (clean) return clean;
  }

  // Check for "XYZ received"
  const reverseMatch = text.match(/([A-Za-z0-9&.\- ]{3,40})\s+received\s+INR/i);
  if (reverseMatch) return reverseMatch[1].trim();

  const words = text
    .split(" ")
    .filter((w) => /^[A-Z][A-Za-z0-9&.-]{2,}$/.test(w)) // Focus on Capitalized names
    .slice(0, 6);
  if (!words.length) return null;
  return words.join(" ").trim();
};

const parseTransactionFromText = (rawText) => {
  const normalizedText = normalizeText(rawText);
  const amount = extractAmount(normalizedText);
  const merchant = extractMerchant(normalizedText);
  const date = extractDate(normalizedText);

  // If we can't extract both amount and merchant, we fail the generic parsing
  const parsed = amount && merchant ? { amount, merchant, date, currency: "INR" } : null;
  return { normalizedText, parsed };
};

const recognizeWithTimeout = async (imagePath, timeoutMs) => {
  const worker = await Tesseract.createWorker("eng");
  const timer = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("OCR_TIMEOUT")), timeoutMs);
  });

  try {
    const recognition = worker.recognize(imagePath, {}, { tessedit_pageseg_mode: "6" });
    const result = await Promise.race([recognition, timer]);
    return { text: result.data?.text || "", confidence: result.data?.confidence || 0 };
  } finally {
    await worker.terminate();
  }
};

const extractTransactionFromImage = async (imagePath, options = {}) => {
  const timeoutMs = options.timeoutMs || Number(process.env.OCR_TIMEOUT_MS || 12000);
  try {
    const { text, confidence } = await recognizeWithTimeout(imagePath, timeoutMs);
    const { normalizedText, parsed } = parseTransactionFromText(text);
    return {
      rawText: text,
      normalizedText,
      parsed,
      confidence,
      ocrFailed: false
    };
  } catch (error) {
    return {
      rawText: "",
      normalizedText: "",
      parsed: null,
      confidence: 0,
      ocrFailed: true,
      error: error.message === "OCR_TIMEOUT" ? "OCR timed out" : "OCR failed"
    };
  }
};

module.exports = { extractTransactionFromImage, parseTransactionFromText, normalizeText };
