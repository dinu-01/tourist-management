require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "paramithaparamith@gmail.com";
    const exists = await User.findOne({ email });
    if (exists) {
      console.log("Admin already exists:", email);
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash("Admin@123", 10);

    await User.create({
      name: "System Admin",
      email,
      passwordHash,
      role: "admin",
      approvalStatus: "approved",
    });

    console.log("✅ Admin created");
    console.log("Email:", email);
    console.log("Password: Admin@123");
    process.exit(0);
  } catch (e) {
    console.log(e);
    process.exit(1);
  }
})();