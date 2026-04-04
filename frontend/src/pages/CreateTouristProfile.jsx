// frontend/src/pages/CreateTouristProfile.jsx
import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  CircularProgress,
  Avatar,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  FormHelperText,
} from "@mui/material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PersonIcon from "@mui/icons-material/Person";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import SettingsIcon from "@mui/icons-material/Settings";

const steps = [
  { label: "Basic Info", icon: <PersonIcon fontSize="small" /> },
  { label: "Contact Details", icon: <ContactPhoneIcon fontSize="small" /> },
  { label: "Preferences & Bio", icon: <SettingsIcon fontSize="small" /> },
];

export default function CreateTouristProfile() {
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiChecked, setApiChecked] = useState(false);
  const [checkingApi, setCheckingApi] = useState(true);

  const [form, setForm] = useState({
    fullName: "",
    displayName: "",
    dateOfBirth: "",
    gender: "",

    phoneNumber: "",
    address: "",
    city: "",
    country: "Sri Lanka",

    preferredLanguage: "English",
    currency: "LKR",
    bio: "",

    facebook: "",
    instagram: "",
    twitter: "",
  });

  const COLORS = {
    dark: "#0D47A1",
    darkHover: "#08306b",
    bg: "#f5f7fb",
    border: "rgba(13,71,161,0.18)",
    soft: "rgba(13,71,161,0.06)",
    shadow: "0 18px 45px rgba(13,71,161,0.14)",
  };

  // ✅ Logged-in check
  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) navigate("/login");
    else setAuthToken(token);
  }, [navigate]);

  // ✅ API Check (safe)
  useEffect(() => {
    const testApi = async () => {
      setCheckingApi(true);
      setError("");
      try {
        // NOTE: if /tourist/test doesn't exist, it will fail.
        // We'll treat that as "backend reachable but test route missing"
        await api.get("/tourist/test");
        setApiChecked(true);
      } catch (err) {
        // If server reachable but route missing (404) still okay
        if (err?.response?.status === 404) {
          setApiChecked(true);
        } else if (err.code === "ERR_NETWORK") {
          setError("Cannot connect to server. Please check if backend is running on port 5000.");
          setApiChecked(false);
        } else {
          // fallback (still allow user to continue)
          setApiChecked(true);
        }
      } finally {
        setCheckingApi(false);
      }
    };

    testApi();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    setError("");
    setProfilePicture(file);

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const validateStep = (step) => {
    const errors = {};
    if (step === 0) {
      if (!form.fullName.trim()) errors.fullName = "Full name is required";
      if (!form.displayName.trim()) errors.displayName = "Display name is required";
      if (!form.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
      if (!form.gender) errors.gender = "Gender is required";
    }
    if (step === 1) {
      if (!form.phoneNumber.trim()) errors.phoneNumber = "Phone number is required";
      if (!form.address.trim()) errors.address = "Address is required";
      if (!form.city.trim()) errors.city = "City is required";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(activeStep)) return;
    setError("");
    setActiveStep((p) => p + 1);
  };

  const handleBack = () => {
    setActiveStep((p) => p - 1);
    setError("");
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(activeStep)) return;

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) return navigate("/login");
      setAuthToken(token);

      const formData = new FormData();

      // ✅ FIX: don't call trim() on non-string values
      Object.keys(form).forEach((key) => {
        const val = form[key];
        if (val === null || val === undefined) return;

        if (typeof val === "string") {
          if (val.trim() !== "") formData.append(key, val.trim());
        } else {
          formData.append(key, String(val));
        }
      });

      if (profilePicture) formData.append("profilePicture", profilePicture);

      const response = await api.post("/tourist/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Profile created:", response.data);
      setSuccess("Profile created successfully! 🎉");

      // ✅ update user locally (both storages)
      const storage =
        localStorage.getItem("user") ? localStorage : sessionStorage;
      const userStr = storage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        user.profileCompleted = true;
        storage.setItem("user", JSON.stringify(user));
      }

      setTimeout(() => navigate("/tourist-dashboard"), 1500);
    } catch (err) {
      console.error("Profile creation error:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
        setTimeout(() => navigate("/login"), 1200);
      } else if (err.response?.status === 400) {
        setError(err.response?.data?.message || "Profile already exists or invalid data");
      } else if (err.response?.status === 404) {
        setError("API endpoint not found. Check backend routes: /api/tourist/profile");
      } else if (err.code === "ERR_NETWORK") {
        setError("Cannot connect to server. Please check if backend is running on port 5000.");
      } else {
        setError(err?.response?.data?.message || "Failed to create profile. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const StepIcon = ({ index }) => (
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        bgcolor: activeStep >= index ? COLORS.dark : "rgba(0,0,0,0.10)",
        color: activeStep >= index ? "white" : "rgba(0,0,0,0.50)",
        boxShadow: activeStep >= index ? "0 8px 18px rgba(13,71,161,0.25)" : "none",
      }}
    >
      {steps[index].icon}
    </Box>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
                <Box sx={{ position: "relative" }}>
                  <Avatar
                    src={preview}
                    sx={{
                      width: 120,
                      height: 120,
                      border: `4px solid ${COLORS.dark}`,
                      bgcolor: "rgba(13,71,161,0.10)",
                    }}
                  >
                    {!preview && (form.displayName?.charAt(0).toUpperCase() || <PersonIcon />)}
                  </Avatar>

                  <IconButton
                    component="label"
                    sx={{
                      position: "absolute",
                      bottom: 2,
                      right: 2,
                      bgcolor: COLORS.dark,
                      color: "white",
                      "&:hover": { bgcolor: COLORS.darkHover },
                    }}
                    disabled={loading}
                  >
                    <input hidden type="file" accept="image/*" onChange={handleImageChange} />
                    <PhotoCameraIcon />
                  </IconButton>
                </Box>
              </Box>
              <FormHelperText sx={{ textAlign: "center" }}>
                Upload profile picture (optional, max 5MB)
              </FormHelperText>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Full Name"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                error={!!fieldErrors.fullName}
                helperText={fieldErrors.fullName}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Display Name"
                name="displayName"
                value={form.displayName}
                onChange={handleChange}
                required
                error={!!fieldErrors.displayName}
                helperText={fieldErrors.displayName || "How you want to be seen"}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Date of Birth"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
                error={!!fieldErrors.dateOfBirth}
                helperText={fieldErrors.dateOfBirth}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
                error={!!fieldErrors.gender}
                helperText={fieldErrors.gender}
                disabled={loading}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Phone Number"
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleChange}
                required
                error={!!fieldErrors.phoneNumber}
                helperText={fieldErrors.phoneNumber || "+94 XX XXX XXXX"}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Country"
                name="country"
                value={form.country}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="City"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                error={!!fieldErrors.city}
                helperText={fieldErrors.city}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                error={!!fieldErrors.address}
                helperText={fieldErrors.address}
                multiline
                rows={2}
                disabled={loading}
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Preferred Language"
                name="preferredLanguage"
                value={form.preferredLanguage}
                onChange={handleChange}
                disabled={loading}
              >
                <MenuItem value="English">English</MenuItem>
                <MenuItem value="Sinhala">Sinhala</MenuItem>
                <MenuItem value="Tamil">Tamil</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Currency"
                name="currency"
                value={form.currency}
                onChange={handleChange}
                disabled={loading}
              >
                <MenuItem value="LKR">LKR - Sri Lankan Rupee</MenuItem>
                <MenuItem value="USD">USD - US Dollar</MenuItem>
                <MenuItem value="EUR">EUR - Euro</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="Tell us a little about yourself..."
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark }}>
                Social Links (Optional)
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Facebook"
                name="facebook"
                value={form.facebook}
                onChange={handleChange}
                placeholder="https://facebook.com/username"
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Instagram"
                name="instagram"
                value={form.instagram}
                onChange={handleChange}
                placeholder="https://instagram.com/username"
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Twitter"
                name="twitter"
                value={form.twitter}
                onChange={handleChange}
                placeholder="https://twitter.com/username"
                disabled={loading}
              />
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: COLORS.bg,
        py: 5,
        px: 2,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <Paper
        component={motion.div}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{
          width: "100%",
          maxWidth: 980,
          p: { xs: 2.5, md: 4 },
          borderRadius: 4,
          border: `1px solid ${COLORS.border}`,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(10px)",
          boxShadow: COLORS.shadow,
        }}
      >
        <Typography variant="h4" fontWeight={900} sx={{ color: COLORS.dark, mb: 0.5 }}>
          Create Your Tourist Profile
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Complete your profile to book hotels, vehicles and guides.
        </Typography>

        {/* ✅ Test backend button (proper place) */}
        <Button
          variant="outlined"
          onClick={async () => {
            try {
              const res = await fetch("http://localhost:5000/");
              const text = await res.text();
              alert(`Backend response: ${text}`);
            } catch (err) {
              alert(`Cannot connect to backend: ${err.message}`);
            }
          }}
          sx={{
            mb: 2,
            borderRadius: 3,
            fontWeight: 900,
            borderColor: COLORS.border,
            color: COLORS.dark,
            "&:hover": { bgcolor: COLORS.soft, borderColor: COLORS.dark },
          }}
          disabled={loading}
        >
          Test Backend Connection
        </Button>

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((s, index) => (
            <Step key={s.label}>
              <StepLabel StepIconComponent={() => <StepIcon index={index} />}>
                <Typography sx={{ fontWeight: 800 }}>{s.label}</Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* API status */}
        {checkingApi && !error && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Checking connection to server...
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} icon={<CheckCircleIcon />}>
            {success}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {getStepContent(activeStep)}

          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 4, gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={activeStep === 0 || loading}
              startIcon={<ArrowBackIcon />}
              sx={{
                borderRadius: 3,
                fontWeight: 900,
                borderColor: COLORS.border,
                color: COLORS.dark,
                "&:hover": { bgcolor: COLORS.soft, borderColor: COLORS.dark },
              }}
            >
              Back
            </Button>

            {activeStep === steps.length - 1 ? (
              <Button
                type="submit"
                variant="contained"
                disabled={loading || (!apiChecked && !error)}
                endIcon={loading ? <CircularProgress size={20} sx={{ color: "white" }} /> : <CheckCircleIcon />}
                sx={{
                  borderRadius: 3,
                  fontWeight: 900,
                  px: 4,
                  bgcolor: COLORS.dark,
                  "&:hover": { bgcolor: COLORS.darkHover },
                }}
              >
                {loading ? "Creating..." : "Create Profile"}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={loading}
                endIcon={<ArrowForwardIcon />}
                sx={{
                  borderRadius: 3,
                  fontWeight: 900,
                  px: 4,
                  bgcolor: COLORS.dark,
                  "&:hover": { bgcolor: COLORS.darkHover },
                }}
              >
                Next
              </Button>
            )}
          </Box>

          <Button
            fullWidth
            variant="text"
            onClick={() => navigate("/")}
            sx={{ mt: 2, color: COLORS.dark, fontWeight: 900 }}
            disabled={loading}
          >
            Cancel and Go to Home
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}