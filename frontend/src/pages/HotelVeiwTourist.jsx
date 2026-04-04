import { useEffect, useState } from "react";
import {
  Box,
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
  Badge,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { api, setAuthToken } from "../services/api";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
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
import BookOnlineIcon from "@mui/icons-material/BookOnline";

const API_BASE = "http://localhost:5000";

export default function HotelView() {
  const { id } = useParams();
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
  };

  const [loading, setLoading] = useState(true);
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
    if (token) setAuthToken(token);

    if (id) loadHotel();
    else {
      setError("Hotel ID is missing");
      setLoading(false);
    }
  }, [id]);

  const loadHotel = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get(`/hotels/public/${id}`);
      if (res.data) setHotel(res.data);
      else setError("Hotel data is empty");
    } catch (err) {
      if (err.response) {
        if (err.response.status === 404) setError("Hotel not found");
        else if (err.response.status === 403) setError("You don't have permission to view this hotel");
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

  const handleBookRoom = (room) => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=/hotel-tourist/${id}`);
      return;
    }
    navigate(`/booking/${id}?room=${room._id}`);
  };

  const getFacilityIcon = (facility) => {
    const lower = String(facility || "").toLowerCase();
    if (lower.includes("wifi")) return <WifiIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("ac") || lower.includes("air")) return <AcUnitIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("park")) return <LocalParkingIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("rest")) return <RestaurantIcon sx={{ fontSize: 12 }} />;
    if (lower.includes("pool")) return <PoolIcon sx={{ fontSize: 12 }} />;
    return null;
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#f5f5f5",
          p: 2,
        }}
      >
        <CircularProgress size={42} thickness={4} sx={{ color: COLORS.dark, mb: 1.2 }} />
        <Typography sx={{ color: COLORS.muted, fontSize: "13px", fontWeight: 600 }}>
          Loading hotel details...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          p: 2,
          bgcolor: "#f5f5f5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          sx={{
            p: 2,
            borderRadius: 1,
            maxWidth: 400,
            width: "100%",
            textAlign: "center",
            bgcolor: COLORS.glass,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
          }}
        >
          <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>
            {error}
          </Alert>

          <Box sx={{ display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap" }}>
            <Button
              variant="contained"
              onClick={loadHotel}
              startIcon={<RefreshIcon />}
              sx={{
                borderRadius: 1,
                fontWeight: 600,
                bgcolor: COLORS.dark,
                "&:hover": { bgcolor: COLORS.dark2 },
                fontSize: "12px",
              }}
            >
              Try Again
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/hotels")}
              startIcon={<ArrowBackIcon />}
              sx={{
                borderRadius: 1,
                fontWeight: 600,
                borderColor: COLORS.dark,
                color: COLORS.dark,
                fontSize: "12px",
              }}
            >
              Back
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  if (!hotel) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          p: 2,
          bgcolor: "#f5f5f5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          sx={{
            p: 2,
            borderRadius: 1,
            maxWidth: 400,
            width: "100%",
            textAlign: "center",
            bgcolor: COLORS.glass,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
          }}
        >
          <HotelIcon sx={{ fontSize: 40, color: "rgba(13,71,161,0.35)", mb: 1 }} />
          <Typography sx={{ fontSize: "18px", fontWeight: 700, color: COLORS.text, mb: 0.5 }}>
            Hotel Not Found
          </Typography>
          <Typography sx={{ color: COLORS.muted, mb: 1.5, fontSize: "12px" }}>
            The hotel you're looking for doesn't exist.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/hotels")}
            startIcon={<ArrowBackIcon />}
            sx={{
              borderRadius: 1,
              fontWeight: 600,
              bgcolor: COLORS.dark,
              "&:hover": { bgcolor: COLORS.dark2 },
              fontSize: "12px",
            }}
          >
            Browse Hotels
          </Button>
        </Paper>
      </Box>
    );
  }

  const hotelImage = hotel.profilePicUrl
    ? `${API_BASE}${hotel.profilePicUrl}`
    : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";

  const totalAvailableRooms =
    hotel.rooms?.reduce((acc, r) => acc + (r.availableRoomCount || 0), 0) || 0;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: 1.5,
        bgcolor: "#f5f5f5",
      }}
    >
      <Paper
        component={motion.div}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{
          p: 1.5,
          borderRadius: 1,
          maxWidth: 1000,
          mx: "auto",
          bgcolor: COLORS.glass,
          border: `1px solid ${COLORS.border}`,
          boxShadow: COLORS.shadow,
        }}
      >
        {/* Header Section */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            mb: 1.2,
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: "20px", fontWeight: 700, color: COLORS.dark }}>
              {hotel.hotelName}
            </Typography>

            <Box sx={{ display: "flex", gap: 0.5, mt: 0.5, flexWrap: "wrap" }}>
              <Chip label={hotel.hotelType} size="small" sx={{ height: 22, fontSize: "10px" }} variant="outlined" />
              <Chip
                icon={<StarIcon sx={{ fontSize: 12 }} />}
                label={`${hotel.starRating || 0} Star`}
                size="small"
                sx={{ height: 22, fontSize: "10px", borderColor: "rgba(255,193,7,0.6)", color: "#b45309", bgcolor: "rgba(255,193,7,0.12)" }}
                variant="outlined"
              />
              <Chip
                label={`Rooms: ${totalAvailableRooms}`}
                size="small"
                sx={{ height: 22, fontSize: "10px", bgcolor: "rgba(25,118,210,0.12)", color: COLORS.dark }}
                variant="outlined"
              />
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 0.5 }}>
            <IconButton onClick={() => navigate("/hotels")} size="small" sx={{ border: `1px solid ${COLORS.border}`, p: 0.5, borderRadius: 0.5 }}>
              <ArrowBackIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <IconButton onClick={loadHotel} size="small" sx={{ border: `1px solid ${COLORS.border}`, p: 0.5, borderRadius: 0.5 }}>
              <RefreshIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Box>

        <Divider sx={{ mb: 1.2 }} />

        {/* Hotel Info Grid */}
        <Grid container spacing={1.2}>
          <Grid item xs={12} md={5}>
            <Box sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, overflow: "hidden", bgcolor: "#fafafa" }}>
              <img
                src={hotelImage}
                alt={hotel.hotelName}
                style={{ width: "100%", height: 140, objectFit: "cover" }}
              />
            </Box>

            <Box sx={{ mt: 1, p: 1, border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: "#fafafa" }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 600, mb: 0.5 }}>Contact</Typography>
              <Stack spacing={0.3}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <PhoneIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                  <Typography sx={{ fontSize: "11px" }}>{hotel.contactNumber || "N/A"}</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <EmailIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                  <Typography sx={{ fontSize: "11px" }}>{hotel.emailAddress || "N/A"}</Typography>
                </Box>
              </Stack>
            </Box>
          </Grid>

          <Grid item xs={12} md={7}>
            <Box sx={{ p: 1, border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: "#fafafa", mb: 1 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 600, mb: 0.3 }}>Description</Typography>
              <Typography sx={{ fontSize: "11px", lineHeight: 1.4, color: COLORS.muted }}>
                {hotel.shortDescription || "No description available"}
              </Typography>
            </Box>

            <Box sx={{ p: 1, border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: "#fafafa" }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 600, mb: 0.5 }}>Location</Typography>
              <Grid container spacing={0.5}>
                <Grid item xs={6}>
                  <Typography sx={{ fontSize: "10px" }}><strong>City:</strong> {hotel.location?.city || "N/A"}</Typography>
                  <Typography sx={{ fontSize: "10px", mt: 0.2 }}><strong>Country:</strong> {hotel.location?.country || "Sri Lanka"}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography sx={{ fontSize: "10px", color: COLORS.muted }}><strong>Address:</strong> {hotel.location?.fullAddress?.slice(0, 50) || "N/A"}</Typography>
                </Grid>
              </Grid>
            </Box>
          </Grid>
        </Grid>

        {/* Rooms Section */}
        <Box sx={{ mt: 1.5 }}>
          <Typography sx={{ fontSize: "16px", fontWeight: 700, color: COLORS.dark, mb: 1 }}>
            Rooms ({hotel.rooms?.length || 0})
          </Typography>

          {!hotel.rooms || hotel.rooms.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 0.5, py: 0, fontSize: "11px" }}>
              No rooms available.
            </Alert>
          ) : (
            <Grid container spacing={1}>
              {hotel.rooms.map((room) => (
                <Grid item xs={12} key={room._id}>
                  <Box sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, bgcolor: "#fafafa" }}>
                    <Grid container>
                      <Grid item xs={12} sm={3}>
                        <img
                          src={room.images?.[0] ? `${API_BASE}${room.images[0]}` : "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80"}
                          alt={room.roomType}
                          style={{ width: "100%", height: 100, objectFit: "cover" }}
                        />
                      </Grid>

                      <Grid item xs={12} sm={9}>
                        <Box sx={{ p: 1 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                            <Typography sx={{ fontSize: "13px", fontWeight: 600, color: COLORS.text }}>
                              {room.roomType} • {room.acType}
                            </Typography>
                            <Chip
                              label={`Rs.${Number(room.pricePerNight || 0).toLocaleString()}`}
                              size="small"
                              sx={{ height: 22, fontSize: "10px", fontWeight: 600, bgcolor: COLORS.dark, color: "white", borderRadius: 0.5 }}
                            />
                          </Box>

                          <Box sx={{ display: "flex", gap: 1, mb: 0.5 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
                              <PeopleIcon sx={{ fontSize: 11 }} />
                              <Typography sx={{ fontSize: "10px" }}>Max {room.maxGuests}</Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.3 }}>
                              <HotelIcon sx={{ fontSize: 11 }} />
                              <Typography sx={{ fontSize: "10px" }}>{room.availableRoomCount || 0} avail</Typography>
                            </Box>
                          </Box>

                          {room.facilities?.length > 0 && (
                            <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 0.5 }}>
                              {room.facilities.slice(0, 3).map((facility, i) => (
                                <Chip
                                  key={i}
                                  icon={getFacilityIcon(facility)}
                                  label={facility}
                                  size="small"
                                  sx={{ height: 20, fontSize: "9px", borderRadius: 0.5 }}
                                  variant="outlined"
                                />
                              ))}
                              {room.facilities.length > 3 && (
                                <Chip label={`+${room.facilities.length - 3}`} size="small" sx={{ height: 20, fontSize: "9px", borderRadius: 0.5 }} />
                              )}
                            </Box>
                          )}

                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<BookOnlineIcon sx={{ fontSize: 12 }} />}
                            onClick={() => handleBookRoom(room)}
                            disabled={(room.availableRoomCount || 0) === 0}
                            sx={{ mt: 0.5, borderRadius: 0.5, fontSize: "10px", py: 0.3, px: 1.5, bgcolor: COLORS.dark }}
                          >
                            {(room.availableRoomCount || 0) === 0 ? "Sold Out" : "Book"}
                          </Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {!isLoggedIn && (
          <Alert severity="info" sx={{ mt: 1.2, borderRadius: 0.5, py: 0, fontSize: "11px" }} action={
            <Button color="inherit" size="small" onClick={() => navigate("/login")} sx={{ fontSize: "10px" }}>
              Login
            </Button>
          }>
            Please login to book rooms
          </Alert>
        )}
      </Paper>
    </Box>
  );
}