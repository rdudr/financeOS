const pdf = require("pdf-parse");

/**
 * Attempts to parse a PDF buffer using a list of possible passwords.
 */
exports.parseProtectedPdf = async (buffer, passwords = []) => {
  let parsedText = null;

  // Add empty password guess to the start just in case it isn't protected
  const attempts = ["", ...passwords];

  for (let i = 0; i < attempts.length; i++) {
    const pwd = attempts[i];
    try {
      // In older pdf-parse versions, password was passed into options
      // Modern encrypted pdfs may require native pdf-lib or binary shells,
      // but we stick to the deterministic memory-bound JS parser pattern here.
      const options = pwd ? { password: pwd } : {};
      
      const data = await pdf(buffer, options);
      if (data && data.text) {
        parsedText = data.text;
        break; // Successfully decrypted!
      }
    } catch (err) {
      // Ignore password errors and keep looping
      // console.error(err);
    }
  }

  if (!parsedText) {
    throw new Error("Failed to decrypt PDF. This may mean your password permutations were incorrect or the PDF format is heavily encrypted. Please try manual entry.");
  }

  return parsedText;
};
