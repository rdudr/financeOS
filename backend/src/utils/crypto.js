const CryptoJS = require("crypto-js");

const getKey = () => {
  const key = process.env.FIELD_ENCRYPTION_KEY;
  if (!key) throw new Error("FIELD_ENCRYPTION_KEY is required");
  return key;
};

const encryptText = (value) => {
  if (!value) return value;
  return CryptoJS.AES.encrypt(value, getKey()).toString();
};

const decryptText = (value) => {
  if (!value) return value;
  const bytes = CryptoJS.AES.decrypt(value, getKey());
  return bytes.toString(CryptoJS.enc.Utf8);
};

module.exports = { encryptText, decryptText };
