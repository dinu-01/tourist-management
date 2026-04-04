import { useEffect, useState } from "react";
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
  Stack,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { motion } from "framer-motion";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import SettingsIcon from "@mui/icons-material/Settings";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import RefreshIcon from "@mui/icons-material/Refresh";
import StorefrontIcon from "@mui/icons-material/Storefront";
import VerifiedIcon from "@mui/icons-material/Verified";

const API_BASE = "http://localhost:5000";

export default function VehicleDetails() {
  const { centerId, vehicleId } = useParams();
  const navigate = useNavigate();
  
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
  
  const [center, setCenter] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
    loadVehicleDetails();
  }, [centerId, vehicleId]);

  const loadVehicleDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/vehicle-centers/public/${centerId}`);
      const centerData = res.data;
      const vehicleData = centerData.vehicles?.find(v => v._id === vehicleId);
      
      if (!vehicleData) {
        setError("Vehicle not found");
      } else {
        setCenter(centerData);
        setVehicle(vehicleData);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load vehicle details");
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    navigate(`/vehicle-booking/${centerId}/${vehicleId}`);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", bgcolor: COLORS.bg }}>
        <CircularProgress size={42} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  if (error || !center || !vehicle) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2, bgcolor: COLORS.bg }}>
        <Paper sx={{ p: 2, borderRadius: 0.5, maxWidth: 400, width: "100%", textAlign: "center", border: `1px solid ${COLORS.border}` }}>
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 0.5, fontSize: "12px" }}>{error || "Vehicle not found"}</Alert>
          <Button variant="contained" onClick={() => navigate("/vehicle-centers")} sx={{ borderRadius: 0.5, fontSize: "12px", bgcolor: COLORS.dark }}>
            Back to Centers
          </Button>
        </Paper>
      </Box>
    );
  }

  const vehicleImage = vehicle.images?.[0]
    ? `${API_BASE}${vehicle.images[0]}`
    : "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80";

  const availableCount = vehicle.availableCount || 0;

  return (
    <Box sx={{ minHeight: "100vh", py: 2, bgcolor: COLORS.bg }}>
      <Container maxWidth="lg" sx={{ px: 1.5 }}>
        {/* Top bar */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1 }}>
          <Button
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={() => navigate(`/vehicle-center/${centerId}`)}
            sx={{ borderRadius: 0.5, fontSize: "12px", color: COLORS.dark, fontWeight: 600 }}
          >
            Back to Center
          </Button>
          <IconButton onClick={loadVehicleDetails} size="small" sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, p: 0.5 }}>
            <RefreshIcon sx={{ fontSize: 16, color: COLORS.dark }} />
          </IconButton>
        </Box>

        <Paper sx={{ p: 1.5, borderRadius: 0.5, border: `1px solid ${COLORS.border}`, boxShadow: COLORS.shadow, bgcolor: COLORS.glass }}>
          <Grid container spacing={1.5}>
            {/* Vehicle Image */}
            <Grid item xs={12} md={5}>
              <Box sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, overflow: "hidden", bgcolor: "#fafafa" }}>
                <img
                  src={vehicleImage}
                  alt={vehicle.vehicleName}
                  style={{ width: "100%", height: 200, objectFit: "cover" }}
                />
              </Box>

              {/* Center Info Compact */}
              <Box sx={{ mt: 1, p: 1, border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: "#fafafa" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                  <StorefrontIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                  <Typography sx={{ fontSize: "11px", fontWeight: 600 }}>{center.centerName}</Typography>
                  {center.centerCode && (
                    <Chip icon={<VerifiedIcon sx={{ fontSize: 10 }} />} label={center.centerCode} size="small" sx={{ height: 18, fontSize: "8px" }} />
                  )}
                </Box>
                <Stack spacing={0.3}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <LocationOnIcon sx={{ fontSize: 11, color: COLORS.muted }} />
                    <Typography sx={{ fontSize: "9px", color: COLORS.muted }}>
                      {center.location?.city}, {center.location?.country}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <PhoneIcon sx={{ fontSize: 11, color: COLORS.muted }} />
                    <Typography sx={{ fontSize: "9px", color: COLORS.muted }}>{center.contactNumber}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <EmailIcon sx={{ fontSize: 11, color: COLORS.muted }} />
                    <Typography sx={{ fontSize: "9px", color: COLORS.muted }}>{center.emailAddress}</Typography>
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* Vehicle Details */}
            <Grid item xs={12} md={7}>
              <Typography sx={{ fontSize: "20px", fontWeight: 700, color: COLORS.dark, mb: 0.5 }}>
                {vehicle.vehicleName}
              </Typography>

              <Box sx={{ display: "flex", gap: 0.5, mb: 1, flexWrap: "wrap" }}>
                <Chip
                  icon={<DirectionsCarIcon sx={{ fontSize: 12 }} />}
                  label={vehicle.vehicleType}
                  size="small"
                  sx={{ height: 24, fontSize: "10px", bgcolor: COLORS.dark, color: "white" }}
                />
                <Chip
                  icon={<SettingsIcon sx={{ fontSize: 12 }} />}
                  label={vehicle.transmission}
                  size="small"
                  sx={{ height: 24, fontSize: "10px" }}
                  variant="outlined"
                />
                <Chip
                  icon={<LocalGasStationIcon sx={{ fontSize: 12 }} />}
                  label={vehicle.fuelType}
                  size="small"
                  sx={{ height: 24, fontSize: "10px" }}
                  variant="outlined"
                />
                <Chip
                  label={`${availableCount} available`}
                  size="small"
                  sx={{
                    height: 24,
                    fontSize: "10px",
                    bgcolor: availableCount ? "rgba(16,185,129,0.10)" : "rgba(239,68,68,0.10)",
                    color: availableCount ? "#065f46" : "#7f1d1d",
                  }}
                />
              </Box>

              <Divider sx={{ my: 1 }} />

              {vehicle.features?.length > 0 && (
                <>
                  <Typography sx={{ fontSize: "12px", fontWeight: 600, mb: 0.5 }}>Features</Typography>
                  <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 1 }}>
                    {vehicle.features.slice(0, 4).map((f, i) => (
                      <Chip key={i} label={f} size="small" sx={{ height: 22, fontSize: "9px" }} variant="outlined" />
                    ))}
                    {vehicle.features.length > 4 && (
                      <Chip label={`+${vehicle.features.length - 4}`} size="small" sx={{ height: 22, fontSize: "9px" }} variant="outlined" />
                    )}
                  </Box>
                  <Divider sx={{ my: 1 }} />
                </>
              )}

              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1.5 }}>
                <Box>
                  <Typography sx={{ fontSize: "9px", color: COLORS.muted }}>Price per day</Typography>
                  <Typography sx={{ fontSize: "24px", fontWeight: 700, color: COLORS.dark }}>
                    Rs. {vehicle.pricePerDay?.toLocaleString()}
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<BookOnlineIcon sx={{ fontSize: 16 }} />}
                  onClick={handleBookNow}
                  disabled={!availableCount}
                  sx={{
                    borderRadius: 0.5,
                    py: 0.8,
                    px: 2.5,
                    bgcolor: COLORS.dark,
                    fontSize: "12px",
                    fontWeight: 600,
                    "&:hover": { bgcolor: COLORS.dark2 },
                  }}
                >
                  {availableCount ? "Book Now" : "Not Available"}
                </Button>
              </Box>

              {!isLoggedIn && (
                <Alert
                  severity="info"
                  sx={{ mt: 1.5, borderRadius: 0.5, py: 0, fontSize: "10px" }}
                  action={
                    <Button color="inherit" size="small" onClick={() => navigate("/login")} sx={{ fontSize: "10px" }}>
                      Login
                    </Button>
                  }
                >
                  Please login to book this vehicle
                </Alert>
              )}
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}