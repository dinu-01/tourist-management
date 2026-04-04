// frontend/src/pages/CreateVehicleBooking.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Snackbar,
  Divider,
  Chip,
  Avatar,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useNavigate, useParams } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import { motion } from "framer-motion";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import PersonIcon from "@mui/icons-material/Person";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import SpeedIcon from "@mui/icons-material/Speed";
import EventSeatIcon from "@mui/icons-material/EventSeat";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

const API_BASE = "http://localhost:5000";

export default function CreateVehicleBooking() {
  const { centerId, vehicleId } = useParams();
  const navigate = useNavigate();

  const COLORS = useMemo(
    () => ({
      dark: "#0D47A1",
      darkHover: "#08306b",
      bg: "#f5f7fb",
      border: "rgba(13,71,161,0.12)",
      soft: "rgba(13,71,161,0.04)",
      shadow: "0 4px 12px rgba(13,71,161,0.08)",
    }),
    []
  );

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [center, setCenter] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(null);

  const [pickupDate, setPickupDate] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [availability, setAvailability] = useState(null);

  const [formData, setFormData] = useState({
    pickupLocation: "",
    destination: "",
    specialRequests: "",
    touristName: "",
    touristEmail: "",
    touristPhone: "",
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAuthToken(token);
    loadUserProfile();
    loadVehicleDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centerId, vehicleId]);

  const loadUserProfile = async () => {
    try {
      const response = await api.get("/auth/me");
      const userData = response.data;
      console.log("👤 Loaded user profile:", userData);
      setLoggedInUser(userData);
      
      setFormData((prev) => ({
        ...prev,
        touristName: userData.name || userData.displayName || "",
        touristEmail: userData.email || "",
        touristPhone: userData.phoneNumber || userData.phone || "",
      }));
    } catch (error) {
      console.error("Failed to load user profile:", error);
      const userStr = localStorage.getItem("user") || sessionStorage.getItem("user") || "{}";
      const user = JSON.parse(userStr);
      setLoggedInUser(user);
      setFormData((prev) => ({
        ...prev,
        touristName: user.name || user.displayName || "",
        touristEmail: user.email || "",
        touristPhone: user.phoneNumber || user.phone || "",
      }));
    }
  };

  const loadVehicleDetails = async () => {
    try {
      const res = await api.get(`/vehicle-centers/public/${centerId}`);
      const centerData = res.data;
      const vehicleData = centerData.vehicles?.find((v) => v._id === vehicleId);

      if (!vehicleData) {
        setSnackbar({ open: true, message: "Vehicle not found", severity: "error" });
      } else {
        setCenter(centerData);
        setVehicle(vehicleData);

        setFormData((prev) => ({
          ...prev,
          pickupLocation: centerData.location?.city || centerData.centerName || "",
        }));
      }
    } catch (err) {
      console.error("Load vehicle error:", err);
      setSnackbar({
        open: true,
        message: "Failed to load vehicle details",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!pickupDate || !returnDate) {
      setSnackbar({ open: true, message: "Please select dates", severity: "warning" });
      return;
    }
    if (returnDate <= pickupDate) {
      setSnackbar({
        open: true,
        message: "Return date must be after pickup date",
        severity: "warning",
      });
      return;
    }

    setCheckingAvailability(true);
    try {
      const formattedPickup = pickupDate.toISOString().split("T")[0];
      const formattedReturn = returnDate.toISOString().split("T")[0];

      const res = await api.get("/vehicle-bookings/availability", {
        params: {
          centerId,
          vehicleId,
          pickupDate: formattedPickup,
          returnDate: formattedReturn,
          quantity,
        },
      });

      setAvailability(res.data);

      if (res.data.available) {
        setSnackbar({
          open: true,
          message: `✓ Available! ${res.data.remaining} vehicles remaining`,
          severity: "success",
        });
      } else {
        setSnackbar({
          open: true,
          message: `✗ Not enough vehicles. Remaining: ${Math.max(0, res.data.remaining)}`,
          severity: "warning",
        });
      }
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Availability check failed",
        severity: "error",
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const validateForm = () => {
    const { pickupLocation, touristName, touristEmail, touristPhone } = formData;

    if (!pickupLocation.trim()) {
      setSnackbar({ open: true, message: "Enter pickup location", severity: "error" });
      return false;
    }
    if (!touristName.trim()) {
      setSnackbar({ open: true, message: "Enter your name", severity: "error" });
      return false;
    }
    if (!touristEmail.trim()) {
      setSnackbar({ open: true, message: "Enter your email", severity: "error" });
      return false;
    }
    if (!touristPhone.trim()) {
      setSnackbar({ open: true, message: "Enter your phone number", severity: "error" });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(touristEmail)) {
      setSnackbar({ open: true, message: "Invalid email address", severity: "error" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pickupDate || !returnDate) {
      setSnackbar({ open: true, message: "Select pickup & return dates", severity: "error" });
      return;
    }
    if (!availability?.available) {
      setSnackbar({ open: true, message: "Check availability first", severity: "error" });
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const bookingData = {
        centerId,
        vehicleId,
        pickupDate: pickupDate.toISOString(),
        returnDate: returnDate.toISOString(),
        quantity,
        pickupLocation: formData.pickupLocation.trim(),
        destination: formData.destination?.trim() || "",
        specialRequests: formData.specialRequests?.trim() || "",
        touristName: formData.touristName.trim(),
        touristEmail: formData.touristEmail.trim(),
        touristPhone: formData.touristPhone.trim(),
      };

      console.log("📤 Sending vehicle booking:", bookingData);

      await api.post("/vehicle-bookings", bookingData);

      setSnackbar({ open: true, message: "Vehicle booked successfully! ✅", severity: "success" });
      setTimeout(() => navigate("/my-vehicle-bookings"), 1500);
    } catch (err) {
      console.error("Booking error:", err);
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Booking failed",
        severity: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalDays =
    pickupDate && returnDate
      ? Math.max(1, Math.ceil((returnDate - pickupDate) / (1000 * 60 * 60 * 24)))
      : 0;

  const totalPrice = totalDays * (vehicle?.pricePerDay || 0) * quantity;

  const getVehicleTypeIcon = (type) => {
    switch(type?.toLowerCase()) {
      case "car": return "🚗";
      case "suv": return "🚙";
      case "van": return "🚐";
      case "bus": return "🚌";
      case "bike": return "🏍️";
      case "auto": return "🛺";
      default: return "🚗";
    }
  };

  const getVehicleTypeColor = (type) => {
    switch(type?.toLowerCase()) {
      case "car": return "#4caf50";
      case "suv": return "#2196f3";
      case "van": return "#ff9800";
      case "bus": return "#9c27b0";
      case "bike": return "#f44336";
      default: return COLORS.dark;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: "100vh", bgcolor: COLORS.bg }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!vehicle || !center) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: COLORS.bg, p: 2 }}>
        <Paper sx={{ p: 3, textAlign: "center", borderRadius: 2, maxWidth: 400, width: "100%" }}>
          <Typography variant="h6" fontWeight={900} gutterBottom>
            Vehicle not found
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/vehicle-centers")}
            sx={{
              borderRadius: 1.5,
              fontWeight: 900,
              bgcolor: COLORS.dark,
              "&:hover": { bgcolor: COLORS.darkHover },
            }}
          >
            Browse Vehicles
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", bgcolor: COLORS.bg }}>
        <PublicNavbar />
        <Container maxWidth="sm" sx={{ py: 3 }}> {/* ✅ Smaller maxWidth */}
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/vehicle-details/${centerId}/${vehicleId}`)}
            sx={{ mb: 2, fontWeight: 900, color: COLORS.dark, fontSize: "0.85rem" }}
          >
            Back to Vehicle
          </Button>

          <Paper
            component={motion.div}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            sx={{
              p: 2.5, // ✅ Smaller padding
              borderRadius: 2, // ✅ Smaller border radius
              border: `1px solid ${COLORS.border}`,
              background: "rgba(255,255,255,0.96)",
              boxShadow: COLORS.shadow,
            }}
          >
            <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark, fontSize: "1.4rem" }} gutterBottom>
              Book Vehicle
            </Typography>
            
            {/* ✅ Vehicle Info Card with Box Type - Smaller */}
            <Paper
              sx={{
                p: 1.5,
                mb: 2.5,
                borderRadius: 1.5,
                bgcolor: COLORS.soft,
                border: `1px solid ${COLORS.border}`,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Avatar sx={{ bgcolor: getVehicleTypeColor(vehicle.vehicleType), width: 48, height: 48 }}>
                <Typography fontSize={28}>{getVehicleTypeIcon(vehicle.vehicleType)}</Typography>
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" fontWeight={900} sx={{ fontSize: "0.95rem" }}>
                  {vehicle.vehicleName}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", mt: 0.5 }}>
                  <Chip
                    icon={<DirectionsCarIcon sx={{ fontSize: 14 }} />}
                    label={vehicle.vehicleType?.toUpperCase() || "CAR"}
                    size="small"
                    sx={{ 
                      bgcolor: COLORS.dark, 
                      color: "white", 
                      fontWeight: 700,
                      height: 24,
                      fontSize: "0.7rem",
                      "& .MuiChip-label": { px: 1 }
                    }}
                  />
                  <Chip
                    icon={<LocalGasStationIcon sx={{ fontSize: 14 }} />}
                    label={vehicle.fuelType || "Petrol"}
                    size="small"
                    variant="outlined"
                    sx={{ height: 24, fontSize: "0.7rem" }}
                  />
                  <Chip
                    icon={<EventSeatIcon sx={{ fontSize: 14 }} />}
                    label={`${vehicle.seatCapacity || 4} Seats`}
                    size="small"
                    variant="outlined"
                    sx={{ height: 24, fontSize: "0.7rem" }}
                  />
                </Box>
              </Box>
              <Typography variant="caption" color="text.secondary">
                {center.centerName}
              </Typography>
            </Paper>

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}> {/* ✅ Smaller spacing */}
                {/* Step 1 */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={900} sx={{ color: COLORS.dark, fontSize: "0.85rem" }}>
                    Step 1: Select Rental Period
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <DatePicker
                    label="Pickup Date"
                    value={pickupDate}
                    onChange={(d) => {
                      setPickupDate(d);
                      setAvailability(null);
                    }}
                    slotProps={{ 
                      textField: { 
                        fullWidth: true, 
                        required: true,
                        size: "small",
                        sx: { "& .MuiInputBase-root": { borderRadius: 1.5 } }
                      } 
                    }}
                    minDate={new Date()}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <DatePicker
                    label="Return Date"
                    value={returnDate}
                    onChange={(d) => {
                      setReturnDate(d);
                      setAvailability(null);
                    }}
                    slotProps={{ 
                      textField: { 
                        fullWidth: true, 
                        required: true,
                        size: "small",
                        sx: { "& .MuiInputBase-root": { borderRadius: 1.5 } }
                      } 
                    }}
                    minDate={pickupDate || new Date()}
                  />
                </Grid>

                {/* Step 2 */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={900} sx={{ color: COLORS.dark, fontSize: "0.85rem" }}>
                    Step 2: Select Quantity
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Number of Vehicles"
                    type="number"
                    size="small"
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1));
                      setAvailability(null);
                    }}
                    InputProps={{
                      inputProps: { min: 1, max: vehicle?.availableCount || 10 },
                      startAdornment: <DirectionsCarIcon sx={{ mr: 0.5, fontSize: 18, color: "action.active" }} />,
                    }}
                    required
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                  />
                </Grid>

                {pickupDate && returnDate && !availability && !checkingAvailability && (
                  <Grid item xs={12} md={6}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={checkAvailability}
                      startIcon={<CalendarTodayIcon sx={{ fontSize: 16 }} />}
                      sx={{
                        height: 40,
                        borderRadius: 1.5,
                        fontWeight: 900,
                        fontSize: "0.8rem",
                        bgcolor: COLORS.dark,
                        "&:hover": { bgcolor: COLORS.darkHover },
                      }}
                    >
                      Check Availability
                    </Button>
                  </Grid>
                )}

                {checkingAvailability && (
                  <Grid item xs={12}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "center" }}>
                      <CircularProgress size={20} />
                      <Typography variant="body2">Checking availability...</Typography>
                    </Box>
                  </Grid>
                )}

                {availability && (
                  <Grid item xs={12}>
                    <Paper
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        bgcolor: availability.available ? "rgba(46,125,50,0.08)" : "rgba(211,47,47,0.08)",
                      }}
                    >
                      <Typography
                        variant="body2"
                        fontWeight={900}
                        color={availability.available ? "success.main" : "error.main"}
                      >
                        {availability.available ? "✓ Available" : "✗ Not Available"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {availability.available
                          ? `${availability.remaining} vehicles available`
                          : `Only ${Math.max(0, availability.remaining)} vehicles available`}
                      </Typography>
                    </Paper>
                  </Grid>
                )}

                {/* Price */}
                {pickupDate && returnDate && (
                  <Grid item xs={12}>
                    <Paper
                      sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: COLORS.soft,
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>
                        Price Breakdown
                      </Typography>

                      <Grid container spacing={0.5}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Price per day:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" align="right" display="block">
                            Rs. {vehicle.pricePerDay?.toLocaleString()}
                          </Typography>
                        </Grid>

                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Days:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" align="right" display="block">{totalDays}</Typography>
                        </Grid>

                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Vehicles:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" align="right" display="block">{quantity}</Typography>
                        </Grid>

                        <Grid item xs={12}>
                          <Divider sx={{ my: 0.5 }} />
                        </Grid>

                        <Grid item xs={6}>
                          <Typography variant="body2" fontWeight={900}>Total:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark }} align="right">
                            Rs. {totalPrice.toLocaleString()}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Grid>
                )}

                {/* Step 3 */}
                {availability?.available && (
                  <>
                    <Grid item xs={12}>
                      <Divider sx={{ mt: 1 }} />
                      <Typography variant="subtitle2" fontWeight={900} sx={{ color: COLORS.dark, mt: 1, fontSize: "0.85rem" }}>
                        Step 3: Booking Details
                      </Typography>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Pickup Location"
                        size="small"
                        value={formData.pickupLocation}
                        onChange={(e) => setFormData((p) => ({ ...p, pickupLocation: e.target.value }))}
                        required
                        InputProps={{
                          startAdornment: <LocationOnIcon sx={{ mr: 0.5, fontSize: 18, color: "action.active" }} />,
                        }}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Destination (Optional)"
                        size="small"
                        value={formData.destination}
                        onChange={(e) => setFormData((p) => ({ ...p, destination: e.target.value }))}
                        multiline
                        rows={2}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Special Requests (Optional)"
                        size="small"
                        value={formData.specialRequests}
                        onChange={(e) => setFormData((p) => ({ ...p, specialRequests: e.target.value }))}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                    </Grid>

                    {/* Step 4 - Contact Information */}
                    <Grid item xs={12}>
                      <Divider sx={{ mt: 1 }} />
                      <Typography variant="subtitle2" fontWeight={900} sx={{ color: COLORS.dark, mt: 1, fontSize: "0.85rem" }}>
                        Step 4: Your Contact Information
                      </Typography>
                      {loggedInUser && (
                        <Typography variant="caption" sx={{ color: "success.main", display: "block" }}>
                          ✓ Auto-filled from your profile
                        </Typography>
                      )}
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        size="small"
                        value={formData.touristName}
                        onChange={(e) => setFormData((p) => ({ ...p, touristName: e.target.value }))}
                        required
                        InputProps={{
                          startAdornment: <PersonIcon sx={{ mr: 0.5, fontSize: 18, color: "action.active" }} />,
                          readOnly: !!loggedInUser?.name,
                        }}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        size="small"
                        value={formData.touristEmail}
                        onChange={(e) => setFormData((p) => ({ ...p, touristEmail: e.target.value }))}
                        required
                        InputProps={{
                          startAdornment: <EmailIcon sx={{ mr: 0.5, fontSize: 18, color: "action.active" }} />,
                          readOnly: !!loggedInUser?.email,
                        }}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Phone"
                        size="small"
                        value={formData.touristPhone}
                        onChange={(e) => setFormData((p) => ({ ...p, touristPhone: e.target.value }))}
                        required
                        InputProps={{
                          startAdornment: <PhoneIcon sx={{ mr: 0.5, fontSize: 18, color: "action.active" }} />,
                        }}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={submitting}
                        sx={{
                          py: 1,
                          borderRadius: 1.5,
                          fontWeight: 900,
                          fontSize: "0.85rem",
                          bgcolor: COLORS.dark,
                          "&:hover": { bgcolor: COLORS.darkHover },
                        }}
                      >
                        {submitting ? (
                          <CircularProgress size={20} sx={{ color: "white" }} />
                        ) : (
                          "Confirm Booking"
                        )}
                      </Button>
                    </Grid>
                  </>
                )}
              </Grid>
            </Box>
          </Paper>
        </Container>
        <PublicFooter />
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ fontWeight: 700, borderRadius: 1.5 }}
          onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  );
}