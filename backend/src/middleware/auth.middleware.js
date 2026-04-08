const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = header.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-password");

    if (!user) return res.status(401).json({ message: "Unauthorized" });
    req.user = user;
    return next();
  } catch (_err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = { protect };
