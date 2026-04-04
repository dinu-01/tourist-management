import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Alert,
  MenuItem,
  CircularProgress,
  Divider,
  Chip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function AddVehicleCenter() {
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

  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const [form, setForm] = useState({
    centerName: "",
    shortDescription: "",
    centerType: "Rental",
    contactNumber: "",
    emailAddress: "",
    country: "Sri Lanka",
    city: "",
    fullAddress: "",
    latitude: "",
    longitude: "",
    nearbyPlaces: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.centerName.trim()) return "Please enter center name";
    if (!form.centerType) return "Please select center type";
    if (!form.shortDescription.trim()) return "Please enter short description";
    if (!form.contactNumber.trim()) return "Please enter contact number";

    const email = form.emailAddress.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address";

    if (!form.city.trim()) return "Please enter city";
    if (!form.fullAddress.trim()) return "Please enter full address";

    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) return "Latitude must be between -90 and 90";
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) return "Longitude must be between -180 and 180";

    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    const msg = validate();
    if (msg) {
      setErr(msg);
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("centerName", form.centerName.trim());
      fd.append("shortDescription", form.shortDescription.trim());
      fd.append("centerType", form.centerType);
      fd.append("contactNumber", form.contactNumber.trim());
      fd.append("emailAddress", form.emailAddress.trim());

      fd.append("country", form.country.trim());
      fd.append("city", form.city.trim());
      fd.append("fullAddress", form.fullAddress.trim());
      fd.append("latitude", String(form.latitude));
      fd.append("longitude", String(form.longitude));

      const placesArr = form.nearbyPlaces
        ? form.nearbyPlaces.split(",").map((x) => x.trim()).filter(Boolean)
        : [];
      fd.append("nearbyPlaces", JSON.stringify(placesArr));

      if (file) fd.append("profilePic", file);

      await api.post("/vehicle-centers", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setOk("Vehicle Center created ✅");
      setTimeout(() => nav("/vehicle-dashboard"), 1100);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Create failed (server error)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.bg }}>
      <Box sx={{ py: 2.5, px: 2 }}>
        <Box
          sx={{
            p: 2,
            maxWidth: 850,
            mx: "auto",
            bgcolor: COLORS.white,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
          }}
        >
          {/* Header with Back Button */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, mb: 1.5 }}>
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }}>
                Add Vehicle Rental Center
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.dark, opacity: 0.7 }}>
                Create your center profile and start listing vehicles
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => nav("/vehicle-dashboard")}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: "0.7rem",
                border: `1px solid ${COLORS.border}`,
                color: COLORS.dark,
                "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                whiteSpace: "nowrap",
              }}
            >
              Dashboard
            </Button>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          {err && (
            <Alert severity="error" sx={{ mb: 1.5, fontSize: "0.75rem" }} onClose={() => setErr("")}>
              {err}
            </Alert>
          )}
          {ok && (
            <Alert severity="success" sx={{ mb: 1.5, fontSize: "0.75rem" }} onClose={() => setOk("")}>
              {ok}
            </Alert>
          )}

          <Box component="form" onSubmit={submit}>
            <Grid container spacing={1.5}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Center Name"
                  fullWidth
                  size="small"
                  name="centerName"
                  value={form.centerName}
                  onChange={onChange}
                  required
                  sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  select
                  label="Center Type"
                  fullWidth
                  size="small"
                  name="centerType"
                  value={form.centerType}
                  onChange={onChange}
                  required
                  sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                >
                  <MenuItem value="Rental">Rental</MenuItem>
                  <MenuItem value="Service">Service</MenuItem>
                  <MenuItem value="Both">Both</MenuItem>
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
                  onChange={onChange}
                  required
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
                  sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Country"
                  fullWidth
                  size="small"
                  name="country"
                  value={form.country}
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

              <Grid item xs={12}>
                <TextField
                  label="Full Address"
                  fullWidth
                  size="small"
                  name="fullAddress"
                  value={form.fullAddress}
                  onChange={onChange}
                  required
                  sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                />
              </Grid>

          

             

              <Grid item xs={12}>
                <TextField
                  label="Nearby Places (comma separated)"
                  fullWidth
                  size="small"
                  name="nearbyPlaces"
                  value={form.nearbyPlaces}
                  onChange={onChange}
                  placeholder="Temple, Beach, City Center"
                  sx={{ "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark } }}
                />
                {!!form.nearbyPlaces.trim() && (
                  <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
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
                          sx={{ height: 20, fontSize: "0.65rem", borderColor: COLORS.border }}
                        />
                      ))}
                  </Box>
                )}
              </Grid>

              <Grid item xs={12}>
                <Box
                  sx={{
                    border: `1px dashed ${COLORS.border}`,
                    p: 1.5,
                    bgcolor: COLORS.white,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Button
                    variant="outlined"
                    component="label"
                    size="small"
                    startIcon={<CloudUploadIcon />}
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.7rem",
                      border: `1px solid ${COLORS.border}`,
                      color: COLORS.dark,
                      "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                    }}
                  >
                    Upload Picture
                    <input hidden type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                  </Button>

                  <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.7rem" }}>
                    {file ? file.name.length > 30 ? file.name.substring(0, 27) + "..." : file.name : "No file selected (optional)"}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sx={{ display: "flex", gap: 1, mt: 0.5 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    px: 3,
                    bgcolor: COLORS.dark,
                    "&:hover": { bgcolor: COLORS.darkHover },
                  }}
                >
                  {loading ? <CircularProgress size={18} sx={{ color: "white" }} /> : "Create Center"}
                </Button>

                <Button
                  variant="outlined"
                  onClick={() => nav("/vehicle-dashboard")}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.7rem",
                    border: `1px solid ${COLORS.border}`,
                    color: COLORS.dark,
                    "&:hover": { borderColor: COLORS.dark, bgcolor: COLORS.soft },
                  }}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}