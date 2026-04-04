// backend/models/TouristProfile.js
const mongoose = require("mongoose");

const touristProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // එක user ට එක profile එකයි
    },
    // Basic Info
    fullName: { type: String, required: true },
    displayName: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    
    // Contact Info
    phoneNumber: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, default: "Sri Lanka" },
    
    // Preferences
    preferredLanguage: { type: String, default: "English" },
    currency: { type: String, default: "LKR" },
    
    // Profile Picture
    profilePicture: { type: String, default: "" },
    
    // Bio
    bio: { type: String, maxlength: 500 },
    
    // Social Links (optional)
    socialLinks: {
      facebook: String,
      instagram: String,
      twitter: String,
    },
    
    // Stats
    totalBookings: { type: Number, default: 0 },
    memberSince: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TouristProfile", touristProfileSchema);