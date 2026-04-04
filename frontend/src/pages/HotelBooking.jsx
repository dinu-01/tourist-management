// frontend/src/pages/HotelBooking.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Snackbar,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

const steps = ["Select Dates", "Confirm Details", "Payment", "Confirmation"];

export default function HotelBooking() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const roomId = queryParams.get("room");

  const [loading, setLoading] = useState(true);
  const [hotel, setHotel] = useState(null);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [bookingData, setBookingData] = useState({
    checkInDate: null,
    checkOutDate: null,
    numberOfGuests: 1,
    numberOfRooms: 1,
    specialRequests: "",
    guestName: "",
    guestEmail: "",
    guestPhone: "",
  });
  const [availability, setAvailability] = useState(null);
  const [bookingComplete, setBookingComplete] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // ✅ Blue/White theme tokens
  const COLORS = {
    dark: "#0D47A1",
    dark2: "#0b3a86",
    primary: "#1976D2",
    light: "#E3F2FD",
    border: "rgba(13,71,161,0.18)",
    shadow: "0 18px 45px rgba(13,71,161,0.14)",
    text: "#0f172a",
    muted: "rgba(15,23,42,0.72)",
  };

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 3,
      backgroundColor: "rgba(13,71,161,0.03)",
      "& fieldset": { borderColor: COLORS.border },
      "&:hover fieldset": { borderColor: "rgba(13,71,161,0.35)" },
      "&.Mui-focused fieldset": { borderColor: COLORS.primary },
    },
    "& .MuiInputLabel-root": { color: "rgba(15,23,42,0.7)" },
    "& .MuiInputLabel-root.Mui-focused": { color: COLORS.primary },
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAuthToken(token);

    if (id && roomId) {
      loadHotelAndRoom();
      loadUserProfile(); // ✅ Load user profile from backend
    } else {
      setError("Missing hotel or room information");
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [id, roomId]);

  // ✅ Function to load logged in user's profile from backend
  const loadUserProfile = async () => {
    try {
      const response = await api.get("/auth/me"); // Adjust endpoint as needed
      const userData = response.data;
      console.log("👤 User profile loaded:", userData);
      
      setBookingData((prev) => ({
        ...prev,
        guestName: userData.name || userData.displayName || "",
        guestEmail: userData.email || "",
        guestPhone: userData.phoneNumber || userData.phone || "",
      }));
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // Try to get from localStorage as fallback
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setBookingData((prev) => ({
        ...prev,
        guestName: user.name || user.displayName || "",
        guestEmail: user.email || "",
        guestPhone: user.phoneNumber || user.phone || "",
      }));
    }
  };

  const loadHotelAndRoom = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/hotels/public/${id}`);
      const hotelData = res.data;

      const selectedRoom = hotelData.rooms?.find((r) => r._id === roomId);
      if (!selectedRoom) {
        setError("Selected room not found");
      } else {
        setHotel(hotelData);
        setRoom(selectedRoom);
      }
    } catch (err) {
      console.error("Load hotel error:", err);
      setError("Failed to load hotel details");
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    try {
      const checkIn = new Date(bookingData.checkInDate);
      const checkOut = new Date(bookingData.checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

      if (nights <= 0) {
        setSnackbar({
          open: true,
          message: "Check-out date must be after check-in date",
          severity: "error",
        });
        return;
      }

      // ✅ Check real availability from backend
      const availabilityCheck = await api.get("/bookings/availability", {
        params: {
          hotelId: id,
          roomId: room._id,
          checkInDate: checkIn.toISOString(),
          checkOutDate: checkOut.toISOString(),
        }
      });

      if (!availabilityCheck.data.available) {
        setSnackbar({
          open: true,
          message: "Room is not available for selected dates",
          severity: "error",
        });
        return;
      }

      const pricePerNight = room.pricePerNight;
      const subtotal = pricePerNight * bookingData.numberOfRooms * nights;
      const taxAmount = 0; // ✅ Tax amount removed (0%)
      const total = subtotal + taxAmount;

      setAvailability({
        available: true,
        nights,
        pricePerNight,
        subtotal,
        taxAmount,
        total,
      });

      setActiveStep(1);
    } catch (err) {
      console.error("Availability check error:", err);
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to check availability",
        severity: "error",
      });
    }
  };

  const createBooking = async () => {
    try {
      // Validate required fields before sending
      if (!bookingData.checkInDate || !bookingData.checkOutDate) {
        setSnackbar({
          open: true,
          message: "Please select check-in and check-out dates",
          severity: "error",
        });
        return;
      }

      if (!bookingData.guestName || !bookingData.guestEmail || !bookingData.guestPhone) {
        setSnackbar({
          open: true,
          message: "Please fill in your contact information",
          severity: "error",
        });
        return;
      }

      const checkIn = new Date(bookingData.checkInDate);
      const checkOut = new Date(bookingData.checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

      const bookingPayload = {
        hotelId: id,
        roomId: room._id,
        roomType: room.roomType,
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        numberOfGuests: parseInt(bookingData.numberOfGuests),
        numberOfRooms: parseInt(bookingData.numberOfRooms),
        pricePerNight: room.pricePerNight,
        specialRequests: bookingData.specialRequests || "",
        touristName: bookingData.guestName,
        touristEmail: bookingData.guestEmail,
        touristPhone: bookingData.guestPhone,
      };

      console.log("📤 Sending booking payload:", bookingPayload);

      const res = await api.post("/bookings", bookingPayload);

      console.log("✅ Booking response:", res.data);

      setBookingComplete(res.data.booking);
      setActiveStep(3);

      // ✅ Update available room count after successful booking
      if (room && room.availableRoomCount) {
        setRoom({
          ...room,
          availableRoomCount: room.availableRoomCount - parseInt(bookingData.numberOfRooms)
        });
      }

      setSnackbar({
        open: true,
        message: "Booking successful! 🎉",
        severity: "success",
      });
    } catch (err) {
      console.error("❌ Booking error:", err.response?.data || err.message);
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Booking failed. Please try again.",
        severity: "error",
      });
    }
  };

  const handleNext = () => {
    if (activeStep === 0) {
      if (!bookingData.checkInDate || !bookingData.checkOutDate) {
        setSnackbar({
          open: true,
          message: "Please select check-in and check-out dates",
          severity: "error",
        });
        return;
      }
      checkAvailability();
    } else if (activeStep === 1) {
      if (!bookingData.guestName || !bookingData.guestEmail || !bookingData.guestPhone) {
        setSnackbar({
          open: true,
          message: "Please fill in your contact information",
          severity: "error",
        });
        return;
      }
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(bookingData.guestEmail)) {
        setSnackbar({
          open: true,
          message: "Please enter a valid email address",
          severity: "error",
        });
        return;
      }
      // Validate phone (basic)
      if (!bookingData.guestPhone || bookingData.guestPhone.length < 10) {
        setSnackbar({
          open: true,
          message: "Please enter a valid phone number",
          severity: "error",
        });
        return;
      }
      setActiveStep(2);
    } else if (activeStep === 2) {
      createBooking();
    }
  };

  const handleBack = () => setActiveStep((prev) => prev - 1);

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "linear-gradient(135deg,#E3F2FD,#ffffff)",
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !hotel || !room) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 3, background: "linear-gradient(135deg,#E3F2FD,#ffffff)" }}>
        <Paper sx={{ p: 4, maxWidth: 420, textAlign: "center", borderRadius: 4, border: `1px solid ${COLORS.border}`, boxShadow: COLORS.shadow }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            {error || "Booking information not found"}
          </Alert>
          <Button
            variant="contained"
            onClick={() => navigate("/hotels")}
            sx={{ borderRadius: 3, fontWeight: 900, bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}
          >
            Browse Hotels
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg,#E3F2FD 0%, #ffffff 55%, #E3F2FD 100%)" }}>
        <PublicNavbar />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          {/* Header */}
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/hotel-tourist/${id}`)}
            sx={{ mb: 2, fontWeight: 900, color: COLORS.dark }}
          >
            Back to Hotel
          </Button>

          <Paper
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 4,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
              background: "rgba(255,255,255,0.92)",
              backdropFilter: "blur(10px)",
            }}
          >
            <Typography variant="h4" fontWeight={900} gutterBottom sx={{ color: COLORS.dark }}>
              Book Your Stay
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.muted }}>
              {hotel.hotelName} - {room.roomType} ({room.acType})
            </Typography>
            <Typography variant="body2" sx={{ color: COLORS.primary, mt: 1 }}>
              Available Rooms: {room.availableRoomCount}
            </Typography>
          </Paper>

          {/* Stepper */}
          <Paper sx={{ p: 2, mb: 3, borderRadius: 4, border: `1px solid ${COLORS.border}`, background: "rgba(255,255,255,0.86)" }}>
            <Stepper activeStep={activeStep} sx={{ px: 1 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel
                    sx={{
                      "& .MuiStepLabel-label": { fontWeight: 800 },
                      "& .MuiStepIcon-root.Mui-active": { color: COLORS.dark },
                      "& .MuiStepIcon-root.Mui-completed": { color: COLORS.primary },
                    }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>

          {/* Step Content */}
          <Paper sx={{ p: 4, borderRadius: 4, border: `1px solid ${COLORS.border}`, boxShadow: COLORS.shadow, background: "rgba(255,255,255,0.92)" }}>
            {activeStep === 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <DatePicker
                    label="Check-in Date"
                    value={bookingData.checkInDate}
                    onChange={(date) => setBookingData({ ...bookingData, checkInDate: date })}
                    slotProps={{ textField: { fullWidth: true, required: true, sx: fieldSx } }}
                    minDate={new Date()}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <DatePicker
                    label="Check-out Date"
                    value={bookingData.checkOutDate}
                    onChange={(date) => setBookingData({ ...bookingData, checkOutDate: date })}
                    slotProps={{ textField: { fullWidth: true, required: true, sx: fieldSx } }}
                    minDate={bookingData.checkInDate || new Date()}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Guests"
                    type="number"
                    value={bookingData.numberOfGuests}
                    onChange={(e) => setBookingData({ ...bookingData, numberOfGuests: e.target.value })}
                    InputProps={{ inputProps: { min: 1, max: room.maxGuests } }}
                    required
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Rooms"
                    type="number"
                    value={bookingData.numberOfRooms}
                    onChange={(e) => {
                      const rooms = parseInt(e.target.value);
                      if (rooms <= room.availableRoomCount) {
                        setBookingData({ ...bookingData, numberOfRooms: e.target.value });
                      } else {
                        setSnackbar({
                          open: true,
                          message: `Only ${room.availableRoomCount} rooms available`,
                          severity: "error",
                        });
                      }
                    }}
                    InputProps={{ inputProps: { min: 1, max: room.availableRoomCount } }}
                    required
                    sx={fieldSx}
                  />
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>
                    Available: {room.availableRoomCount} rooms
                  </Typography>
                </Grid>
              </Grid>
            )}

            {activeStep === 1 && availability && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" fontWeight={900} gutterBottom sx={{ color: COLORS.dark }}>
                    Booking Summary
                  </Typography>
                  <Paper sx={{ p: 2.2, borderRadius: 3, bgcolor: "rgba(13,71,161,0.04)", border: `1px solid ${COLORS.border}` }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Room:</Typography>
                      <Typography fontWeight={800}>{room.roomType}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Check-in:</Typography>
                      <Typography>{bookingData.checkInDate?.toLocaleDateString()}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Check-out:</Typography>
                      <Typography>{bookingData.checkOutDate?.toLocaleDateString()}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Nights:</Typography>
                      <Typography fontWeight={900}>{availability.nights}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Rooms:</Typography>
                      <Typography>{bookingData.numberOfRooms}</Typography>
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Price per night:</Typography>
                      <Typography>Rs. {availability.pricePerNight.toLocaleString()}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography color="text.secondary">Subtotal:</Typography>
                      <Typography>Rs. {availability.subtotal.toLocaleString()}</Typography>
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
                        Total:
                      </Typography>
                      <Typography variant="h5" sx={{ color: COLORS.primary, fontWeight: 900 }}>
                        Rs. {availability.total.toLocaleString()}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h6" fontWeight={900} gutterBottom sx={{ color: COLORS.dark }}>
                    Your Information
                  </Typography>

                  <TextField
                    fullWidth
                    label="Full Name"
                    value={bookingData.guestName}
                    onChange={(e) => setBookingData({ ...bookingData, guestName: e.target.value })}
                    required
                    sx={{ ...fieldSx, mb: 2 }}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={bookingData.guestEmail}
                    onChange={(e) => setBookingData({ ...bookingData, guestEmail: e.target.value })}
                    required
                    sx={{ ...fieldSx, mb: 2 }}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Phone Number"
                    value={bookingData.guestPhone}
                    onChange={(e) => setBookingData({ ...bookingData, guestPhone: e.target.value })}
                    required
                    placeholder="+94 XX XXX XXXX"
                    sx={{ ...fieldSx, mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Special Requests (Optional)"
                    value={bookingData.specialRequests}
                    onChange={(e) => setBookingData({ ...bookingData, specialRequests: e.target.value })}
                    placeholder="Any special requirements..."
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>
            )}

            {activeStep === 2 && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography variant="h5" fontWeight={900} gutterBottom sx={{ color: COLORS.dark }}>
                  Payment Details
                </Typography>
                <Typography sx={{ color: COLORS.muted }} paragraph>
                  Demo only — no real payment will be processed.
                </Typography>

                <Paper sx={{ p: 3, maxWidth: 420, mx: "auto", borderRadius: 4, bgcolor: "rgba(13,71,161,0.04)", border: `1px solid ${COLORS.border}` }}>
                  <Typography variant="h6" fontWeight={900} gutterBottom>
                    Total Amount: Rs. {availability?.total.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" sx={{ color: COLORS.muted }}>
                    Payment Method: Cash at Hotel
                  </Typography>
                  <Typography variant="body2" sx={{ color: COLORS.muted, mt: 1 }}>
                    No taxes applied
                  </Typography>
                </Paper>
              </Box>
            )}

            {activeStep === 3 && bookingComplete && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <CheckCircleIcon sx={{ fontSize: 80, color: "#16a34a", mb: 2 }} />
                <Typography variant="h4" fontWeight={900} sx={{ color: "#16a34a" }} gutterBottom>
                  Booking Confirmed! 🎉
                </Typography>
                <Typography variant="h6" fontWeight={900} gutterBottom sx={{ color: COLORS.dark }}>
                  Booking Code: {bookingComplete.bookingCode}
                </Typography>

                <Typography sx={{ color: COLORS.muted }} paragraph>
                  A confirmation email has been sent to {bookingComplete.touristEmail}
                </Typography>

                <Paper sx={{ p: 2, maxWidth: 420, mx: "auto", borderRadius: 4, bgcolor: "rgba(13,71,161,0.04)", border: `1px solid ${COLORS.border}`, mb: 3 }}>
                  <Typography>
                    <strong>Check-in:</strong>{" "}
                    {new Date(bookingComplete.checkInDate).toLocaleDateString()}
                  </Typography>
                  <Typography>
                    <strong>Check-out:</strong>{" "}
                    {new Date(bookingComplete.checkOutDate).toLocaleDateString()}
                  </Typography>
                  <Typography>
                    <strong>Total:</strong> Rs. {bookingComplete.totalAmount.toLocaleString()}
                  </Typography>
                  <Typography>
                    <strong>Status:</strong> {bookingComplete.status.toUpperCase()}
                  </Typography>
                </Paper>

                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate("/my-bookings")}
                  sx={{
                    mr: 2,
                    borderRadius: 3,
                    fontWeight: 900,
                    bgcolor: COLORS.dark,
                    "&:hover": { bgcolor: COLORS.dark2 },
                  }}
                >
                  View My Bookings
                </Button>

                <Button
                  variant="outlined"
                  onClick={() => navigate("/hotels")}
                  sx={{ borderRadius: 3, fontWeight: 900, borderColor: COLORS.dark, color: COLORS.dark }}
                >
                  Browse More Hotels
                </Button>
              </Box>
            )}

            {/* Navigation Buttons */}
            {activeStep < 3 && (
              <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}>
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  sx={{ borderRadius: 3, fontWeight: 900, borderColor: COLORS.dark, color: COLORS.dark }}
                >
                  Back
                </Button>

                <Button
                  variant="contained"
                  onClick={handleNext}
                  sx={{
                    borderRadius: 3,
                    fontWeight: 900,
                    bgcolor: COLORS.dark,
                    "&:hover": { bgcolor: COLORS.dark2 },
                  }}
                >
                  {activeStep === 2 ? "Confirm Booking" : "Continue"}
                </Button>
              </Box>
            )}
          </Paper>
        </Container>
        <PublicFooter />
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  );
}