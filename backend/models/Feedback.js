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
      required: true,
    },
    providerName: { type: String, required: true },

    // Booking reference
    bookingId: { type: mongoose.Schema.Types.ObjectId, required: true },
    bookingType: {
      type: String,
      enum: ["hotel", "vehicle", "guide"],
      required: true,
    },

    // Feedback details
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, maxlength: 100 },
    comment: { type: String, required: true, maxlength: 500 },

    // Status
    isVisible: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },

    // Admin response
    adminResponse: { type: String, default: "" },
    respondedAt: Date,

    // Images
    images: [{ type: String }],

    // Edit history
    editHistory: [
      {
        version: Number,
        rating: Number,
        title: String,
        comment: String,
        editedAt: { type: Date, default: Date.now },
        editedBy: { type: String, enum: ["tourist", "admin"] },
      },
    ],
  },
  { timestamps: true }
);

// Indexes
feedbackSchema.index({ providerId: 1, providerType: 1 });
feedbackSchema.index({ touristId: 1 });
feedbackSchema.index({ rating: 1 });
feedbackSchema.index({ createdAt: -1 });
feedbackSchema.index({ isVisible: 1, isVerified: 1 });

// Fixed middleware
feedbackSchema.pre("save", function () {
  // only track when feedback content changes
  if (
    !this.isModified("rating") &&
    !this.isModified("title") &&
    !this.isModified("comment")
  ) {
    return;
  }

  // do not add history on first create
  if (this.isNew) {
    return;
  }

  if (!this.editHistory) {
    this.editHistory = [];
  }

  this.editHistory.push({
    version: this.editHistory.length + 1,
    rating: this.rating,
    title: this.title,
    comment: this.comment,
    editedAt: new Date(),
    editedBy: "tourist",
  });
});

module.exports = mongoose.model("Feedback", feedbackSchema);