import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  IconButton,
  Tooltip,
  Avatar,
  Stack,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import SettingsIcon from "@mui/icons-material/Settings";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PinDropIcon from "@mui/icons-material/PinDrop";
import VerifiedIcon from "@mui/icons-material/Verified";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import VisibilityIcon from "@mui/icons-material/Visibility";

const API_BASE = "http://localhost:5000";

export default function VehicleCenterDetails() {
  const COLORS = {
    dark: "#0D47A1",
    dark2: "#0b3a86",
    primary: "#1976D2",
    light: "#E3F2FD",
    border: "rgba(13,71,161,0.18)",
    shadow: "0 4px 12px rgba(0,0,0,0.08)",
    text: "#0f172a",
    muted: "rgba(15,23,42,0.72)",
    glass: "#ffffff",
    bg: "#f5f5f5",
  };

  const { id } = useParams();
  const navigate = useNavigate();

  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
    if (id) loadCenter();
  }, [id]);

  const loadCenter = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/vehicle-centers/public/${id}`);
      setCenter(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load center");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (vehicleId) => {
    navigate(`/vehicle-details/${id}/${vehicleId}`);
  };

  const handleBookNow = (vehicleId) => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/vehicle-center/${id}`);
      return;
    }
    navigate(`/vehicle-booking/${id}/${vehicleId}`);
  };

  const centerImage = useMemo(() => {
    if (center?.profilePicUrl) return `${API_BASE}${center.profilePicUrl}`;
    return "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1200&q=80";
  }, [center?.profilePicUrl]);

  const vehicles = center?.vehicles || [];

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: COLORS.bg, p: 2 }}>
        <CircularProgress size={42} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  if (error || !center) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2, bgcolor: COLORS.bg }}>
        <Paper sx={{ p: 2, borderRadius: 0.5, maxWidth: 400, width: "100%", textAlign: "center", bgcolor: COLORS.glass, border: `1px solid ${COLORS.border}` }}>
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 0.5, fontSize: "12px" }}>
            {error || "Center not found"}
          </Alert>
          <Stack direction="row" spacing={1} justifyContent="center">
            <Button variant="contained" onClick={loadCenter} startIcon={<RefreshIcon />} sx={{ borderRadius: 0.5, fontSize: "12px", bgcolor: COLORS.dark }}>
              Try Again
            </Button>
            <Button variant="outlined" onClick={() => navigate("/vehicle-centers")} startIcon={<ArrowBackIcon />} sx={{ borderRadius: 0.5, fontSize: "12px", borderColor: COLORS.dark, color: COLORS.dark }}>
              Back
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", py: 2, bgcolor: COLORS.bg }}>
      <Container maxWidth="lg" sx={{ px: 1.5 }}>
        {/* Top bar */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1 }}>
          <Button
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={() => navigate("/vehicle-centers")}
            sx={{ borderRadius: 0.5, fontSize: "12px", color: COLORS.dark, fontWeight: 600 }}
          >
            Back to Centers
          </Button>
          <IconButton onClick={loadCenter} size="small" sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, p: 0.5 }}>
            <RefreshIcon sx={{ fontSize: 16, color: COLORS.dark }} />
          </IconButton>
        </Box>

        {/* Center Header Card */}
        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            p: 1.5,
            mb: 2,
            borderRadius: 0.5,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            bgcolor: COLORS.glass,
          }}
        >
          <Grid container spacing={1.2}>
            <Grid item xs={12} md={4}>
              <Box sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, overflow: "hidden" }}>
                <img
                  src={centerImage}
                  alt={center.centerName}
                  style={{ width: "100%", height: 140, objectFit: "cover" }}
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={8}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, flexWrap: "wrap", mb: 0.5 }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 700, color: COLORS.dark }}>
                  {center.centerName}
                </Typography>
                {center.centerCode && (
                  <Chip
                    icon={<VerifiedIcon sx={{ fontSize: 12 }} />}
                    label={`Code: ${center.centerCode}`}
                    size="small"
                    sx={{ height: 22, fontSize: "10px" }}
                  />
                )}
              </Box>

              <Box sx={{ display: "flex", gap: 0.5, mb: 1, flexWrap: "wrap" }}>
                {center.centerType && (
                  <Chip label={center.centerType} size="small" sx={{ height: 22, fontSize: "10px", bgcolor: COLORS.dark, color: "white" }} />
                )}
                <Chip
                  icon={<StorefrontIcon sx={{ fontSize: 12 }} />}
                  label={`${vehicles.length} Vehicles`}
                  size="small"
                  sx={{ height: 22, fontSize: "10px" }}
                  variant="outlined"
                />
                <Chip
                  icon={<PinDropIcon sx={{ fontSize: 12 }} />}
                  label={`${center.location?.city || "N/A"}${center.location?.country ? `, ${center.location.country}` : ""}`}
                  size="small"
                  sx={{ height: 22, fontSize: "10px" }}
                  variant="outlined"
                />
              </Box>

              {center.shortDescription && (
                <Paper sx={{ p: 1, bgcolor: "#fafafa", borderRadius: 0.5, mb: 1, border: `1px solid ${COLORS.border}` }}>
                  <Typography sx={{ fontSize: "11px", color: COLORS.text }}>{center.shortDescription}</Typography>
                </Paper>
              )}

              <Divider sx={{ my: 0.8 }} />

              <Grid container spacing={0.8}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <LocationOnIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                    <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
                      <b>Location:</b> {center.location?.city || "N/A"}
                      {center.location?.country ? `, ${center.location.country}` : ""}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <PhoneIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                    <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
                      <b>Contact:</b> {center.contactNumber || "N/A"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <EmailIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                    <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
                      <b>Email:</b> {center.emailAddress || "N/A"}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {!isLoggedIn && (
                <Alert
                  severity="info"
                  sx={{ mt: 1, borderRadius: 0.5, py: 0, fontSize: "10px" }}
                  action={
                    <Button color="inherit" size="small" onClick={() => navigate("/login")} sx={{ fontSize: "10px" }}>
                      Login
                    </Button>
                  }
                >
                  Please login to book vehicles
                </Alert>
              )}
            </Grid>
          </Grid>
        </Paper>

        {/* Vehicles Section */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.2, flexWrap: "wrap", gap: 0.5 }}>
          <Typography sx={{ fontSize: "16px", fontWeight: 700, color: COLORS.dark }}>
            Available Vehicles ({vehicles.length})
          </Typography>
          <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
            Book your ride now
          </Typography>
        </Box>

        {!vehicles.length ? (
          <Paper sx={{ p: 2, textAlign: "center", borderRadius: 0.5, border: `1px solid ${COLORS.border}`, bgcolor: COLORS.glass }}>
            <DirectionsCarIcon sx={{ fontSize: 40, color: "rgba(13,71,161,0.22)", mb: 0.5 }} />
            <Typography sx={{ fontSize: "12px", color: COLORS.muted }}>No vehicles available</Typography>
          </Paper>
        ) : (
          <AnimatePresence>
            <Grid container spacing={1.2}>
              {vehicles.map((vehicle, index) => {
                const img = vehicle.images?.[0]
                  ? `${API_BASE}${vehicle.images[0]}`
                  : "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80";

                const availableCount = vehicle.availableCount || 0;

                return (
                  <Grid item xs={12} sm={6} md={4} key={vehicle._id}>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Box sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: COLORS.glass, overflow: "hidden" }}>
                        <img
                          src={img}
                          alt={vehicle.vehicleName}
                          style={{ width: "100%", height: 140, objectFit: "cover" }}
                        />

                        <Box sx={{ p: 1 }}>
                          <Typography sx={{ fontSize: "13px", fontWeight: 600, color: COLORS.text, mb: 0.5 }}>
                            {vehicle.vehicleName}
                          </Typography>

                          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 0.8 }}>
                            {vehicle.vehicleType && (
                              <Chip size="small" label={vehicle.vehicleType} sx={{ height: 20, fontSize: "9px" }} variant="outlined" />
                            )}
                            {vehicle.transmission && (
                              <Chip size="small" icon={<SettingsIcon sx={{ fontSize: 10 }} />} label={vehicle.transmission} sx={{ height: 20, fontSize: "9px" }} variant="outlined" />
                            )}
                            {vehicle.fuelType && (
                              <Chip size="small" icon={<LocalGasStationIcon sx={{ fontSize: 10 }} />} label={vehicle.fuelType} sx={{ height: 20, fontSize: "9px" }} variant="outlined" />
                            )}
                            <Chip
                              size="small"
                              label={`${availableCount} avail`}
                              sx={{
                                height: 20,
                                fontSize: "9px",
                                bgcolor: availableCount ? "rgba(16,185,129,0.10)" : "rgba(239,68,68,0.10)",
                                color: availableCount ? "#065f46" : "#7f1d1d",
                              }}
                            />
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 0.5, mb: 1 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
                              <Avatar sx={{ bgcolor: "rgba(13,71,161,0.08)", width: 28, height: 28 }}>
                                <AttachMoneyIcon sx={{ fontSize: 14, color: COLORS.dark }} />
                              </Avatar>
                              <Box>
                                <Typography sx={{ fontSize: "14px", fontWeight: 700, color: COLORS.dark, lineHeight: 1.2 }}>
                                  Rs. {vehicle.pricePerDay?.toLocaleString() || "0"}
                                </Typography>
                                <Typography sx={{ fontSize: "8px", color: COLORS.muted }}>per day</Typography>
                              </Box>
                            </Box>
                          </Box>

                          <Stack direction="row" spacing={0.8} sx={{ mt: 0.5 }}>
                            
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<BookOnlineIcon sx={{ fontSize: 12 }} />}
                              onClick={() => handleBookNow(vehicle._id)}
                              disabled={!availableCount}
                              sx={{
                                flex: 1,
                                borderRadius: 0.5,
                                bgcolor: COLORS.dark,
                                fontSize: "10px",
                                py: 0.4,
                                "&:hover": { bgcolor: COLORS.dark2 },
                              }}
                            >
                              {availableCount ? "Book Now" : "Sold Out"}
                            </Button>
                          </Stack>
                        </Box>
                      </Box>
                    </motion.div>
                  </Grid>
                );
              })}
            </Grid>
          </AnimatePresence>
        )}
      </Container>
    </Box>
  );
}