// frontend/src/pages/HotelDetails.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Rating,
  Snackbar,
  Tab,
  Tabs,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useParams, useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import PeopleIcon from "@mui/icons-material/People";
import HotelIcon from "@mui/icons-material/Hotel";
import WifiIcon from "@mui/icons-material/Wifi";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import PoolIcon from "@mui/icons-material/Pool";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import RefreshIcon from "@mui/icons-material/Refresh";

const API_BASE = "http://localhost:5000";

export default function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ Box Type Theme (Blue/White - Sharp corners)
  const COLORS = {
    dark: "#0D47A1",
    dark2: "#0b3a86",
    primary: "#1976D2",
    light: "#E3F2FD",
    border: "rgba(13,71,161,0.12)",
    shadow: "0 2px 8px rgba(0,0,0,0.06)",
    text: "#0f172a",
    muted: "rgba(15,23,42,0.68)",
    glass: "#ffffff",
  };

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingDialog, setBookingDialog] = useState(false);
  const [bookingStep, setBookingStep] = useState(0);
  const [availability, setAvailability] = useState(null);
  const [bookingData, setBookingData] = useState({
    checkInDate: null,
    checkOutDate: null,
    numberOfGuests: 1,
    numberOfRooms: 1,
    specialRequests: "",
    phone: "",
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [tabValue, setTabValue] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
    if (token) setAuthToken(token);

    if (id) loadHotel();
    else {
      setError("Invalid hotel ID");
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [id]);

  const loadHotel = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/hotels/public/${id}`);
      if (res.data) setHotel(res.data);
      else setError("Hotel data is empty");
    } catch (err) {
      if (err.response?.status === 404) setError("Hotel not found");
      else if (err.response?.status === 403) setError("You don't have permission to view this hotel");
      else if (err.code === "ERR_NETWORK")
        setError("Cannot connect to server. Please check backend is running on port 5000.");
      else setError(err?.response?.data?.message || "Failed to load hotel details");
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (room) => {
    if (!isLoggedIn) {
      setSnackbar({
        open: true,
        message: "Please login to book a room",
        severity: "warning",
      });
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    setSelectedRoom(room);
    setBookingDialog(true);
    setBookingStep(0);
    setAvailability(null);
    setBookingData({
      checkInDate: null,
      checkOutDate: null,
      numberOfGuests: 1,
      numberOfRooms: 1,
      specialRequests: "",
      phone: "",
    });
  };

  const checkAvailability = async () => {
    try {
      const res = await api.get("/bookings/availability", {
        params: {
          hotelId: id,
          roomId: selectedRoom._id,
          checkInDate: bookingData.checkInDate.toISOString(),
          checkOutDate: bookingData.checkOutDate.toISOString(),
          numberOfRooms: bookingData.numberOfRooms,
        },
      });
      setAvailability(res.data);
      setBookingStep(1);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Availability check failed",
        severity: "error",
      });
    }
  };

  const createBooking = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      const bookingPayload = {
        hotelId: id,
        roomId: selectedRoom._id,
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        numberOfGuests: parseInt(bookingData.numberOfGuests),
        numberOfRooms: parseInt(bookingData.numberOfRooms),
        specialRequests: bookingData.specialRequests,
        touristName: user.name,
        touristEmail: user.email,
        touristPhone: bookingData.phone,
      };

      await api.post("/bookings", bookingPayload);

      setBookingStep(2);
      setSnackbar({
        open: true,
        message: "Booking successful! 🎉",
        severity: "success",
      });

      setTimeout(() => {
        setBookingDialog(false);
        navigate("/my-bookings");
      }, 2500);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Booking failed",
        severity: "error",
      });
    }
  };

  const getFacilityIcon = (facility) => {
    const lower = facility.toLowerCase();
    if (lower.includes("wifi")) return <WifiIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("ac") || lower.includes("air")) return <AcUnitIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("park")) return <LocalParkingIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("rest")) return <RestaurantIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("pool")) return <PoolIcon sx={{ fontSize: 12 }} />;
    return <HotelIcon sx={{ fontSize: 12 }} />;
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          bgcolor: COLORS.light,
        }}
      >
        <CircularProgress size={48} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          p: 2,
          bgcolor: COLORS.light,
        }}
      >
        <Paper
          sx={{
            p: 2.5,
            maxWidth: 420,
            borderRadius: 1,
            background: COLORS.glass,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            textAlign: "center",
          }}
        >
          <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>
            {error}
          </Alert>
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap" }}>
            <Button
              variant="contained"
              onClick={loadHotel}
              startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
              size="small"
              sx={{ fontWeight: 900, borderRadius: 1, bgcolor: COLORS.dark }}
            >
              Try Again
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/hotels")}
              size="small"
              sx={{ fontWeight: 900, borderRadius: 1, borderColor: COLORS.dark, color: COLORS.dark }}
            >
              Back to Hotels
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  if (!hotel) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          bgcolor: COLORS.light,
        }}
      >
        <Paper
          sx={{
            p: 2.5,
            borderRadius: 1,
            background: COLORS.glass,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            textAlign: "center",
          }}
        >
          <HotelIcon sx={{ fontSize: 48, color: COLORS.primary, mb: 1 }} />
          <Typography variant="h6" fontWeight={900} gutterBottom>
            Hotel not found
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/hotels")}
            size="small"
            sx={{ mt: 1, borderRadius: 1, fontWeight: 900, bgcolor: COLORS.dark }}
          >
            Browse Hotels
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          minHeight: "100vh",
          py: 2,
          bgcolor: COLORS.light,
        }}
      >
        <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2 } }}>
          {/* Back Button */}
          <Button
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={() => navigate("/hotels")}
            size="small"
            sx={{ mb: 1.5, fontWeight: 900, color: COLORS.dark, fontSize: "0.75rem" }}
          >
            Back to Hotels
          </Button>

          {/* Hotel Header */}
          <Paper
            sx={{
              p: 1.5,
              mb: 2,
              borderRadius: 1,
              background: COLORS.glass,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
            }}
          >
            <Grid container spacing={1.5}>
              <Grid item xs={12} md={4}>
                <CardMedia
                  component="img"
                  height="180"
                  image={
                    hotel.profilePicUrl
                      ? `${API_BASE}${hotel.profilePicUrl}`
                      : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=60"
                  }
                  alt={hotel.hotelName}
                  sx={{ borderRadius: 1, objectFit: "cover" }}
                />
              </Grid>

              <Grid item xs={12} md={8}>
                <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark, mb: 0.5 }}>
                  {hotel.hotelName}
                </Typography>

                <Box sx={{ display: "flex", gap: 0.5, mb: 1, flexWrap: "wrap" }}>
                  <Chip
                    label={hotel.hotelType}
                    size="small"
                    sx={{ bgcolor: COLORS.dark, color: "white", fontWeight: 900, fontSize: "0.65rem", height: 22 }}
                  />
                  <Chip
                    label={`${hotel.starRating || 0} Star`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: "0.65rem", height: 22 }}
                  />
                  {hotel.hotelCode && (
                    <Chip label={hotel.hotelCode} size="small" variant="outlined" sx={{ fontSize: "0.65rem", height: 22 }} />
                  )}
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
                  <Rating value={hotel.starRating || 0} readOnly size="small" />
                </Box>

                <Typography variant="body2" sx={{ mb: 1, color: COLORS.muted, fontSize: "0.75rem" }}>
                  {hotel.shortDescription?.length > 120 ? `${hotel.shortDescription.substring(0, 120)}...` : hotel.shortDescription}
                </Typography>

                <Box sx={{ mt: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                    <LocationOnIcon sx={{ color: COLORS.primary, fontSize: 14 }} />
                    <Typography variant="caption">
                      <strong>Location:</strong> {hotel.location?.city}, {hotel.location?.country}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                    <PhoneIcon sx={{ color: COLORS.primary, fontSize: 14 }} />
                    <Typography variant="caption">
                      <strong>Contact:</strong> {hotel.contactNumber || "-"}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <EmailIcon sx={{ color: COLORS.primary, fontSize: 14 }} />
                    <Typography variant="caption">
                      <strong>Email:</strong> {hotel.emailAddress || "-"}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {/* Tabs */}
          <Paper
            sx={{
              borderRadius: 1,
              background: COLORS.glass,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
              mb: 2,
              overflow: "hidden",
            }}
          >
            <Tabs
              value={tabValue}
              onChange={(e, v) => setTabValue(v)}
              sx={{
                "& .MuiTab-root": { fontWeight: 900, fontSize: "0.75rem", minHeight: 40, py: 0.5 },
                "& .MuiTabs-indicator": { bgcolor: COLORS.dark, height: 2 },
              }}
            >
              <Tab label="Rooms" />
              <Tab label="About" />
              <Tab label="Reviews" />
            </Tabs>
          </Paper>

          {/* Rooms Tab */}
          {tabValue === 0 && (
            <Box>
              <Typography variant="subtitle1" fontWeight={900} gutterBottom sx={{ color: COLORS.dark, mb: 1.5 }}>
                Available Rooms ({hotel.rooms?.length || 0})
              </Typography>

              {!hotel.rooms || hotel.rooms.length === 0 ? (
                <Paper
                  sx={{
                    p: 2.5,
                    borderRadius: 1,
                    background: COLORS.glass,
                    border: `1px solid ${COLORS.border}`,
                    textAlign: "center",
                  }}
                >
                  <HotelIcon sx={{ fontSize: 40, color: COLORS.primary, mb: 1 }} />
                  <Typography variant="body2" sx={{ color: COLORS.muted }}>
                    No rooms available at the moment
                  </Typography>
                </Paper>
              ) : (
                <Grid container spacing={1.5}>
                  {hotel.rooms.map((room) => (
                    <Grid item xs={12} key={room._id}>
                      <Card
                        sx={{
                          borderRadius: 1,
                          overflow: "hidden",
                          border: `1px solid ${COLORS.border}`,
                          background: COLORS.glass,
                          boxShadow: COLORS.shadow,
                        }}
                      >
                        <Grid container>
                          <Grid item xs={12} sm={3}>
                            <CardMedia
                              component="img"
                              height="120"
                              image={
                                room.images?.[0]
                                  ? `${API_BASE}${room.images[0]}`
                                  : "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=60"
                              }
                              alt={room.roomType}
                              sx={{ objectFit: "cover", height: "100%", minHeight: 120 }}
                            />
                          </Grid>

                          <Grid item xs={12} sm={9}>
                            <CardContent sx={{ p: 1.2 }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 1 }}>
                                <Box>
                                  <Typography variant="body1" fontWeight={900} sx={{ color: COLORS.text, fontSize: "0.9rem" }}>
                                    {room.roomType} - {room.acType}
                                  </Typography>

                                  <Box sx={{ display: "flex", gap: 0.5, mt: 0.5, flexWrap: "wrap" }}>
                                    <Chip icon={<PeopleIcon sx={{ fontSize: 12 }} />} label={`Max ${room.maxGuests} Guests`} size="small" sx={{ fontSize: "0.6rem", height: 22 }} />
                                    <Chip
                                      icon={<HotelIcon sx={{ fontSize: 12 }} />}
                                      label={`${room.availableRoomCount} Rooms`}
                                      size="small"
                                      color={room.availableRoomCount > 0 ? "success" : "error"}
                                      sx={{ fontSize: "0.6rem", height: 22 }}
                                    />
                                  </Box>
                                </Box>

                                <Box sx={{ textAlign: "right" }}>
                                  <Typography variant="h6" sx={{ color: COLORS.dark, fontWeight: 900, fontSize: "1rem" }}>
                                    Rs. {room.pricePerNight?.toLocaleString()}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: COLORS.muted, fontSize: "0.6rem" }}>
                                    per night
                                  </Typography>
                                </Box>
                              </Box>

                              {room.facilities?.length > 0 && (
                                <Box sx={{ mt: 1 }}>
                                  <Typography variant="caption" fontWeight={900} sx={{ fontSize: "0.65rem" }}>
                                    Facilities:
                                  </Typography>
                                  <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mt: 0.5 }}>
                                    {room.facilities.slice(0, 4).map((facility, i) => (
                                      <Chip
                                        key={i}
                                        icon={getFacilityIcon(facility)}
                                        label={facility}
                                        size="small"
                                        variant="outlined"
                                        sx={{ fontSize: "0.6rem", height: 22 }}
                                      />
                                    ))}
                                    {room.facilities.length > 4 && (
                                      <Chip label={`+${room.facilities.length - 4}`} size="small" sx={{ fontSize: "0.6rem", height: 22 }} />
                                    )}
                                  </Box>
                                </Box>
                              )}

                              <Box sx={{ mt: 1, display: "flex", justifyContent: "flex-end" }}>
                                <Button
                                  variant="contained"
                                  size="small"
                                  startIcon={<BookOnlineIcon sx={{ fontSize: 14 }} />}
                                  onClick={() => handleBookRoom(room)}
                                  disabled={room.availableRoomCount === 0}
                                  sx={{
                                    borderRadius: 1,
                                    fontWeight: 900,
                                    fontSize: "0.7rem",
                                    py: 0.4,
                                    px: 1.5,
                                    bgcolor: COLORS.dark,
                                  }}
                                >
                                  {room.availableRoomCount === 0 ? "Sold Out" : "Book Now"}
                                </Button>
                              </Box>
                            </CardContent>
                          </Grid>
                        </Grid>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {/* About Tab */}
          {tabValue === 1 && (
            <Paper
              sx={{
                p: 1.5,
                borderRadius: 1,
                background: COLORS.glass,
                border: `1px solid ${COLORS.border}`,
                boxShadow: COLORS.shadow,
              }}
            >
              <Typography variant="subtitle1" fontWeight={900} gutterBottom sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                About {hotel.hotelName}
              </Typography>
              <Typography variant="body2" paragraph sx={{ color: COLORS.muted, fontSize: "0.75rem" }}>
                {hotel.shortDescription}
              </Typography>

              <Divider sx={{ my: 1 }} />

              <Typography variant="subtitle1" fontWeight={900} gutterBottom sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                Location Details
              </Typography>
              <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
                <strong>Address:</strong> {hotel.location?.fullAddress || "N/A"}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
                <strong>City:</strong> {hotel.location?.city || "N/A"}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
                <strong>Country:</strong> {hotel.location?.country || "Sri Lanka"}
              </Typography>
            </Paper>
          )}

          {/* Reviews Tab */}
          {tabValue === 2 && (
            <Paper
              sx={{
                p: 1.5,
                borderRadius: 1,
                background: COLORS.glass,
                border: `1px solid ${COLORS.border}`,
                boxShadow: COLORS.shadow,
                textAlign: "center",
              }}
            >
              <Typography variant="body2" sx={{ color: COLORS.muted }}>
                Reviews coming soon...
              </Typography>
            </Paper>
          )}
        </Container>
      </Box>

      {/* Booking Dialog */}
      <Dialog open={bookingDialog} onClose={() => setBookingDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5 }}>
          <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
            Book {selectedRoom?.roomType} Room
          </Typography>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 2 }}>
          <Stepper activeStep={bookingStep} sx={{ my: 1.5, "& .MuiStepLabel-label": { fontSize: "0.7rem" } }}>
            <Step><StepLabel>Dates</StepLabel></Step>
            <Step><StepLabel>Details</StepLabel></Step>
            <Step><StepLabel>Complete</StepLabel></Step>
          </Stepper>

          {bookingStep === 0 && (
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Check-in"
                  value={bookingData.checkInDate}
                  onChange={(date) => setBookingData({ ...bookingData, checkInDate: date })}
                  slotProps={{ textField: { fullWidth: true, required: true, size: "small" } }}
                  minDate={new Date()}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Check-out"
                  value={bookingData.checkOutDate}
                  onChange={(date) => setBookingData({ ...bookingData, checkOutDate: date })}
                  slotProps={{ textField: { fullWidth: true, required: true, size: "small" } }}
                  minDate={bookingData.checkInDate || new Date()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Guests"
                  type="number"
                  value={bookingData.numberOfGuests}
                  onChange={(e) => setBookingData({ ...bookingData, numberOfGuests: e.target.value })}
                  InputProps={{ inputProps: { min: 1, max: selectedRoom?.maxGuests } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Rooms"
                  type="number"
                  value={bookingData.numberOfRooms}
                  onChange={(e) => setBookingData({ ...bookingData, numberOfRooms: e.target.value })}
                  InputProps={{ inputProps: { min: 1, max: selectedRoom?.availableRoomCount } }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  label="Phone Number"
                  value={bookingData.phone}
                  onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                  placeholder="+94 XX XXX XXXX"
                />
              </Grid>
            </Grid>
          )}

          {bookingStep === 1 && availability && (
            <Box>
              <Typography variant="subtitle1" fontWeight={900} gutterBottom sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                Booking Summary
              </Typography>

              <Paper sx={{ p: 1.5, bgcolor: "rgba(13,71,161,0.04)", borderRadius: 1 }}>
                <Grid container spacing={1}>
                  <Grid item xs={6}><Typography variant="caption">Room Type:</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2" fontWeight={900}>{selectedRoom?.roomType}</Typography></Grid>

                  <Grid item xs={6}><Typography variant="caption">Check-in:</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2">{bookingData.checkInDate?.toLocaleDateString()}</Typography></Grid>

                  <Grid item xs={6}><Typography variant="caption">Check-out:</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2">{bookingData.checkOutDate?.toLocaleDateString()}</Typography></Grid>

                  <Grid item xs={6}><Typography variant="caption">Nights:</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2" fontWeight={900}>{availability.totalNights}</Typography></Grid>

                  <Grid item xs={6}><Typography variant="caption">Subtotal:</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2">Rs. {availability.subtotal?.toLocaleString()}</Typography></Grid>

                  <Grid item xs={6}><Typography variant="caption">Tax (10%):</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2">Rs. {availability.taxAmount?.toLocaleString()}</Typography></Grid>

                  <Grid item xs={12}><Divider /></Grid>

                  <Grid item xs={6}><Typography variant="subtitle2" fontWeight={900}>Total:</Typography></Grid>
                  <Grid item xs={6}><Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark, fontSize: "1rem" }}>Rs. {availability.total?.toLocaleString()}</Typography></Grid>
                </Grid>
              </Paper>

              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Special Requests"
                value={bookingData.specialRequests}
                onChange={(e) => setBookingData({ ...bookingData, specialRequests: e.target.value })}
                sx={{ mt: 1.5 }}
              />
            </Box>
          )}

          {bookingStep === 2 && (
            <Box sx={{ textAlign: "center", py: 3 }}>
              <CheckCircleIcon sx={{ fontSize: 60, color: "#16a34b", mb: 1 }} />
              <Typography variant="h6" sx={{ color: "#16a34b", fontWeight: 900 }} gutterBottom>
                Booking Successful! 🎉
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                Redirecting to your bookings...
              </Typography>
              <CircularProgress size={24} sx={{ mt: 1, color: COLORS.dark }} />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 1.5, bgcolor: COLORS.light }}>
          <Button onClick={() => setBookingDialog(false)} size="small" sx={{ fontWeight: 900, fontSize: "0.7rem" }}>
            Cancel
          </Button>

          {bookingStep === 0 && (
            <Button
              variant="contained"
              onClick={checkAvailability}
              disabled={!bookingData.checkInDate || !bookingData.checkOutDate || !bookingData.phone}
              size="small"
              sx={{ fontWeight: 900, fontSize: "0.7rem", borderRadius: 1, bgcolor: COLORS.dark }}
            >
              Check Availability
            </Button>
          )}

          {bookingStep === 1 && (
            <Button
              variant="contained"
              onClick={createBooking}
              size="small"
              sx={{ fontWeight: 900, fontSize: "0.7rem", borderRadius: 1, bgcolor: COLORS.dark }}
            >
              Confirm Booking
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ borderRadius: 1 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  );
}