const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },

    role: {
      type: String,
      enum: ["admin", "tourist", "vehicleOwner", "guide", "hotelOwner"],
      required: true
    },
    

    // Tourist auto-approved | Providers need approval
    approvalStatus: {
      type: String,
      enum: ["approved", "pending", "rejected"],
      default: "pending"
    },
    // Provider profile completed or not
profileCompleted: { type: Boolean, default: false },
    
  },
  
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);