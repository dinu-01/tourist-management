const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    roomType: { type: String, enum: ["Single", "Double", "Family", "Deluxe"], required: true },
    acType: { type: String, enum: ["AC", "Non-AC"], required: true },
    pricePerNight: { type: Number, required: true },
    maxGuests: { type: Number, required: true },
    availableRoomCount: { type: Number, required: true },
    facilities: [{ type: String }],
    images: [{ type: String }], // ✅ room images paths
  },
  { timestamps: true }
);

const hotelSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    hotelCode: { type: String, unique: true, index: true },

    hotelName: { type: String, required: true },
    shortDescription: { type: String, required: true },
    hotelType: { type: String, enum: ["Budget", "Villa", "Resort", "3 Star", "5 Star"], required: true },
    starRating: { type: Number, min: 1, max: 5, required: true },

    contactNumber: { type: String, required: true },
    emailAddress: { type: String, required: true },

    location: {
      country: { type: String, required: true },
      city: { type: String, required: true },
      fullAddress: { type: String, required: true },
      nearbyPlaces: [{ type: String }],
    },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },

    profilePicUrl: { type: String, default: "" },
    rooms: [roomSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Hotel", hotelSchema);