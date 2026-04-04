  // backend/controllers/touristController.js
const TouristProfile = require("../models/TouristProfile");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ✅ Create Tourist Profile
exports.createProfile = async (req, res, next) => {
  try {
    // Check if profile already exists
    const existingProfile = await TouristProfile.findOne({ userId: req.user.id });
    if (existingProfile) {
      return res.status(400).json({ message: "Profile already exists" });
    }

    // Handle profile picture
    const profilePicture = req.file ? `/uploads/tourists/${req.file.filename}` : "";

    // Create new profile
    const profile = await TouristProfile.create({
      userId: req.user.id,
      fullName: req.body.fullName,
      displayName: req.body.displayName,
      dateOfBirth: req.body.dateOfBirth,
      gender: req.body.gender,
      phoneNumber: req.body.phoneNumber,
      address: req.body.address,
      city: req.body.city,
      country: req.body.country || "Sri Lanka",
      preferredLanguage: req.body.preferredLanguage || "English",
      currency: req.body.currency || "LKR",
      profilePicture,
      bio: req.body.bio,
      socialLinks: {
        facebook: req.body.facebook,
        instagram: req.body.instagram,
        twitter: req.body.twitter,
      },
    });

    // Update user's profileCompleted status
    await User.findByIdAndUpdate(req.user.id, { profileCompleted: true });

    res.status(201).json({
      message: "Profile created successfully",
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// ✅ Get Tourist Profile
exports.getProfile = async (req, res, next) => {
  try {
    console.log("Getting profile for user:", req.user?.id); // Debug log
    
    const profile = await TouristProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  } catch (error) {
    console.error("Get profile error:", error);
    next(error);
  }
};

// ✅ Update Tourist Profile
exports.updateProfile = async (req, res, next) => {
  try {
    let profile = await TouristProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Handle profile picture update
    const profilePicture = req.file 
      ? `/uploads/tourists/${req.file.filename}` 
      : profile.profilePicture;

    // Update profile
    profile = await TouristProfile.findOneAndUpdate(
      { userId: req.user.id },
      {
        fullName: req.body.fullName,
        displayName: req.body.displayName,
        dateOfBirth: req.body.dateOfBirth,
        gender: req.body.gender,
        phoneNumber: req.body.phoneNumber,
        address: req.body.address,
        city: req.body.city,
        country: req.body.country,
        preferredLanguage: req.body.preferredLanguage,
        currency: req.body.currency,
        profilePicture,
        bio: req.body.bio,
        socialLinks: {
          facebook: req.body.facebook,
          instagram: req.body.instagram,
          twitter: req.body.twitter,
        },
      },
      { new: true, runValidators: true }
    );

    res.json({
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// ✅ Delete Tourist Profile & Account
exports.deleteProfile = async (req, res, next) => {
  try {
    // Delete profile
    await TouristProfile.findOneAndDelete({ userId: req.user.id });
    
    // Delete user account
    await User.findByIdAndDelete(req.user.id);

    res.json({ 
      message: "Profile and account deleted successfully",
      redirect: "/" // Frontend එකට කියන්න home page එකට යන්න
    });
  } catch (error) {
    next(error);
  }
};

// ✅ Change Password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.id);
    
    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update password
    user.passwordHash = passwordHash;
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    next(error);
  }
};