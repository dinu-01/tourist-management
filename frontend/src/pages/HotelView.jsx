import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Button,
  Card,
  CardContent,
  CardMedia,
  Stack,
  IconButton,
  Tooltip,
  Avatar,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api, setAuthToken } from "../services/api";
import AddRoomDialog from "../components/AddRoomDialog";

// Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import StarIcon from "@mui/icons-material/Star";
import HotelIcon from "@mui/icons-material/Hotel";
import PeopleIcon from "@mui/icons-material/People";
import RefreshIcon from "@mui/icons-material/Refresh";
import WifiIcon from "@mui/icons-material/Wifi";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import PoolIcon from "@mui/icons-material/Pool";
import StorefrontIcon from "@mui/icons-material/Storefront";
import BedIcon from "@mui/icons-material/Bed";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import DashboardIcon from "@mui/icons-material/Dashboard";

const API_BASE = "http://localhost:5000";

export default function HotelView() {
  const { id } = useParams();
  const nav = useNavigate();

  // ✅ Theme tokens (Same as vehicle dashboard)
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

  const [loading, setLoading] = useState(true);
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState("");
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    else {
      setError("Please login to continue");
      setTimeout(() => nav("/login"), 1500);
      return;
    }

    if (id) loadHotel();
    else {
      setError("Hotel ID is missing");
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [id]);

  const loadHotel = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get(`/hotels/${id}`);
      if (res.data) setHotel(res.data);
      else setError("Hotel data is empty");
    } catch (err) {
      if (err.response) {
        if (err.response.status === 404) setError("Hotel not found");
        else if (err.response.status === 401) {
          setError("Unauthorized - Please login again");
          setTimeout(() => nav("/login"), 1500);
        } else if (err.response.status === 403) setError("You don't have permission to view this hotel");
        else setError(err.response?.data?.message || `Server error: ${err.response.status}`);
      } else if (err.request) {
        setError("Cannot connect to server. Make sure backend is running on port 5000");
      } else {
        setError(err.message || "Failed to load hotel");
      }
    } finally {
      setLoading(false);
    }
  };

  const deleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      await api.delete(`/hotels/${id}/rooms/${roomId}`);
      loadHotel();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete room");
    }
  };

  const deleteHotel = async () => {
    if (!window.confirm(`Are you sure you want to delete "${hotel?.hotelName}"?`)) return;

    try {
      await api.delete(`/hotels/${id}`);
      nav("/hotel-dashboard");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete hotel");
    }
  };

  const getFacilityIcon = (facility) => {
    const lower = String(facility || "").toLowerCase();
    if (lower.includes("wifi")) return <WifiIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("ac") || lower.includes("air")) return <AcUnitIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("park")) return <LocalParkingIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("restaurant") || lower.includes("rest")) return <RestaurantIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("pool")) return <PoolIcon sx={{ fontSize: 12 }} />;
    return null;
  };

  // ✅ Loading
  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: COLORS.bg, p: 2 }}>
        <CircularProgress size={42} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  // ✅ Error
  if (error) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2, bgcolor: COLORS.bg }}>
        <Paper sx={{ p: 2, borderRadius: 0.5, maxWidth: 400, width: "100%", textAlign: "center", bgcolor: COLORS.glass, border: `1px solid ${COLORS.border}` }}>
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 0.5, fontSize: "12px" }}>
            {error}
          </Alert>
          <Stack direction="row" spacing={1} justifyContent="center">
            <Button variant="contained" onClick={loadHotel} startIcon={<RefreshIcon />} sx={{ borderRadius: 0.5, fontSize: "12px", bgcolor: COLORS.dark }}>
              Try Again
            </Button>
            <Button variant="outlined" onClick={() => nav("/hotel-dashboard")} startIcon={<ArrowBackIcon />} sx={{ borderRadius: 0.5, fontSize: "12px", borderColor: COLORS.dark, color: COLORS.dark }}>
              Back
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  // ✅ Not found
  if (!hotel) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2, bgcolor: COLORS.bg }}>
        <Paper sx={{ p: 2, borderRadius: 0.5, maxWidth: 400, width: "100%", textAlign: "center", bgcolor: COLORS.glass, border: `1px solid ${COLORS.border}` }}>
          <HotelIcon sx={{ fontSize: 40, color: "rgba(13,71,161,0.35)", mb: 1 }} />
          <Typography variant="h6" fontWeight={900} gutterBottom sx={{ color: COLORS.text }}>
            Hotel Not Found
          </Typography>
          <Typography sx={{ fontSize: "12px", color: COLORS.muted, mb: 2 }}>
            The hotel you're looking for doesn't exist.
          </Typography>
          <Button
            variant="contained"
            onClick={() => nav("/hotel-dashboard")}
            startIcon={<ArrowBackIcon />}
            sx={{ borderRadius: 0.5, fontSize: "12px", bgcolor: COLORS.dark }}
          >
            Back to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  const hotelImage = hotel.profilePicUrl
    ? `${API_BASE}${hotel.profilePicUrl}`
    : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";

  const rooms = hotel.rooms || [];

  return (
    <Box sx={{ minHeight: "100vh", py: 2, bgcolor: COLORS.bg }}>
      <Container maxWidth="lg" sx={{ px: 1.5 }}>
        {/* Top bar */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1 }}>
          <Button
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={() => nav("/hotel-dashboard")}
            sx={{ borderRadius: 0.5, fontSize: "12px", color: COLORS.dark, fontWeight: 600 }}
          >
            Back to Dashboard
          </Button>
          <Stack direction="row" spacing={1}>
            <IconButton onClick={loadHotel} size="small" sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, p: 0.5 }}>
              <RefreshIcon sx={{ fontSize: 16, color: COLORS.dark }} />
            </IconButton>
            <Button
              variant="contained"
              size="small"
              onClick={() => nav(`/hotel/${hotel._id}/edit`)}
              startIcon={<EditIcon sx={{ fontSize: 14 }} />}
              sx={{ borderRadius: 0.5, fontSize: "11px", bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}
            >
              Edit Hotel
            </Button>
            <Button
              variant="contained"
              size="small"
              color="error"
              onClick={deleteHotel}
              startIcon={<DeleteIcon sx={{ fontSize: 14 }} />}
              sx={{ borderRadius: 0.5, fontSize: "11px", bgcolor: "#d32f2f", "&:hover": { bgcolor: "#b71c1c" } }}
            >
              Delete
            </Button>
          </Stack>
        </Box>

        {/* Hotel Header Card */}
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
                  src={hotelImage}
                  alt={hotel.hotelName}
                  style={{ width: "100%", height: 140, objectFit: "cover" }}
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={8}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, flexWrap: "wrap", mb: 0.5 }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 700, color: COLORS.dark }}>
                  {hotel.hotelName}
                </Typography>
                {hotel.hotelCode && (
                  <Chip
                    icon={<StarIcon sx={{ fontSize: 12 }} />}
                    label={`Code: ${hotel.hotelCode}`}
                    size="small"
                    sx={{ height: 22, fontSize: "10px" }}
                  />
                )}
              </Box>

              <Box sx={{ display: "flex", gap: 0.5, mb: 1, flexWrap: "wrap" }}>
                {hotel.hotelType && (
                  <Chip label={hotel.hotelType} size="small" sx={{ height: 22, fontSize: "10px", bgcolor: COLORS.dark, color: "white" }} />
                )}
                <Chip
                  icon={<StorefrontIcon sx={{ fontSize: 12 }} />}
                  label={`${rooms.length} Rooms`}
                  size="small"
                  sx={{ height: 22, fontSize: "10px" }}
                  variant="outlined"
                />
                <Chip
                  icon={<StarIcon sx={{ fontSize: 12 }} />}
                  label={`${hotel.starRating || 0} Star`}
                  size="small"
                  sx={{ height: 22, fontSize: "10px", bgcolor: "rgba(255,193,7,0.12)", color: "#b45309" }}
                  variant="outlined"
                />
                <Chip
                  icon={<LocationOnIcon sx={{ fontSize: 12 }} />}
                  label={`${hotel.location?.city || "N/A"}${hotel.location?.country ? `, ${hotel.location.country}` : ""}`}
                  size="small"
                  sx={{ height: 22, fontSize: "10px" }}
                  variant="outlined"
                />
              </Box>

              {hotel.shortDescription && (
                <Paper sx={{ p: 1, bgcolor: "#fafafa", borderRadius: 0.5, mb: 1, border: `1px solid ${COLORS.border}` }}>
                  <Typography sx={{ fontSize: "11px", color: COLORS.text }}>{hotel.shortDescription}</Typography>
                </Paper>
              )}

              <Divider sx={{ my: 0.8 }} />

              <Grid container spacing={0.8}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <PhoneIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                    <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
                      <b>Contact:</b> {hotel.contactNumber || "N/A"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <EmailIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                    <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
                      <b>Email:</b> {hotel.emailAddress || "N/A"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <LocationOnIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                    <Typography sx={{ fontSize: "10px", color: COLORS.muted }}>
                      <b>Address:</b> {hotel.location?.fullAddress || hotel.location?.city || "N/A"}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>

        {/* Rooms Section */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.2, flexWrap: "wrap", gap: 0.5 }}>
          <Typography sx={{ fontSize: "16px", fontWeight: 700, color: COLORS.dark }}>
            Manage Rooms ({rooms.length})
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon sx={{ fontSize: 14 }} />}
            onClick={() => setRoomDialogOpen(true)}
            size="small"
            sx={{ borderRadius: 0.5, fontSize: "10px", bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}
          >
            Add Room
          </Button>
        </Box>

        {!rooms.length ? (
          <Paper sx={{ p: 2, textAlign: "center", borderRadius: 0.5, border: `1px solid ${COLORS.border}`, bgcolor: COLORS.glass }}>
            <HotelIcon sx={{ fontSize: 40, color: "rgba(13,71,161,0.22)", mb: 0.5 }} />
            <Typography sx={{ fontSize: "12px", color: COLORS.muted }}>No rooms added yet. Click "Add Room" to add your first room.</Typography>
          </Paper>
        ) : (
          <AnimatePresence>
            <Grid container spacing={1.2}>
              {rooms.map((room, index) => {
                const roomImage = room.images?.[0]
                  ? `${API_BASE}${room.images[0]}`
                  : "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80";

                return (
                  <Grid item xs={12} key={room._id}>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Box sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: COLORS.glass, overflow: "hidden" }}>
                        <Grid container>
                          <Grid item xs={12} sm={3}>
                            <img
                              src={roomImage}
                              alt={room.roomType}
                              style={{ width: "100%", height: "100%", minHeight: 120, objectFit: "cover" }}
                            />
                          </Grid>

                          <Grid item xs={12} sm={9}>
                            <Box sx={{ p: 1 }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 0.5, mb: 0.5 }}>
                                <Typography sx={{ fontSize: "13px", fontWeight: 600, color: COLORS.text }}>
                                  {room.roomType} • {room.acType}
                                </Typography>

                                <Chip
                                  icon={<AttachMoneyIcon sx={{ fontSize: 10 }} />}
                                  label={`Rs. ${Number(room.pricePerNight || 0).toLocaleString()}/night`}
                                  size="small"
                                  sx={{ height: 22, fontSize: "9px", bgcolor: "rgba(13,71,161,0.08)", fontWeight: 600 }}
                                />
                              </Box>

                              <Box sx={{ display: "flex", gap: 1, mb: 0.8, flexWrap: "wrap" }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
                                  <PeopleIcon sx={{ fontSize: 12, color: COLORS.muted }} />
                                  <Typography variant="caption" sx={{ fontSize: "9px", color: COLORS.muted }}>
                                    <b>Max:</b> {room.maxGuests}
                                  </Typography>
                                </Box>

                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
                                  <BedIcon sx={{ fontSize: 12, color: COLORS.muted }} />
                                  <Typography variant="caption" sx={{ fontSize: "9px", color: COLORS.muted }}>
                                    <b>Avail:</b> {room.availableRoomCount}
                                  </Typography>
                                </Box>

                                {room.bedType && (
                                  <Typography variant="caption" sx={{ fontSize: "9px", color: COLORS.muted }}>
                                    <b>Bed:</b> {room.bedType}
                                  </Typography>
                                )}
                              </Box>

                              {room.facilities?.length > 0 && (
                                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 1 }}>
                                  {room.facilities.slice(0, 5).map((facility, i) => (
                                    <Chip
                                      key={i}
                                      icon={getFacilityIcon(facility)}
                                      label={facility}
                                      size="small"
                                      variant="outlined"
                                      sx={{ height: 20, fontSize: "8px" }}
                                    />
                                  ))}
                                  {room.facilities.length > 5 && (
                                    <Chip label={`+${room.facilities.length - 5}`} size="small" sx={{ height: 20, fontSize: "8px" }} />
                                  )}
                                </Box>
                              )}

                              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 0.5 }}>
                                <Button
                                  variant="contained"
                                  color="error"
                                  size="small"
                                  startIcon={<DeleteIcon sx={{ fontSize: 12 }} />}
                                  onClick={() => deleteRoom(room._id)}
                                  sx={{ borderRadius: 0.5, fontSize: "9px", py: 0.3, bgcolor: "#d32f2f", "&:hover": { bgcolor: "#b71c1c" } }}
                                >
                                  Delete Room
                                </Button>
                              </Box>
                            </Box>
                          </Grid>
                        </Grid>
                      </Box>
                    </motion.div>
                  </Grid>
                );
              })}
            </Grid>
          </AnimatePresence>
        )}
      </Container>

      {/* Add Room Dialog */}
      <AddRoomDialog
        open={roomDialogOpen}
        onClose={() => setRoomDialogOpen(false)}
        hotelId={id}
        onSuccess={() => {
          loadHotel();
          setRoomDialogOpen(false);
        }}
      />
    </Box>
  );
}