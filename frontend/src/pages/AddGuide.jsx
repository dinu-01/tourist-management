// frontend/src/pages/AddGuide.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  Chip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

export default function AddGuide() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [loggedInUser, setLoggedInUser] = useState(null);

  const [form, setForm] = useState({
    displayName: "",
    city: "",
    experienceYears: "",
    shortDescription: "",
    languages: "",
    contactNumber: "",
    emailAddress: "",
  });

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

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      setAuthToken(token);
      loadUserProfile(); // ✅ Load user profile for email only
    } else {
      nav("/login");
    }
  }, [nav]);

  // ✅ Load logged in user profile from backend (only for email)
  const loadUserProfile = async () => {
    try {
      const response = await api.get("/auth/me");
      const userData = response.data;
      console.log("👤 Loaded user profile:", userData);
      setLoggedInUser(userData);
      
      // ✅ Auto fill ONLY email from user data
      setForm((prev) => ({
        ...prev,
        emailAddress: userData.email || "",
      }));
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // Fallback to localStorage for email only
      const userStr = localStorage.getItem("user") || sessionStorage.getItem("user") || "{}";
      const user = JSON.parse(userStr);
      setLoggedInUser(user);
      setForm((prev) => ({
        ...prev,
        emailAddress: user.email || "",
      }));
    }
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const exp = Number(form.experienceYears);
    if (!Number.isFinite(exp) || exp < 0) {
      setErr("Please enter a valid experience value (0 or greater).");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.emailAddress.trim())) {
      setErr("Please enter a valid email address.");
      return false;
    }

    if (form.contactNumber.trim().length < 7) {
      setErr("Please enter a valid contact number (at least 7 digits).");
      return false;
    }

    if (!form.displayName.trim()) {
      setErr("Please enter your display name.");
      return false;
    }

    if (!form.city.trim()) {
      setErr("Please enter your city.");
      return false;
    }

    if (!form.shortDescription.trim()) {
      setErr("Please enter a short description.");
      return false;
    }

    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    if (!validate()) return;

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("displayName", form.displayName.trim());
      fd.append("city", form.city.trim());
      fd.append("experienceYears", String(Number(form.experienceYears)));
      fd.append("shortDescription", form.shortDescription.trim());
      fd.append("contactNumber", form.contactNumber.trim());
      fd.append("emailAddress", form.emailAddress.trim());

      const langs = form.languages
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

      fd.append("languages", JSON.stringify(langs));

      if (file) fd.append("profilePic", file);

      await api.post("/guides", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setOk("Guide profile created ✅");
      setTimeout(() => nav("/guide-dashboard"), 900);
    } catch (e2) {
      if (e2?.response?.status === 400) {
        setErr(e2?.response?.data?.message || "You already have a profile");
      } else {
        setErr(e2?.response?.data?.message || "Create failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const previewLangs = form.languages
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 6);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.bg }}>
      <Box sx={{ py: 3, px: 2 }}>
        <Box sx={{ maxWidth: 900, mx: "auto" }}>
          {/* Header with Title */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <Box>
              <Typography variant="h5" fontWeight={700} sx={{ color: COLORS.dark }}>
                Create Guide Profile
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.dark, opacity: 0.7 }}>
                Add your details so tourists can book you
              </Typography>
            </Box>

            <Button
              variant="outlined"
              onClick={() => nav("/guide-dashboard")}
              sx={{
                fontWeight: 600,
                fontSize: "0.8rem",
                border: `1px solid ${COLORS.border}`,
                color: COLORS.dark,
                "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
              }}
            >
              Back
            </Button>
          </Box>

          {/* ✅ Email Auto-fill notification */}
          {loggedInUser && (
            <Alert 
              severity="info" 
              sx={{ 
                mb: 2, 
                fontSize: "0.75rem",
                bgcolor: COLORS.soft,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <strong>✓ Email auto-filled:</strong> Your email has been filled automatically from your profile.
            </Alert>
          )}

          {/* Main Form - Box Type, No Border Radius */}
          <Box
            sx={{
              p: 2.5,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
            }}
          >
            {err && (
              <Alert severity="error" sx={{ mb: 2, fontSize: "0.8rem" }}>
                {err}
              </Alert>
            )}
            {ok && (
              <Alert severity="success" sx={{ mb: 2, fontSize: "0.8rem" }}>
                {ok}
              </Alert>
            )}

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
                    onChange={onChange}
                    required
                    sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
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
                    sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    label="Languages (comma separated)"
                    fullWidth
                    size="small"
                    name="languages"
                    value={form.languages}
                    onChange={onChange}
                    placeholder="English, Sinhala, Tamil"
                    sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                  />
                  {previewLangs.length > 0 && (
                    <Box sx={{ mt: 1, display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                      {previewLangs.map((l) => (
                        <Chip 
                          key={l} 
                          label={l} 
                          size="small" 
                          variant="outlined" 
                          sx={{ height: 22, fontSize: "0.7rem", borderColor: COLORS.border }}
                        />
                      ))}
                    </Box>
                  )}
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
                    placeholder="Tell tourists what you offer (routes, skills, languages, etc.)"
                    sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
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
                    placeholder="+94 xx xxx xxxx"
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
                    onChange={onChange}
                    required
                    type="email"
                    helperText={loggedInUser?.email ? "✓ Auto-filled from your profile" : ""}
                    InputProps={{
                      readOnly: !!loggedInUser?.email,
                    }}
                    sx={{ 
                      "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark },
                      "& .MuiFormHelperText-root": { fontSize: "0.7rem", color: "success.main" }
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 0.5 }} />
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mt: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        border: `1px solid ${COLORS.border}`,
                        color: COLORS.dark,
                        "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                      }}
                    >
                      Upload Picture
                      <input
                        hidden
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </Button>

                    {file ? (
                      <Chip 
                        label={file.name.length > 30 ? file.name.substring(0, 27) + "..." : file.name} 
                        size="small" 
                        variant="outlined"
                        sx={{ height: 24, fontSize: "0.7rem" }}
                      />
                    ) : (
                      <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                        (Optional) JPG/PNG
                      </Typography>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12} sx={{ display: "flex", gap: 1, mt: 1 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    size="medium"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      px: 3,
                      bgcolor: COLORS.dark,
                      "&:hover": { bgcolor: COLORS.darkHover },
                    }}
                  >
                    {loading ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Create Profile"}
                  </Button>

                  <Button
                    variant="outlined"
                    onClick={() => nav("/guide-dashboard")}
                    disabled={loading}
                    size="medium"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      border: `1px solid ${COLORS.border}`,
                      color: COLORS.dark,
                      "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                    }}
                  >
                    Cancel
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}