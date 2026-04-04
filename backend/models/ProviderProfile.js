const mongoose = require("mongoose");

const providerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },

    fullName: { type: String, required: true },
    address: { type: String, required: true },      
    age: { type: Number, required: true },
    personalEmail: { type: String, required: true },
    nic: { type: String, required: true },
    location: { type: String, required: true },
    phoneNumbers: [{ type: String, required: true }],

    // which provider type
    providerType: {
      type: String,
      enum: ["vehicleOwner", "tourGuide", "hotelOwner"],
      required: true
    },

    profileCompleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProviderProfile", providerProfileSchema);