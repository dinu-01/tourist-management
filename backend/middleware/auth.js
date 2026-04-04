const jwt = require("jsonwebtoken");
const User = require("../models/User");

const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "No token" });

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, approvalStatus }
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
  next();
};

const requireApprovedProvider = async (req, res, next) => {
  try {
    // ✅ FIX: guide role එකත් provider list එකට දාන්න
    const isProvider = ["vehicleOwner", "guide", "hotelOwner"].includes(req.user.role);
    if (!isProvider) return next();

    const user = await User.findById(req.user.id).select("approvalStatus");
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.approvalStatus !== "approved") {
      return res.status(403).json({ message: "Admin approval required" });
    }

    next();
  } catch (e) {
    next(e);
  }
};

module.exports = { auth, requireRole, requireApprovedProvider };