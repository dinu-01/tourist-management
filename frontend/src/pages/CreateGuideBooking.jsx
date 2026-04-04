// frontend/src/pages/CreateGuideBooking.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  TextField,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Snackbar,
  Card,
  CardContent,
  Divider,
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  Avatar,
  Rating,
  Stack,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useNavigate, useParams } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import { motion } from "framer-motion";
import PublicNavbar from "../components/PublicNavbar";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LanguageIcon from "@mui/icons-material/Language";
import WorkIcon from "@mui/icons-material/Work";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import EventIcon from "@mui/icons-material/Event";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

export default function CreateGuideBooking() {
  const COLORS = {
    dark: "#0D47A1",
    darkHover: "#08306b",
    primary: "#1565C0",
    lightBg: "#E3F2FD",
    white: "#FFFFFF",
    border: "rgba(13,71,161,0.18)",
    textMuted: "rgba(13,71,161,0.75)",
    shadow: "0 10px 30px rgba(13,71,161,0.12)",
  };

  const { guideId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [guide, setGuide] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [totalDays, setTotalDays] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  const [formData, setFormData] = useState({
    numberOfPeople: 1,
    meetingPoint: "",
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

  const steps = ["Select Dates", "Fill Details", "Confirm Booking"];

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setAuthToken(token);
    loadGuideDetails();
  }, [guideId, navigate]);

  const loadGuideDetails = async () => {
    try {
      const res = await api.get(`/guides/public/${guideId}`);
      setGuide(res.data);

      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setFormData((prev) => ({
        ...prev,
        touristName: user.name || "",
        touristEmail: user.email || "",
        touristPhone: user.phoneNumber || user.phone || "",
      }));
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to load guide details",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalDays = (start, end) => {
    if (!start || !end) return 0;
    const startDateObj = new Date(start);
    const endDateObj = new Date(end);
    const diffTime = Math.abs(endDateObj - startDateObj);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  };

  const calculateTotalAmount = (days, people, pricePerDay) => {
    return days * people * pricePerDay;
  };

  const handleStartDateChange = (newDate) => {
    setStartDate(newDate);
    setEndDate(null);
    setAvailability(null);
    setTotalDays(0);
    setTotalAmount(0);
    setActiveStep(0);
  };

  const handleEndDateChange = (newDate) => {
    setEndDate(newDate);
    if (startDate && newDate) {
      const days = calculateTotalDays(startDate, newDate);
      setTotalDays(days);
      if (guide?.pricePerDay) {
        const amount = calculateTotalAmount(days, formData.numberOfPeople, guide.pricePerDay);
        setTotalAmount(amount);
      }
    }
    setAvailability(null);
    setActiveStep(0);
  };

  const checkAvailability = async () => {
    if (!startDate || !endDate) {
      setSnackbar({ open: true, message: "Please select both start and end dates", severity: "warning" });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start >= end) {
      setSnackbar({ open: true, message: "End date must be after start date", severity: "warning" });
      return;
    }

    if (start < new Date()) {
      setSnackbar({ open: true, message: "Start date cannot be in the past", severity: "warning" });
      return;
    }

    setCheckingAvailability(true);
    setAvailability(null);

    try {
      const formattedStartDate = startDate.toISOString().split("T")[0];
      const formattedEndDate = endDate.toISOString().split("T")[0];

      console.log("Checking availability:", { guideProfileId: guideId, startDate: formattedStartDate, endDate: formattedEndDate });

      const res = await api.get("/guide-bookings/availability", {
        params: {
          guideProfileId: guideId,
          startDate: formattedStartDate,
          endDate: formattedEndDate,
        },
      });

      console.log("Availability response:", res.data);
      setAvailability(res.data);

      if (res.data.available) {
        setActiveStep(1);
        setSnackbar({
          open: true,
          message: `✓ Guide is available for ${totalDays} day(s)! Total: Rs. ${totalAmount.toLocaleString()}`,
          severity: "success",
        });
      } else {
        setSnackbar({
          open: true,
          message: res.data.message || "Guide is not available for selected dates. Please choose different dates.",
          severity: "warning",
        });
      }
    } catch (err) {
      console.error("Availability check error:", err);
      setAvailability({ 
        available: false, 
        message: err?.response?.data?.message || "Failed to check availability" 
      });
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to check availability",
        severity: "error",
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const validateForm = () => {
    const { meetingPoint, destination, touristName, touristEmail, touristPhone, numberOfPeople } = formData;

    if (!numberOfPeople || parseInt(numberOfPeople, 10) < 1) {
      toastErr("Number of people must be at least 1");
      return false;
    }

    if (!meetingPoint.trim()) {
      toastErr("Please enter meeting point");
      return false;
    }
    if (!destination.trim()) {
      toastErr("Please enter destination");
      return false;
    }
    if (!touristName.trim()) {
      toastErr("Please enter your name");
      return false;
    }
    if (!touristEmail.trim()) {
      toastErr("Please enter your email");
      return false;
    }
    if (!touristPhone.trim()) {
      toastErr("Please enter your phone number");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(touristEmail)) {
      toastErr("Please enter a valid email");
      return false;
    }

    return true;
  };

  const toastErr = (msg) => {
    setSnackbar({ open: true, message: msg, severity: "error" });
  };

  const handleNext = () => {
    if (activeStep === 0 && (!startDate || !endDate)) {
      setSnackbar({ open: true, message: "Please select both start and end dates", severity: "warning" });
      return;
    }

    if (activeStep === 0 && startDate && endDate && !availability) {
      checkAvailability();
      return;
    }

    if (activeStep === 0 && availability && !availability.available) {
      setSnackbar({ open: true, message: "Guide is not available for selected dates. Please choose different dates.", severity: "warning" });
      return;
    }

    if (activeStep === 1 && !validateForm()) {
      return;
    }

    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const bookingData = {
        guideProfileId: guide?._id || guideId,
        guideId: guide?.guideId || guide?.userId || "",
        guideName: guide?.displayName || guide?.name || "",
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        numberOfPeople: parseInt(formData.numberOfPeople, 10),
        meetingPoint: formData.meetingPoint.trim(),
        destination: formData.destination.trim(),
        specialRequests: formData.specialRequests?.trim() || "",
        languages: guide?.languages || [],
        touristName: formData.touristName.trim(),
        touristEmail: formData.touristEmail.trim(),
        touristPhone: formData.touristPhone.trim(),
      };

      console.log("Submitting booking:", bookingData);

      await api.post("/guide-bookings", bookingData);

      setSnackbar({
        open: true,
        message: "Booking created successfully!",
        severity: "success",
      });

      setTimeout(() => {
        navigate("/my-guide-bookings");
      }, 1200);
    } catch (err) {
      let errorMessage = err?.response?.data?.message || "Failed to create booking";

      if (err?.response?.status === 401) {
        errorMessage = "Session expired. Please login again.";
        setTimeout(() => navigate("/login"), 1200);
      }

      console.error("Booking error:", err);
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updateTotalAmount = (people) => {
    if (totalDays > 0 && guide?.pricePerDay) {
      const amount = calculateTotalAmount(totalDays, people, guide.pricePerDay);
      setTotalAmount(amount);
    }
  };

  const handlePeopleChange = (e) => {
    const people = parseInt(e.target.value, 10) || 1;
    setFormData({ ...formData, numberOfPeople: people });
    updateTotalAmount(people);
  };

  const inputSx = {
    "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark },
    "& .MuiInputLabel-root.Mui-focused": { color: COLORS.dark },
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!guide) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Paper sx={{ p: 4, textAlign: "center", borderRadius: 4 }}>
          <Typography variant="h5" gutterBottom>Guide not found</Typography>
          <Button variant="contained" onClick={() => navigate("/guides")} sx={{ bgcolor: COLORS.dark, fontWeight: 900 }}>
            Browse Guides
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", background: `linear-gradient(120deg, ${COLORS.lightBg}, ${COLORS.white})` }}>
        <PublicNavbar />

        <Container maxWidth="lg" sx={{ py: 4, minHeight: "calc(100vh - 64px)" }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/tourist-dashboard")}
            sx={{ mb: 2, color: COLORS.dark, fontWeight: 900, "&:hover": { bgcolor: "rgba(13,71,161,0.08)" } }}
          >
            Back to Dashboard
          </Button>

          <Grid container spacing={3}>
            {/* Left Column - Guide Info */}
            <Grid item xs={12} md={4}>
              <Paper component={motion.div} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} sx={{
                p: 2.5, borderRadius: 4, bgcolor: COLORS.white, border: `1px solid ${COLORS.border}`,
                boxShadow: COLORS.shadow, position: "sticky", top: 80,
              }}>
                <Box sx={{ textAlign: "center", mb: 2 }}>
                  <Avatar src={guide.profilePicUrl ? `http://localhost:5000${guide.profilePicUrl}` : ""} sx={{ width: 120, height: 120, mx: "auto", mb: 1.5, border: `3px solid ${COLORS.dark}` }}>
                    {guide.displayName?.charAt(0)}
                  </Avatar>
                  <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>{guide.displayName}</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mt: 0.5 }}>
                    <Rating value={guide.averageRating || 0} readOnly size="small" />
                    <Typography variant="caption">({guide.totalReviews || 0})</Typography>
                  </Box>
                  <Chip icon={<LocationOnIcon />} label={guide.city} size="small" sx={{ mt: 1, bgcolor: COLORS.lightBg, color: COLORS.dark }} />
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <WorkIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    <Typography variant="body2"><strong>{guide.experienceYears}</strong> years experience</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <LanguageIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    <Typography variant="body2">Languages: {guide.languages?.join(", ") || "Not specified"}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <AttachMoneyIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    <Typography variant="body2"><strong>Rs. {guide.pricePerDay?.toLocaleString() || 5000}</strong> / day</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <PhoneIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    <Typography variant="body2">{guide.contactNumber}</Typography>
                  </Box>
                </Stack>

                <Divider sx={{ my: 1.5 }} />
                <Typography variant="body2" sx={{ color: COLORS.textMuted }}>{guide.shortDescription}</Typography>
              </Paper>
            </Grid>

            {/* Right Column - Booking Form */}
            <Grid item xs={12} md={8}>
              <Paper component={motion.div} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} sx={{
                p: { xs: 2, sm: 3 }, borderRadius: 4, bgcolor: COLORS.white, border: `1px solid ${COLORS.border}`, boxShadow: COLORS.shadow,
              }}>
                <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>Book Your Guide</Typography>

                <Stepper activeStep={activeStep} sx={{ my: 3 }}>
                  {steps.map((label) => (<Step key={label}><StepLabel>{label}</StepLabel></Step>))}
                </Stepper>

                <Box component="form" onSubmit={handleSubmit}>
                  {/* Step 0 - Select Dates */}
                  {activeStep === 0 && (
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <DatePicker label="Start Date" value={startDate} onChange={handleStartDateChange}
                          slotProps={{ textField: { fullWidth: true, required: true, size: "small", sx: inputSx } }}
                          minDate={new Date()} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <DatePicker label="End Date" value={endDate} onChange={handleEndDateChange}
                          slotProps={{ textField: { fullWidth: true, required: true, size: "small", sx: inputSx, disabled: !startDate } }}
                          minDate={startDate || new Date()} />
                      </Grid>

                      {startDate && endDate && totalDays > 0 && (
                        <Grid item xs={12}>
                          <Alert severity="info" sx={{ borderRadius: 2 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <EventIcon /><Typography variant="body2"><strong>{totalDays} day(s)</strong> from {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <AttachMoneyIcon /><Typography variant="body2"><strong>Rs. {totalAmount.toLocaleString()}</strong> (Rs. {guide.pricePerDay?.toLocaleString()} × {totalDays} days × {formData.numberOfPeople} people)</Typography>
                              </Box>
                            </Box>
                          </Alert>
                        </Grid>
                      )}

                      {checkingAvailability && (
                        <Grid item xs={12}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 2, justifyContent: "center", py: 2 }}>
                            <CircularProgress size={20} /><Typography sx={{ color: COLORS.textMuted }}>Checking availability...</Typography>
                          </Box>
                        </Grid>
                      )}

                      {availability && !availability.available && (
                        <Grid item xs={12}>
                          <Alert severity="error" sx={{ borderRadius: 2 }}>
                            <Typography variant="subtitle2" fontWeight={700}>❌ Guide Not Available</Typography>
                            <Typography variant="body2">{availability.message}</Typography>
                            {availability.overlappingBookings > 0 && (
                              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                This guide has {availability.overlappingBookings} conflicting booking(s) during your selected dates.
                                Please choose different dates.
                              </Typography>
                            )}
                          </Alert>
                        </Grid>
                      )}

                      {availability && availability.available && (
                        <Grid item xs={12}>
                          <Alert severity="success" sx={{ borderRadius: 2 }}>
                            <Typography variant="body2" fontWeight={600}>✓ Guide is available!</Typography>
                            <Typography variant="caption">{availability.guideDetails?.name} is ready to guide you for {totalDays} day(s)</Typography>
                          </Alert>
                        </Grid>
                      )}
                    </Grid>
                  )}

                  {/* Step 1 - Fill Details */}
                  {activeStep === 1 && (
                    <Grid container spacing={2}>
                      <Grid item xs={12}><Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>Tour Details</Typography></Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField fullWidth size="small" label="Number of People" type="number" value={formData.numberOfPeople} onChange={handlePeopleChange} required
                          InputProps={{ inputProps: { min: 1, max: guide.maxPeoplePerBooking || 20 }, startAdornment: (<InputAdornment position="start"><PeopleIcon sx={{ color: COLORS.dark, fontSize: "1.25rem" }} /></InputAdornment>) }}
                          helperText={`Max ${guide.maxPeoplePerBooking || 20} people`} sx={inputSx} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField fullWidth size="small" label="Meeting Point" value={formData.meetingPoint} onChange={(e) => setFormData({ ...formData, meetingPoint: e.target.value })} required
                          placeholder="E.g., Hotel lobby, Airport, etc."
                          InputProps={{ startAdornment: (<InputAdornment position="start"><LocationOnIcon sx={{ color: COLORS.dark, fontSize: "1.25rem" }} /></InputAdornment>) }} sx={inputSx} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField fullWidth size="small" label="Tour Destination / Locations" value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} required
                          placeholder="E.g., Sigiriya Rock Fortress, Kandy Temple, Nuwara Eliya" multiline rows={2} sx={inputSx} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField fullWidth size="small" multiline rows={2} label="Special Requests (Optional)" value={formData.specialRequests}
                          onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })} placeholder="Any special requirements, accessibility needs, etc." sx={inputSx} />
                      </Grid>

                      <Grid item xs={12}><Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark, mt: 1 }} gutterBottom>Your Contact Information</Typography></Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField fullWidth size="small" label="Full Name" value={formData.touristName} onChange={(e) => setFormData({ ...formData, touristName: e.target.value })} required
                          InputProps={{ startAdornment: (<InputAdornment position="start"><PersonIcon sx={{ color: COLORS.dark, fontSize: "1.25rem" }} /></InputAdornment>) }} sx={inputSx} />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField fullWidth size="small" label="Email" type="email" value={formData.touristEmail} onChange={(e) => setFormData({ ...formData, touristEmail: e.target.value })} required
                          placeholder="your@email.com" InputProps={{ startAdornment: (<InputAdornment position="start"><EmailIcon sx={{ color: COLORS.dark, fontSize: "1.25rem" }} /></InputAdornment>) }} sx={inputSx} />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField fullWidth size="small" label="Phone Number" value={formData.touristPhone} onChange={(e) => setFormData({ ...formData, touristPhone: e.target.value })} required
                          placeholder="+94 XX XXX XXXX" InputProps={{ startAdornment: (<InputAdornment position="start"><PhoneIcon sx={{ color: COLORS.dark, fontSize: "1.25rem" }} /></InputAdornment>) }} sx={inputSx} />
                      </Grid>
                    </Grid>
                  )}

                  {/* Step 2 - Confirm Booking */}
                  {activeStep === 2 && (
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Paper sx={{ p: 2.5, bgcolor: COLORS.lightBg, borderRadius: 3 }}>
                          <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark, mb: 2 }}>Booking Summary</Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Guide</Typography><Typography variant="body1" fontWeight={600}>{guide?.displayName}</Typography></Grid>
                            <Grid item xs={12} sm={6}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Contact</Typography><Typography variant="body1" fontWeight={600}>{guide?.contactNumber}</Typography></Grid>
                            <Grid item xs={6}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Start Date</Typography><Typography variant="body1" fontWeight={600}><CalendarTodayIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: "middle" }} />{new Date(startDate).toLocaleDateString()}</Typography></Grid>
                            <Grid item xs={6}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>End Date</Typography><Typography variant="body1" fontWeight={600}><EventIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: "middle" }} />{new Date(endDate).toLocaleDateString()}</Typography></Grid>
                            <Grid item xs={6}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Total Days</Typography><Typography variant="body1" fontWeight={600}>{totalDays} day(s)</Typography></Grid>
                            <Grid item xs={6}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Number of People</Typography><Typography variant="body1" fontWeight={600}>{formData.numberOfPeople}</Typography></Grid>
                            <Grid item xs={12}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Meeting Point</Typography><Typography variant="body1" fontWeight={600}>{formData.meetingPoint}</Typography></Grid>
                            <Grid item xs={12}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Destination</Typography><Typography variant="body1" fontWeight={600}>{formData.destination}</Typography></Grid>
                            {formData.specialRequests && (<Grid item xs={12}><Typography variant="caption" sx={{ color: COLORS.textMuted }}>Special Requests</Typography><Typography variant="body2">{formData.specialRequests}</Typography></Grid>)}
                            <Grid item xs={12}>
                              <Divider sx={{ my: 1 }} />
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                                <Typography variant="body2" sx={{ color: COLORS.textMuted }}>Price Calculation</Typography>
                                <Typography variant="body2">Rs. {guide.pricePerDay?.toLocaleString()} × {totalDays} days × {formData.numberOfPeople} people</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1 }}>
                                <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>Total Amount</Typography>
                                <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>Rs. {totalAmount.toLocaleString()}</Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={12}>
                              <Alert severity="info" sx={{ borderRadius: 2, mt: 1 }}>
                                <Typography variant="caption">Payment will be made directly to the guide upon arrival.</Typography>
                              </Alert>
                            </Grid>
                          </Grid>
                        </Paper>
                      </Grid>
                    </Grid>
                  )}

                  <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}>
                    <Button onClick={handleBack} disabled={activeStep === 0} sx={{ color: COLORS.dark, fontWeight: 900 }}>Back</Button>

                    {activeStep === steps.length - 1 ? (
                      <Button type="submit" variant="contained" disabled={submitting || (availability && !availability.available)} sx={{ bgcolor: COLORS.dark, fontWeight: 900, "&:hover": { bgcolor: COLORS.darkHover } }}>
                        {submitting ? <CircularProgress size={24} sx={{ color: "#fff" }} /> : "Confirm Booking"}
                      </Button>
                    ) : (
                      <Button variant="contained" onClick={handleNext} disabled={activeStep === 0 && (!startDate || !endDate)} sx={{ bgcolor: COLORS.dark, fontWeight: 900, "&:hover": { bgcolor: COLORS.darkHover } }}>
                        {activeStep === 0 && startDate && endDate && !availability ? "Check Availability" : "Next"}
                      </Button>
                    )}
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: "100%", borderRadius: 2, fontWeight: 700 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  );
}