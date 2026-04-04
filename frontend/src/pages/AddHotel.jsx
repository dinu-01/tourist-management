import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardMedia,
  IconButton,
  Divider,
  Chip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api, setAuthToken } from "../services/api";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";

const steps = ["Basic Information", "Location Details", "Contact & Images"];

export default function AddHotel() {
  const nav = useNavigate();

  // ✅ COMPACT DARK BLUE + WHITE THEME - NO BORDER RADIUS
  const COLORS = useMemo(
    () => ({
      dark: "#0D47A1",
      darkHover: "#08306b",
      bg: "#E3F2FD",
      border: "rgba(13,71,161,0.15)",
      soft: "rgba(13,71,161,0.06)",
      shadow: "0 2px 8px rgba(13,71,161,0.08)",
      white: "#FFFFFF",
    }),
    []
  );

  const [activeStep, setActiveStep] = useState(0);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    hotelName: "",
    shortDescription: "",
    hotelType: "",
    starRating: "",
    contactNumber: "",
    emailAddress: "",
    country: "Sri Lanka",
    city: "",
    fullAddress: "",
    nearbyPlaces: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);

    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const validateStep0 = () => {
    if (!form.hotelName.trim()) return "Please enter hotel name";
    if (!form.hotelType) return "Please select hotel type";
    if (!form.starRating) return "Please enter star rating";
    if (!form.shortDescription.trim()) return "Please enter description";

    const star = Number(form.starRating);
    if (!Number.isFinite(star) || star < 1 || star > 5) return "Star rating must be between 1 and 5";
    return "";
  };

  const validateStep1 = () => {
    if (!form.city.trim()) return "Please enter city";
    if (!form.fullAddress.trim()) return "Please enter full address";
    return "";
  };

  const validateStep2 = () => {
    if (!form.contactNumber.trim()) return "Please enter contact number";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.emailAddress.trim())) return "Please enter a valid email address";

    return "";
  };

  const handleNext = () => {
    let msg = "";
    if (activeStep === 0) msg = validateStep0();
    if (activeStep === 1) msg = validateStep1();

    if (msg) {
      setError(msg);
      return;
    }

    setError("");
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const msg = validateStep2();
    if (msg) {
      setError(msg);
      return;
    }

    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);

    try {
      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (key === "nearbyPlaces") {
          const arr = form.nearbyPlaces
            ? form.nearbyPlaces.split(",").map((p) => p.trim()).filter(Boolean)
            : [];
          formData.append("nearbyPlaces", JSON.stringify(arr));
        } else {
          formData.append(key, String(form[key] ?? ""));
        }
      });

      if (file) formData.append("profilePic", file);

      await api.post("/hotels", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Hotel Created Successfully! 🎉");
      setTimeout(() => nav("/hotel-dashboard"), 1400);
    } catch (err) {
      setError(err?.response?.data?.message || "Error creating hotel");
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <TextField
                label="Hotel Name"
                fullWidth
                size="small"
                name="hotelName"
                value={form.hotelName}
                onChange={handleChange}
                required
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                label="Hotel Type"
                fullWidth
                size="small"
                name="hotelType"
                value={form.hotelType}
                onChange={handleChange}
                required
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              >
                <MenuItem value="Budget">Budget Hotel</MenuItem>
                <MenuItem value="Villa">Villa</MenuItem>
                <MenuItem value="Resort">Resort</MenuItem>
                <MenuItem value="3 Star">3 Star Hotel</MenuItem>
                <MenuItem value="5 Star">5 Star Hotel</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Star Rating (1-5)"
                type="number"
                fullWidth
                size="small"
                name="starRating"
                value={form.starRating}
                onChange={handleChange}
                required
                inputProps={{ min: 1, max: 5 }}
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Short Description"
                fullWidth
                multiline
                rows={3}
                size="small"
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                required
                placeholder="Describe your hotel, amenities, and unique features..."
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Country"
                fullWidth
                size="small"
                name="country"
                value={form.country}
                onChange={handleChange}
                required
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="City"
                fullWidth
                size="small"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Full Address"
                fullWidth
                size="small"
                name="fullAddress"
                value={form.fullAddress}
                onChange={handleChange}
                required
                multiline
                rows={2}
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Nearby Places"
                fullWidth
                size="small"
                name="nearbyPlaces"
                value={form.nearbyPlaces}
                onChange={handleChange}
                placeholder="Temple, Beach, City Center (comma separated)"
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
              {!!form.nearbyPlaces.trim() && (
                <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {form.nearbyPlaces
                    .split(",")
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .slice(0, 6)
                    .map((p) => (
                      <Chip 
                        key={p} 
                        label={p} 
                        size="small" 
                        variant="outlined" 
                        sx={{ height: 22, fontSize: "0.7rem", borderColor: COLORS.border }}
                      />
                    ))}
                </Box>
              )}
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Contact Number"
                fullWidth
                size="small"
                name="contactNumber"
                value={form.contactNumber}
                onChange={handleChange}
                required
                placeholder="+94 XX XXX XXXX"
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Email Address"
                fullWidth
                size="small"
                name="emailAddress"
                value={form.emailAddress}
                onChange={handleChange}
                required
                type="email"
                sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 0.5 }} />
              <Box
                sx={{
                  border: `1px dashed ${COLORS.border}`,
                  p: 2,
                  textAlign: "center",
                  bgcolor: COLORS.white,
                }}
              >
                <input
                  accept="image/*"
                  type="file"
                  id="hotel-image"
                  hidden
                  onChange={handleFileChange}
                />
                <label htmlFor="hotel-image">
                  <Button
                    variant="outlined"
                    component="span"
                    size="small"
                    startIcon={<CloudUploadIcon />}
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      border: `1px solid ${COLORS.border}`,
                      color: COLORS.dark,
                      "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                    }}
                  >
                    Upload Hotel Image
                  </Button>
                </label>

                <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "text.secondary" }}>
                  (Optional) JPG/PNG
                </Typography>

                {preview && (
                  <Box sx={{ mt: 1.5, position: "relative", display: "inline-block" }}>
                    <Card sx={{ width: 280, maxWidth: "90vw", overflow: "hidden" }}>
                      <CardMedia component="img" height="160" image={preview} alt="Preview" />
                    </Card>
                    <IconButton
                      sx={{
                        position: "absolute",
                        top: 5,
                        right: 5,
                        bgcolor: "error.main",
                        color: "white",
                        p: 0.5,
                        "&:hover": { bgcolor: "error.dark" },
                      }}
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        );

      default:
        return "Unknown step";
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.bg }}>
      <Box sx={{ py: 3, px: 2 }}>
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            p: 2.5,
            maxWidth: 900,
            mx: "auto",
            bgcolor: COLORS.white,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
          }}
        >
          {/* Header with Back Button */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, mb: 2 }}>
            <Box>
              <Typography variant="h5" fontWeight={700} sx={{ color: COLORS.dark }}>
                Add Your Own Hotel
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.dark, opacity: 0.7 }}>
                Fill details step-by-step and create your hotel profile
              </Typography>
            </Box>

            <Button
              variant="outlined"
              onClick={() => nav("/hotel-dashboard")}
              startIcon={<ArrowBackIcon />}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                border: `1px solid ${COLORS.border}`,
                color: COLORS.dark,
                "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                whiteSpace: "nowrap",
              }}
            >
              Dashboard
            </Button>
          </Box>

          {/* Stepper - No Border Radius */}
          <Stepper activeStep={activeStep} sx={{ mt: 2, mb: 2 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2, fontSize: "0.8rem" }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2, fontSize: "0.8rem" }} icon={<CheckCircleIcon />}>
              {success}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            {getStepContent(activeStep)}

            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}>
              <Button
                variant="outlined"
                onClick={handleBack}
                disabled={activeStep === 0}
                startIcon={<ArrowBackIcon />}
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: "0.75rem",
                  border: `1px solid ${COLORS.border}`,
                  color: COLORS.dark,
                  "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                }}
              >
                Back
              </Button>

              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  endIcon={<CheckCircleIcon />}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    px: 3,
                    bgcolor: COLORS.dark,
                    "&:hover": { bgcolor: COLORS.darkHover },
                  }}
                >
                  Create Hotel
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  endIcon={<ArrowForwardIcon />}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    bgcolor: COLORS.dark,
                    "&:hover": { bgcolor: COLORS.darkHover },
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}