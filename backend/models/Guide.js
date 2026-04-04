// models/Guide.js
const mongoose = require("mongoose");

const guideSchema = new mongoose.Schema(
  {
    guideId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      index: true, 
      unique: true 
    },
    guideCode: { type: String, unique: true, index: true },

    displayName: { type: String, required: true },
    city: { type: String, required: true },

    experienceYears: { type: Number, required: true, min: 0 },
    shortDescription: { type: String, required: true },

    languages: [{ type: String }],
    contactNumber: { type: String, required: true },
    emailAddress: { type: String, required: true },

    profilePicUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Guide", guideSchema);