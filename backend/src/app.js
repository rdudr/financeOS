const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const transactionRoutes = require("./routes/transaction.routes");
const emailRoutes = require("./routes/email.routes");
const ocrRoutes = require("./routes/ocr.routes");
const merchantRoutes = require("./routes/merchant.routes");
const insightRoutes = require("./routes/insight.routes");
const futureRoutes = require("./routes/future.routes");
const notificationRoutes = require("./routes/notification.routes");
const pdfRoutes = require("./routes/pdf.routes");
const { errorHandler, notFound } = require("./middleware/error.middleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "financeos-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/ocr", ocrRoutes);
app.use("/api/merchants", merchantRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/future", futureRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/pdf", pdfRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
