const transporter = require("../utils/mailTransporter");

async function sendMail({ to, subject, html }) {
  if (!to) return;
  return await transporter.sendMail({
    from: `"Tourism Management System" <${process.env.MAIL_FROM}>`,
    to,
    subject,
    html,
  });
}

async function sendBookingCreatedToAdmin({ bookingType, booking }) {
  return await sendMail({
    to: process.env.ADMIN_EMAIL,
    subject: `New ${bookingType} booking created`,
    html: `
      <h2>New ${bookingType} Booking</h2>
      <p><b>Booking Code:</b> ${booking.bookingCode}</p>
      <p><b>Tourist:</b> ${booking.touristName}</p>
      <p><b>Email:</b> ${booking.touristEmail}</p>
      <p><b>Status:</b> ${booking.status}</p>
    `,
  });
}

async function sendBookingCreatedToProvider({ to, bookingType, booking, providerName }) {
  return await sendMail({
    to,
    subject: `New ${bookingType} booking request`,
    html: `
      <h2>New ${bookingType} Booking Request</h2>
      <p>Hello ${providerName || "Provider"},</p>
      <p><b>Booking Code:</b> ${booking.bookingCode}</p>
      <p><b>Tourist:</b> ${booking.touristName}</p>
      <p><b>Email:</b> ${booking.touristEmail}</p>
      <p><b>Status:</b> ${booking.status}</p>
    `,
  });
}

async function sendBookingStatusToUser({ bookingType, booking, status }) {
  return await sendMail({
    to: booking.touristEmail,
    subject: `${bookingType} booking ${status}`,
    html: `
      <h2>Your ${bookingType} Booking was ${status}</h2>
      <p><b>Booking Code:</b> ${booking.bookingCode}</p>
      <p><b>Name:</b> ${booking.touristName}</p>
      <p><b>Status:</b> ${status}</p>
    `,
  });
}

module.exports = {
  sendBookingCreatedToAdmin,
  sendBookingCreatedToProvider,
  sendBookingStatusToUser,
};