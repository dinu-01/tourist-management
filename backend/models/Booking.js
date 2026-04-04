// backend/models/Booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, required: true },
    
    // Who booked
    touristId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    touristName: { type: String, required: true },
    touristEmail: { type: String, required: true },
    touristPhone: { type: String, required: true },
    
    // What they booked
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: "Hotel", required: true },
    hotelName: { type: String, required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, required: true },
    roomType: { type: String, required: true },
    
    // Booking details
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    numberOfGuests: { type: Number, required: true, min: 1 },
    numberOfRooms: { type: Number, required: true, min: 1 },
    
    // Pricing
    pricePerNight: { type: Number, required: true },
    totalNights: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    
    // Status
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "rejected"],
      default: "pending",
    },
    
    // Special requests
    specialRequests: { type: String, default: "" },
    
    // Payment (optional for now)
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },
    paymentMethod: { type: String, default: "cash" },
    
    // Timestamps
    bookedAt: { type: Date, default: Date.now },
    confirmedAt: Date,
    cancelledAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

// Index for faster queries
bookingSchema.index({ touristId: 1, status: 1 });
bookingSchema.index({ hotelId: 1, status: 1 });
bookingSchema.index({ checkInDate: 1, checkOutDate: 1 });

module.exports = mongoose.model("Booking", bookingSchema);