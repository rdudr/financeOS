const express = require("express");
const multer = require("multer");
const { protect } = require("../middleware/auth.middleware");
const { uploadPdf } = require("../controllers/pdf.controller");
const { asyncHandler } = require("../middleware/async.middleware");

// We utilize memoryStorage because we securely parse and extract text without persisting the physical PDF
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB constraint
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF uploads are allowed"));
    }
    return cb(null, true);
  }
});

const router = express.Router();

router.post("/upload", protect, upload.single("pdf"), asyncHandler(uploadPdf));

module.exports = router;
