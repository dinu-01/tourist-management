// backend/models/Feedback.js
const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    // Who gave feedback
    touristId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    touristName: { type: String, required: true },
    touristEmail: { type: String, required: true },
    
    // Who receives feedback
    providerId: { type: mongoose.Schema.Types.ObjectId, required: true },
    providerType: { 
      type: String, 
      enum: ["hotel", "guide", "vehicleCenter"],
      required: true 
    },
    providerName: { type: String, required: true },
    
    // Booking reference
    bookingId: { type: mongoose.Schema.Types.ObjectId, required: true },
    bookingType: { 
      type: String, 
      enum: ["hotel", "vehicle", "guide"],
      required: true 
    },
    
    // Feedback details
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, maxlength: 100 },
    comment: { type: String, required: true, maxlength: 500 },
    
    // Status
    isVisible: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false }, // Admin verified
    
    // Admin response
    adminResponse: { type: String, default: "" },
    respondedAt: Date,
    
    // Images (optional)
    images: [{ type: String }],
  },
  { timestamps: true }
);

// Index for faster queries
feedbackSchema.index({ providerId: 1, providerType: 1 });
feedbackSchema.index({ touristId: 1 });
feedbackSchema.index({ rating: 1 });
feedbackSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Feedback", feedbackSchema);