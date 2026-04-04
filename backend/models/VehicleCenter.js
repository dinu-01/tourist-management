// backend/models/VehicleCenter.js
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    vehicleName: { type: String, required: true },
    vehicleType: { type: String, enum: ["Car", "Van", "Bus", "Bike", "Tuk"], required: true },
    transmission: { type: String, enum: ["Auto", "Manual"], required: true },
    fuelType: { type: String, enum: ["Petrol", "Diesel", "Hybrid", "Electric"], required: true },
    pricePerDay: { type: Number, required: true },
    availableCount: { type: Number, required: true },
    features: [{ type: String }],
    images: [{ type: String }],
  },
  { timestamps: true }
);

const vehicleCenterSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    centerCode: { type: String, unique: true, index: true },

    centerName: { type: String, required: true },
    centerType: { type: String, enum: ["Rental", "Service", "Both"], required: true },
    shortDescription: { type: String, required: true },

    contactNumber: { type: String, required: true },
    emailAddress: { type: String, required: true },

    location: {
      country: { type: String, required: true },
      city: { type: String, required: true },
      fullAddress: { type: String, required: true },
      // ❌ REMOVED latitude and longitude
      nearbyPlaces: [{ type: String }],
    },

    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },

    profilePicUrl: { type: String, default: "" },

    vehicles: [vehicleSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("VehicleCenter", vehicleCenterSchema);