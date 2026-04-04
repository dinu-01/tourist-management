const mongoose = require("mongoose");

const vehicleBookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, required: true },

    // Tourist
    touristId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    touristName: { type: String, required: true },
    touristEmail: { type: String, required: true },
    touristPhone: { type: String, required: true },

    // Center + Vehicle
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: "VehicleCenter", required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    vehicleId: { type: mongoose.Schema.Types.ObjectId, required: true },
    vehicleName: { type: String, required: true },
    vehicleType: { type: String, required: true },

    // Rent period
    pickupDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    quantity: { type: Number, required: true, min: 1 },

    pickupLocation: { type: String, required: true },
    destination: { type: String, default: "" },
    specialRequests: { type: String, default: "" },

    pricePerDay: { type: Number, default: 0 },
    totalDays: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "rejected"],
      default: "pending",
    },

    bookedAt: { type: Date, default: Date.now },
    confirmedAt: Date,
    cancelledAt: Date,
    completedAt: Date,
    rejectedAt: Date,
  },
  { timestamps: true }
);

vehicleBookingSchema.index({ centerId: 1, vehicleId: 1, pickupDate: 1, returnDate: 1 });

module.exports = mongoose.model("VehicleBooking", vehicleBookingSchema);