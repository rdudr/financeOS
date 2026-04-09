const pdfService = require("../services/pdf.service");
const ocrService = require("../services/ocr.service");
const dedupeService = require("../services/dedupe.service");

exports.uploadPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    // Pull passwords from body configurations
    let passwords = [];
    if (req.body.passwords) {
       passwords = req.body.passwords.split(',').map(p => p.trim());
    } else {
       // Hardcoded demo fallbacks for deterministic logic constraints
       passwords = ["1234", "123456", "password"];
    }

    // req.file.buffer is available since we'll use memoryStorage with multer
    const extractedText = await pdfService.parseProtectedPdf(req.file.buffer, passwords);

    // Pass data into extraction engine
    const normalizedData = await ocrService.extractFromText(extractedText);

    // Provide confirmation token just like image OCR
    const token = await ocrService.generateConfirmationToken(req.user._id, normalizedData);

    // Run duplicate checks
    const isDuplicate = await dedupeService.isDuplicate(req.user._id, normalizedData);

    res.status(200).json({
      message: "PDF parsed successfully",
      confirmationToken: token,
      data: normalizedData,
      isDuplicate
    });
  } catch (error) {
    console.error("PDF Upload Error:", error);
    res.status(500).json({ error: error.message || "Failed to process PDF" });
  }
};
