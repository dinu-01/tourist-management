// frontend/src/pages/HotelsList.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Stack,
  Rating,
  Paper,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { motion } from "framer-motion";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import HotelIcon from "@mui/icons-material/Hotel";
import WifiIcon from "@mui/icons-material/Wifi";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import PoolIcon from "@mui/icons-material/Pool";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const API_BASE = "http://localhost:5000";

export default function HotelsList() {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterType, setFilterType] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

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

  useEffect(() => {
    loadHotels();
  }, []);

  // reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterCity, filterType, sortBy]);

  const loadHotels = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/hotels/all");
      const hotelsData = Array.isArray(res.data) ? res.data : [];
      setHotels(hotelsData);
    } catch (err) {
      if (err.response?.status === 404) {
        setError("Hotels endpoint not found. Please check backend server.");
      } else if (err.code === "ERR_NETWORK") {
        setError("Cannot connect to server. Please check if backend is running on port 5000.");
      } else {
        setError(err?.response?.data?.message || "Failed to load hotels");
      }
    } finally {
      setLoading(false);
    }
  };

  // Get unique cities and types
  const cities = useMemo(
    () => [...new Set(hotels.map((h) => h.location?.city).filter(Boolean))].sort(),
    [hotels]
  );
  const types = useMemo(
    () => [...new Set(hotels.map((h) => h.hotelType).filter(Boolean))].sort(),
    [hotels]
  );

  const filteredHotels = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return hotels
      .filter((hotel) => {
        const name = hotel.hotelName?.toLowerCase() || "";
        const city = hotel.location?.city?.toLowerCase() || "";
        return name.includes(term) || city.includes(term);
      })
      .filter((hotel) => (!filterCity ? true : hotel.location?.city === filterCity))
      .filter((hotel) => (!filterType ? true : hotel.hotelType === filterType))
      .sort((a, b) => {
        if (sortBy === "name") return (a.hotelName || "").localeCompare(b.hotelName || "");
        if (sortBy === "rating") return (b.starRating || 0) - (a.starRating || 0);
        if (sortBy === "price") {
          const aPrice = a.rooms?.[0]?.pricePerNight || 0;
          const bPrice = b.rooms?.[0]?.pricePerNight || 0;
          return aPrice - bPrice;
        }
        return 0;
      });
  }, [hotels, searchTerm, filterCity, filterType, sortBy]);

  const pageCount = Math.ceil(filteredHotels.length / itemsPerPage);
  const displayedHotels = filteredHotels.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleHotelClick = (hotelId) => {
    navigate(`/hotel-tourist/${hotelId}`);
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

  const isLoggedIn = !!(localStorage.getItem("token") || sessionStorage.getItem("token"));
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", bgcolor: COLORS.light }}>
        <CircularProgress size={48} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.light }}>
      <PublicNavbar />
      <Container maxWidth="xl" sx={{ py: 2 }}>
        {/* Back Button to Tourist Dashboard */}
        <Button
          startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
          onClick={() => navigate("/tourist-dashboard")}
          size="small"
          sx={{
            mb: 1.5,
            fontWeight: 900,
            color: COLORS.dark,
            fontSize: "0.75rem",
            "&:hover": { bgcolor: "rgba(13,71,161,0.08)" },
          }}
        >
          Back to Dashboard
        </Button>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Typography variant="h5" fontWeight={900} gutterBottom sx={{ color: COLORS.dark }}>
            Find Your Perfect Stay
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.muted }}>
            Discover the best hotels across Sri Lanka
          </Typography>
        </motion.div>

        {/* Search and Filters */}
        <Paper
          sx={{
            p: 1.5,
            mb: 2,
            borderRadius: 1,
            background: COLORS.glass,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            mt: 1.5,
          }}
        >
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search hotels or cities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  "& .MuiInputBase-input": { fontSize: "0.75rem" },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: "0.75rem" }}>City</InputLabel>
                <Select
                  value={filterCity}
                  label="City"
                  onChange={(e) => setFilterCity(e.target.value)}
                  sx={{ fontSize: "0.75rem" }}
                >
                  <MenuItem value="" sx={{ fontSize: "0.75rem" }}>All Cities</MenuItem>
                  {cities.map((city) => (
                    <MenuItem key={city} value={city} sx={{ fontSize: "0.75rem" }}>
                      {city}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: "0.75rem" }}>Hotel Type</InputLabel>
                <Select
                  value={filterType}
                  label="Hotel Type"
                  onChange={(e) => setFilterType(e.target.value)}
                  sx={{ fontSize: "0.75rem" }}
                >
                  <MenuItem value="" sx={{ fontSize: "0.75rem" }}>All Types</MenuItem>
                  {types.map((type) => (
                    <MenuItem key={type} value={type} sx={{ fontSize: "0.75rem" }}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: "0.75rem" }}>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={(e) => setSortBy(e.target.value)}
                  sx={{ fontSize: "0.75rem" }}
                >
                  <MenuItem value="name" sx={{ fontSize: "0.75rem" }}>Name</MenuItem>
                  <MenuItem value="rating" sx={{ fontSize: "0.75rem" }}>Rating</MenuItem>
                  <MenuItem value="price" sx={{ fontSize: "0.75rem" }}>Price (Low to High)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Error Message */}
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 1.5, borderRadius: 1 }}
            action={
              <Button color="inherit" size="small" onClick={loadHotels}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Login Prompt */}
        {!isLoggedIn && (
          <Alert
            severity="info"
            sx={{ mb: 1.5, borderRadius: 1 }}
            action={
              <Button color="inherit" size="small" onClick={() => navigate("/login")}>
                Login
              </Button>
            }
          >
            Please login to book hotels and see more details
          </Alert>
        )}

        {/* Results count */}
        <Typography variant="caption" sx={{ mb: 1, display: "block", color: COLORS.muted }}>
          Found {filteredHotels.length} hotels
        </Typography>

        {/* Hotels Grid */}
        {displayedHotels.length === 0 ? (
          <Paper
            sx={{
              p: 2.5,
              textAlign: "center",
              borderRadius: 1,
              background: COLORS.glass,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
            }}
          >
            <HotelIcon sx={{ fontSize: 48, color: "rgba(13,71,161,0.35)", mb: 1 }} />
            <Typography variant="body1" sx={{ color: COLORS.muted }} gutterBottom fontWeight={900}>
              No hotels found
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.muted }}>
              Try adjusting your search or filters
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={1.5}>
            {displayedHotels.map((hotel, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={hotel._id}>
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
                  <Card
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                      borderRadius: 1,
                      overflow: "hidden",
                      background: COLORS.glass,
                      border: `1px solid ${COLORS.border}`,
                      boxShadow: COLORS.shadow,
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                      "&:hover": {
                        transform: "translateY(-2px)",
                        boxShadow: "0 4px 12px rgba(13,71,161,0.1)",
                      },
                    }}
                    onClick={() => handleHotelClick(hotel._id)}
                  >
                    <CardMedia
                      component="img"
                      height="140"
                      image={
                        hotel.profilePicUrl
                          ? `${API_BASE}${hotel.profilePicUrl}`
                          : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=60"
                      }
                      alt={hotel.hotelName}
                      sx={{ objectFit: "cover" }}
                    />

                    <CardContent sx={{ flexGrow: 1, p: 1.2 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={900} sx={{ color: COLORS.text, fontSize: "0.85rem" }}>
                          {hotel.hotelName}
                        </Typography>

                        {hotel.hotelCode && (
                          <Chip
                            label={hotel.hotelCode}
                            size="small"
                            sx={{ bgcolor: COLORS.dark, color: "white", fontWeight: 800, fontSize: "0.6rem", height: 20 }}
                          />
                        )}
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Rating value={hotel.starRating || 0} readOnly size="small" />
                        <Typography variant="caption" sx={{ color: COLORS.muted, fontSize: "0.65rem" }}>
                          {hotel.starRating || 0}★
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <LocationOnIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                        <Typography variant="caption" sx={{ color: COLORS.muted }}>
                          {hotel.location?.city || "N/A"}
                        </Typography>
                      </Box>

                      <Chip 
                        label={hotel.hotelType} 
                        size="small" 
                        variant="outlined" 
                        sx={{ mb: 0.5, height: 20, fontSize: "0.6rem" }} 
                      />

                      {/* Facilities */}
                      {hotel.rooms?.[0]?.facilities?.length > 0 && (
                        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 0.5 }}>
                          {hotel.rooms[0].facilities.slice(0, 3).map((fac, i) => (
                            <Chip
                              key={i}
                              icon={getFacilityIcon(fac)}
                              label={fac}
                              size="small"
                              variant="outlined"
                              sx={{ height: 20, fontSize: "0.6rem" }}
                            />
                          ))}
                          {hotel.rooms[0].facilities.length > 3 && (
                            <Chip label={`+${hotel.rooms[0].facilities.length - 3}`} size="small" sx={{ height: 20, fontSize: "0.6rem" }} />
                          )}
                        </Box>
                      )}

                      <Typography variant="caption" sx={{ mt: 0.5, color: COLORS.muted, display: "block", fontSize: "0.65rem" }}>
                        {(hotel.shortDescription || "").substring(0, 70)}
                        {(hotel.shortDescription || "").length > 70 ? "..." : ""}
                      </Typography>

                      <Divider sx={{ my: 0.8 }} />

                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                        <Box>
                          <Typography variant="caption" sx={{ color: COLORS.muted, fontSize: "0.6rem" }}>
                            Starting from
                          </Typography>
                          <Typography variant="body2" sx={{ color: COLORS.dark, fontWeight: 900, fontSize: "0.85rem" }}>
                            Rs. {hotel.rooms?.[0]?.pricePerNight?.toLocaleString() || "N/A"}
                          </Typography>
                          <Typography variant="caption" sx={{ color: COLORS.muted, fontSize: "0.55rem" }}>
                            /night
                          </Typography>
                        </Box>
                        <Typography variant="caption" sx={{ color: COLORS.muted, fontSize: "0.6rem" }}>
                          {hotel.rooms?.length || 0} rooms
                        </Typography>
                      </Box>
                    </CardContent>

                    <CardActions sx={{ p: 1, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleHotelClick(hotel._id);
                        }}
                        sx={{
                          borderRadius: 1,
                          fontWeight: 900,
                          fontSize: "0.7rem",
                          py: 0.5,
                          bgcolor: COLORS.dark,
                          "&:hover": { bgcolor: COLORS.dark2 },
                        }}
                      >
                        View Details
                      </Button>
                    </CardActions>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Pagination */}
        {pageCount > 1 && (
          <Stack spacing={1.5} sx={{ mt: 2.5, alignItems: "center" }}>
            <Pagination
              count={pageCount}
              page={page}
              onChange={(e, value) => setPage(value)}
              size="small"
              sx={{
                "& .MuiPaginationItem-root": {
                  fontWeight: 800,
                  fontSize: "0.75rem",
                },
              }}
            />
          </Stack>
        )}
      </Container>
      <PublicFooter />
    </Box>
  );
}