import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  IconButton,
  Tooltip,
  Chip,
  Avatar,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

// Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import RefreshIcon from "@mui/icons-material/Refresh";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import PlaceIcon from "@mui/icons-material/Place";
import LanguageIcon from "@mui/icons-material/Language";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import BadgeIcon from "@mui/icons-material/Badge";

const API_BASE = "http://localhost:5000";

export default function UpdateGuide() {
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
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const [form, setForm] = useState({
    displayName: "",
    city: "",
    experienceYears: "",
    shortDescription: "",
    languagesText: "",
    contactNumber: "",
    emailAddress: "",
    profilePicUrl: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    load();
    // eslint-disable-next-line
  }, [id]);

  const load = async () => {
    setLoading(true);
    setErr("");
    setOk("");
    setPreview("");
    setFile(null);

    try {
      const res = await api.get(`/guides/${id}`);
      const g = res.data;

      setForm({
        displayName: g.displayName || g.name || "",
        city: g.city || "",
        experienceYears: String(g.experienceYears ?? ""),
        shortDescription: g.shortDescription || "",
        languagesText: (g.languages || []).join(", "),
        contactNumber: g.contactNumber || "",
        emailAddress: g.emailAddress || "",
        profilePicUrl: g.profilePicUrl || "",
      });
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load guide");
    } finally {
      setLoading(false);
    }
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    const exp = Number(form.experienceYears);
    if (!Number.isFinite(exp)) {
      setErr("Please enter a valid experience years");
      return;
    }
    if (exp < 0) {
      setErr("Experience years cannot be negative");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("displayName", form.displayName);
      fd.append("city", form.city);
      fd.append("experienceYears", String(form.experienceYears));
      fd.append("shortDescription", form.shortDescription);
      fd.append("contactNumber", form.contactNumber);
      fd.append("emailAddress", form.emailAddress);

      const langs = form.languagesText
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      fd.append("languages", JSON.stringify(langs));

      fd.append("profilePicUrl", form.profilePicUrl || "");
      if (file) fd.append("profilePic", file);

      await api.put(`/guides/${id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setOk("Updated successfully ✅");
      setTimeout(() => nav(`/guide/${id}`), 700);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const coverImage = useMemo(() => {
    if (preview) return preview;
    if (form.profilePicUrl) return `${API_BASE}${form.profilePicUrl}`;
    return "https://images.unsplash.com/photo-1520975958225-8d158b79b1b3?auto=format&fit=crop&w=600&q=60";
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
              Update Guide Profile
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.muted }}>
              Edit your details and update your profile picture
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Tooltip title="Back">
              <IconButton
                onClick={() => nav(`/guide/${id}`)}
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
                onClick={load}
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

        {err && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setErr("")}>
            {err}
          </Alert>
        )}
        {ok && (
          <Alert severity="success" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setOk("")}>
            {ok}
          </Alert>
        )}

        {/* Image preview */}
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
            alt="Guide"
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
              <BadgeIcon sx={{ fontSize: 16 }} />
            </Avatar>
            <Box>
              <Typography sx={{ color: "white", fontWeight: 900, fontSize: "0.85rem", lineHeight: 1.2 }}>
                {form.displayName || "Guide"}
              </Typography>
              <Chip
                size="small"
                label={preview ? "New photo" : "Current"}
                sx={{
                  mt: 0.3,
                  bgcolor: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontWeight: 800,
                  fontSize: "0.6rem",
                  height: 20,
                  border: "none",
                }}
              />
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
        <Box component="form" onSubmit={submit}>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Display Name"
                fullWidth
                size="small"
                name="displayName"
                value={form.displayName}
                onChange={onChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <BadgeIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="City"
                fullWidth
                size="small"
                name="city"
                value={form.city}
                onChange={onChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <PlaceIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Experience Years"
                type="number"
                fullWidth
                size="small"
                name="experienceYears"
                value={form.experienceYears}
                onChange={onChange}
                required
                inputProps={{ min: 0 }}
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Languages (comma separated)"
                fullWidth
                size="small"
                name="languagesText"
                value={form.languagesText}
                onChange={onChange}
                placeholder="English, Sinhala, Tamil"
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <LanguageIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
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
                onChange={onChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Contact Number"
                fullWidth
                size="small"
                name="contactNumber"
                value={form.contactNumber}
                onChange={onChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <PhoneIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Email Address"
                fullWidth
                size="small"
                name="emailAddress"
                value={form.emailAddress}
                onChange={onChange}
                required
                sx={{ "& .MuiInputBase-input": { fontSize: "0.8rem" } }}
                InputProps={{
                  startAdornment: <EmailIcon sx={{ mr: 0.5, color: COLORS.primary, fontSize: 16 }} />,
                }}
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
                {saving ? "Saving..." : "Update"}
              </Button>

              <Button
                variant="outlined"
                onClick={() => nav(`/guide/${id}`)}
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