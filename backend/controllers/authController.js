const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, approvalStatus: user.approvalStatus },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already used" });

    const passwordHash = await bcrypt.hash(password, 10);

    let approvalStatus = "pending";
    if (role === "tourist") approvalStatus = "approved"; // ✅ tourist auto-approved

    // NOTE: admin user normally created manually/seeded
    if (role === "admin") return res.status(400).json({ message: "Admin cannot self-register" });

    const user = await User.create({ name, email, passwordHash, role, approvalStatus });

    const token = signToken(user);

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, role: user.role, approvalStatus: user.approvalStatus }
    });
  } catch (e) {
    next(e);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const token = signToken(user);

    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role, approvalStatus: user.approvalStatus }
    });
  } catch (e) {
    next(e);
  }
};
exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      approvalStatus: user.approvalStatus,
    });
  } catch (e) {
    next(e);
  }
};