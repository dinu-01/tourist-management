import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  MenuItem,
  Alert,
  CircularProgress,
  Divider,
  IconButton,
  Tooltip,
  Avatar,
  Chip,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

// Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import SaveIcon from "@mui/icons-material/Save";
import HotelIcon from "@mui/icons-material/Hotel";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import StarIcon from "@mui/icons-material/Star";

const API_BASE = "http://localhost:5000";

export default function UpdateHotel() {
  const nav = useNavigate();
  const { id } = useParams();

  // ✅ Box Type Theme (Sharp corners, compact)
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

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
    latitude: "",
    longitude: "",
    nearbyPlaces: "",
    profilePicUrl: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    loadHotel();
    // eslint-disable-next-line
  }, [id]);

  const loadHotel = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    setFile(null);
    setPreview("");

    try {
      const res = await api.get(`/hotels/${id}`);
      const h = res.data;

      setForm({
        hotelName: h?.hotelName || "",
        shortDescription: h?.shortDescription || "",
        hotelType: h?.hotelType || "",
        starRating: h?.starRating ?? "",
        contactNumber: h?.contactNumber || "",
        emailAddress: h?.emailAddress || "",
        country: h?.location?.country || "Sri Lanka",
        city: h?.location?.city || "",
        fullAddress: h?.location?.fullAddress || "",
        latitude: h?.location?.latitude ?? "",
        longitude: h?.location?.longitude ?? "",
        nearbyPlaces: (h?.location?.nearbyPlaces || []).join(", "),
        profilePicUrl: h?.profilePicUrl || "",
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load hotel");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);

    if (!f) {
      setPreview("");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const rating = Number(form.starRating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      setError("Star Rating must be between 1 and 5");
      return;
    }

    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setError("Please enter valid latitude and longitude");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();

      const places = form.nearbyPlaces
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);

      formData.append("hotelName", form.hotelName);
      formData.append("shortDescription", form.shortDescription);
      formData.append("hotelType", form.hotelType);
      formData.append("starRating", String(form.starRating));
      formData.append("contactNumber", form.contactNumber);
      formData.append("emailAddress", form.emailAddress);

      formData.append("country", form.country);
      formData.append("city", form.city);
      formData.append("fullAddress", form.fullAddress);
      formData.append("latitude", String(form.latitude));
      formData.append("longitude", String(form.longitude));
      formData.append("nearbyPlaces", JSON.stringify(places));

      formData.append("profilePicUrl", form.profilePicUrl || "");
      if (file) formData.append("profilePic", file);

      await api.put(`/hotels/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Hotel Updated Successfully ✅");
      setTimeout(() => nav("/hotel-dashboard"), 1200);
    } catch (err) {
      setError(err?.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const coverImage = useMemo(() => {
    if (preview) return preview;
    if (form.profilePicUrl) return `${API_BASE}${form.profilePicUrl}`;
    return "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=60";
  }, [preview, form.profilePicUrl]);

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
        <CircularProgress size={48} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2 },
        bgcolor: COLORS.light,
      }}
    >
      <Paper
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: 1,
          width: "100%",
          maxWidth: 900,
          mx: "auto",
          background: COLORS.glass,
          border: `1px solid ${COLORS.border}`,
          boxShadow: COLORS.shadow,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 1,
            flexWrap: "wrap",
            mb: 1.5,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
              Update Hotel
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.muted }}>
              Edit hotel details and update profile picture
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Tooltip title="Back">
              <IconButton
                onClick={() => nav("/hotel-dashboard")}
                size="small"
                sx={{
                  bgcolor: COLORS.glass,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 1,
                  "&:hover": { bgcolor: COLORS.light },
                }}
              >
                <ArrowBackIcon sx={{ color: COLORS.dark, fontSize: 20 }} />
              </IconButton>
            </Tooltip>

            <Tooltip title="Refresh">
              <IconButton
                onClick={loadHotel}
                size="small"
                sx={{
                  bgcolor: COLORS.glass,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 1,
                  "&:hover": { bgcolor: COLORS.light },
                }}
              >
                <RefreshIcon sx={{ color: COLORS.dark, fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setSuccess("")}>
            {success}
          </Alert>
        )}

        {/* Cover Image */}
        <Box
          sx={{
            position: "relative",
            borderRadius: 1,
            overflow: "hidden",
            border: `1px solid ${COLORS.border}`,
            mb: 1.5,
          }}
        >
          <Box
            component="img"
            src={coverImage}
            alt="Hotel"
            sx={{ width: "100%", height: { xs: 140, md: 160 }, objectFit: "cover" }}
          />

          <Box
            sx={{
              position: "absolute",
              left: 12,
              bottom: 10,
              display: "flex",
              alignItems: "center",
              gap: 0.8,
            }}
          >
            <Avatar sx={{ bgcolor: COLORS.dark, width: 32, height: 32 }}>
              <HotelIcon sx={{ fontSize: 16 }} />
            </Avatar>

            <Box>
              <Typography sx={{ color: "white", fontWeight: 900, fontSize: "0.85rem", lineHeight: 1.2 }}>
                {form.hotelName || "Hotel"}
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5, mt: 0.3, flexWrap: "wrap" }}>
                <Chip
                  size="small"
                  label={form.hotelType || "Type"}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    fontWeight: 800,
                    fontSize: "0.6rem",
                    height: 20,
                  }}
                />
                <Chip
                  size="small"
                  icon={<StarIcon sx={{ color: "white !important", fontSize: 12 }} />}
                  label={form.starRating ? `${form.starRating} Star` : "Star"}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    fontWeight: 800,
                    fontSize: "0.6rem",
                    height: 20,
                  }}
                />
                <Chip
                  size="small"
                  label={preview ? "New image" : "Current"}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    fontWeight: 800,
                    fontSize: "0.6rem",
                    height: 20,
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Box sx={{ position: "absolute", right: 10, top: 10 }}>
            <Button
              variant="contained"
              component="label"
              size="small"
              startIcon={<PhotoCameraIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: 1,
                fontWeight: 900,
                fontSize: "0.7rem",
                py: 0.5,
                px: 1,
                bgcolor: COLORS.dark,
                "&:hover": { bgcolor: COLORS.dark2 },
              }}
            >
              Change
              <input hidden type="file" accept="image/*" onChange={handleFileChange} />
            </Button>
          </Box>
        </Box>

        {file && (
          <Typography sx={{ mb: 1, fontSize: "0.7rem", color: COLORS.muted }}>
            Selected: <b>{file.name}</b>
          </Typography>
        )}

        {/* Form */}
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Hotel Name"
                fullWidth
                size="small"
                name="hotelName"
                value={form.hotelName}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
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
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              >
                <MenuItem value="Budget">Budget</MenuItem>
                <MenuItem value="Villa">Villa</MenuItem>
                <MenuItem value="Resort">Resort</MenuItem>
                <MenuItem value="3 Star">3 Star</MenuItem>
                <MenuItem value="5 Star">5 Star</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Short Description"
                fullWidth
                multiline
                rows={2}
                size="small"
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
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
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="Contact Number"
                fullWidth
                size="small"
                name="contactNumber"
                value={form.contactNumber}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <PhoneIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="Email Address"
                fullWidth
                size="small"
                name="emailAddress"
                value={form.emailAddress}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <EmailIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="Country"
                fullWidth
                size="small"
                name="country"
                value={form.country}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="City"
                fullWidth
                size="small"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <LocationOnIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="Full Address"
                fullWidth
                size="small"
                name="fullAddress"
                value={form.fullAddress}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

    

         

            <Grid item xs={12}>
              <TextField
                label="Nearby Places (comma separated)"
                fullWidth
                size="small"
                name="nearbyPlaces"
                value={form.nearbyPlaces}
                onChange={handleChange}
                placeholder="Galle Fort, Beach, Temple..."
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

            <Grid item xs={12} sx={{ display: "flex", gap: 1, mt: 0.5, flexWrap: "wrap" }}>
              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                startIcon={<SaveIcon sx={{ fontSize: 16 }} />}
                size="small"
                sx={{
                  borderRadius: 1,
                  fontWeight: 900,
                  fontSize: "0.7rem",
                  py: 0.6,
                  px: 2,
                  bgcolor: COLORS.dark,
                  "&:hover": { bgcolor: COLORS.dark2 },
                }}
              >
                {saving ? "Saving..." : "Update Hotel"}
              </Button>

              <Button
                variant="outlined"
                onClick={() => nav("/hotel-dashboard")}
                size="small"
                sx={{
                  borderRadius: 1,
                  fontWeight: 900,
                  fontSize: "0.7rem",
                  py: 0.6,
                  px: 2,
                  borderColor: COLORS.dark,
                  color: COLORS.dark,
                  "&:hover": { bgcolor: "rgba(13,71,161,0.06)" },
                }}
              >
                Cancel
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
}