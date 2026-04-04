// frontend/src/pages/VehicleList.jsx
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
  Paper,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { motion } from "framer-motion";

import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import SettingsIcon from "@mui/icons-material/Settings";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import RefreshIcon from "@mui/icons-material/Refresh";

const API_BASE = "http://localhost:5000";

export default function VehicleList() {
  // ✅ SAME THEME (Dark Blue + White)
  const COLORS = {
    dark: "#0D47A1",
    darkHover: "#08306b",
    primary: "#1565C0",
    lightBg: "#E3F2FD",
    white: "#FFFFFF",
    border: "rgba(13,71,161,0.18)",
    textMuted: "rgba(13,71,161,0.75)",
    shadow: "0 10px 30px rgba(13,71,161,0.12)",
  };

  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterTransmission, setFilterTransmission] = useState("");
  const [sortBy, setSortBy] = useState("price");

  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    loadVehicles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterType, filterTransmission, sortBy]);

  const loadVehicles = async () => {
    setLoading(true);
    setError("");
    try {
      // Public endpoint: vehicle centers + vehicles
      const res = await api.get("/vehicle-centers/all");
      const centersData = Array.isArray(res.data) ? res.data : [];

      const allVehicles = [];
      centersData.forEach((center) => {
        if (Array.isArray(center.vehicles) && center.vehicles.length > 0) {
          center.vehicles.forEach((vehicle) => {
            allVehicles.push({
              ...vehicle,
              centerId: center._id,
              centerName: center.centerName,
              centerCity: center.location?.city,
              centerCountry: center.location?.country,
            });
          });
        }
      });

      setVehicles(allVehicles);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  };

  // Filter lists
  const vehicleTypes = useMemo(
    () => [...new Set(vehicles.map((v) => v.vehicleType).filter(Boolean))].sort(),
    [vehicles]
  );

  const transmissions = useMemo(
    () => [...new Set(vehicles.map((v) => v.transmission).filter(Boolean))].sort(),
    [vehicles]
  );

  // Filter + sort
  const filteredVehicles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return vehicles
      .filter((v) => {
        if (!term) return true;
        return (
          (v.vehicleName || "").toLowerCase().includes(term) ||
          (v.centerName || "").toLowerCase().includes(term) ||
          (v.centerCity || "").toLowerCase().includes(term)
        );
      })
      .filter((v) => (!filterType ? true : v.vehicleType === filterType))
      .filter((v) => (!filterTransmission ? true : v.transmission === filterTransmission))
      .sort((a, b) => {
        if (sortBy === "price") return (a.pricePerDay || 0) - (b.pricePerDay || 0);
        if (sortBy === "priceDesc") return (b.pricePerDay || 0) - (a.pricePerDay || 0);
        if (sortBy === "name") return (a.vehicleName || "").localeCompare(b.vehicleName || "");
        return 0;
      });
  }, [vehicles, searchTerm, filterType, filterTransmission, sortBy]);

  const pageCount = Math.ceil(filteredVehicles.length / itemsPerPage) || 1;
  const displayedVehicles = filteredVehicles.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleVehicleClick = (centerId, vehicleId) => {
    navigate(`/vehicle-details/${centerId}/${vehicleId}`);
  };

  const isLoggedIn = !!(localStorage.getItem("token") || sessionStorage.getItem("token"));

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        py: 4,
        minHeight: "100vh",
        background: `linear-gradient(120deg, ${COLORS.lightBg}, ${COLORS.white})`,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
            <Box>
              <Typography variant="h3" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>
                Find Your Perfect Vehicle
              </Typography>
              <Typography variant="h6" sx={{ color: COLORS.textMuted }}>
                Rent cars, vans, bikes across Sri Lanka
              </Typography>
            </Box>

            <Tooltip title="Refresh">
              <IconButton
                onClick={loadVehicles}
                sx={{
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  boxShadow: "0 6px 18px rgba(13,71,161,0.10)",
                  "&:hover": { bgcolor: COLORS.lightBg },
                }}
              >
                <RefreshIcon sx={{ color: COLORS.dark }} />
              </IconButton>
            </Tooltip>
          </Box>
        </motion.div>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Login Prompt */}
        {!isLoggedIn && (
          <Alert
            severity="info"
            sx={{
              mb: 2,
              borderRadius: 3,
              border: `1px solid ${COLORS.border}`,
              bgcolor: COLORS.white,
            }}
            action={
              <Button color="inherit" size="small" onClick={() => navigate("/login")} sx={{ fontWeight: 900 }}>
                Login
              </Button>
            }
          >
            Please login to book vehicles
          </Alert>
        )}

        {/* Search + Filters */}
        <Paper
          sx={{
            p: 3,
            mb: 3,
            bgcolor: COLORS.white,
            borderRadius: 4,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search vehicles or centers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: COLORS.dark }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark },
                  "& .MuiInputLabel-root.Mui-focused": { color: COLORS.dark },
                }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel sx={{ "&.Mui-focused": { color: COLORS.dark } }}>Vehicle Type</InputLabel>
                <Select
                  value={filterType}
                  label="Vehicle Type"
                  onChange={(e) => setFilterType(e.target.value)}
                  sx={{ "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: COLORS.dark } }}
                >
                  <MenuItem value="">All Types</MenuItem>
                  {vehicleTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel sx={{ "&.Mui-focused": { color: COLORS.dark } }}>Transmission</InputLabel>
                <Select
                  value={filterTransmission}
                  label="Transmission"
                  onChange={(e) => setFilterTransmission(e.target.value)}
                  sx={{ "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: COLORS.dark } }}
                >
                  <MenuItem value="">All</MenuItem>
                  {/* Keep both fixed options + also show real values if backend sends other values */}
                  <MenuItem value="Auto">Automatic</MenuItem>
                  <MenuItem value="Manual">Manual</MenuItem>
                  {transmissions
                    .filter((t) => t !== "Auto" && t !== "Manual")
                    .map((t) => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel sx={{ "&.Mui-focused": { color: COLORS.dark } }}>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={(e) => setSortBy(e.target.value)}
                  sx={{ "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: COLORS.dark } }}
                >
                  <MenuItem value="price">Price: Low to High</MenuItem>
                  <MenuItem value="priceDesc">Price: High to Low</MenuItem>
                  <MenuItem value="name">Name</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          {/* Results count + clear */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 800 }}>
              Found {filteredVehicles.length} vehicles
            </Typography>

            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setSearchTerm("");
                setFilterType("");
                setFilterTransmission("");
                setSortBy("price");
              }}
              sx={{
                borderColor: COLORS.dark,
                color: COLORS.dark,
                fontWeight: 900,
                "&:hover": { bgcolor: COLORS.lightBg, borderColor: COLORS.darkHover },
              }}
            >
              Clear Filters
            </Button>
          </Box>
        </Paper>

        {/* Vehicles Grid */}
        {displayedVehicles.length === 0 ? (
          <Paper
            sx={{
              p: 5,
              textAlign: "center",
              bgcolor: COLORS.white,
              borderRadius: 4,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
            }}
          >
            <DirectionsCarIcon sx={{ fontSize: 60, color: "rgba(13,71,161,0.25)", mb: 2 }} />
            <Typography variant="h6" sx={{ color: COLORS.textMuted, fontWeight: 900 }}>
              No vehicles found matching your criteria
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {displayedVehicles.map((vehicle, index) => {
              const image = vehicle.images?.[0]
                ? `${API_BASE}${vehicle.images[0]}`
                : "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80";

              return (
                <Grid item xs={12} sm={6} md={4} key={`${vehicle.centerId}-${vehicle._id}-${index}`}>
                  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
                    <Card
                      onClick={() => handleVehicleClick(vehicle.centerId, vehicle._id)}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        cursor: "pointer",
                        borderRadius: 4,
                        border: `1px solid ${COLORS.border}`,
                        boxShadow: COLORS.shadow,
                        overflow: "hidden",
                        transition: "transform 0.25s, box-shadow 0.25s",
                        "&:hover": {
                          transform: "translateY(-8px)",
                          boxShadow: "0 18px 40px rgba(13,71,161,0.18)",
                        },
                      }}
                    >
                      <CardMedia component="img" height="200" image={image} alt={vehicle.vehicleName} sx={{ objectFit: "cover" }} />

                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>
                          {vehicle.vehicleName}
                        </Typography>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                          <DirectionsCarIcon fontSize="small" sx={{ color: COLORS.dark }} />
                          <Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 700 }}>
                            {vehicle.vehicleType || "N/A"}
                          </Typography>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                          <LocationOnIcon fontSize="small" sx={{ color: COLORS.dark }} />
                          <Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 700 }}>
                            {vehicle.centerCity || "N/A"} • {vehicle.centerName || "Center"}
                          </Typography>
                        </Box>

                        <Box sx={{ display: "flex", gap: 0.8, flexWrap: "wrap", mb: 1 }}>
                          {vehicle.transmission && (
                            <Chip
                              size="small"
                              icon={<SettingsIcon />}
                              label={vehicle.transmission}
                              sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900 }}
                            />
                          )}
                          {vehicle.fuelType && (
                            <Chip
                              size="small"
                              icon={<LocalGasStationIcon />}
                              label={vehicle.fuelType}
                              sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900 }}
                            />
                          )}
                          <Chip
                            size="small"
                            label={`${vehicle.availableCount || 0} available`}
                            sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900 }}
                          />
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mt: 1 }}>
                          <AttachMoneyIcon sx={{ color: COLORS.dark }} />
                          <Typography variant="h5" sx={{ color: COLORS.dark }} fontWeight={900}>
                            {vehicle.pricePerDay?.toLocaleString() || "0"}
                          </Typography>
                          <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                            /day
                          </Typography>
                        </Box>
                      </CardContent>

                      <CardActions sx={{ p: 2, pt: 0 }}>
                        <Button
                          fullWidth
                          variant="contained"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVehicleClick(vehicle.centerId, vehicle._id);
                          }}
                          sx={{
                            borderRadius: 3,
                            bgcolor: COLORS.dark,
                            fontWeight: 900,
                            py: 1.1,
                            "&:hover": { bgcolor: COLORS.darkHover },
                          }}
                        >
                          View Details
                        </Button>
                      </CardActions>
                    </Card>
                  </motion.div>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* Pagination */}
        {pageCount > 1 && (
          <Stack spacing={2} sx={{ mt: 4, alignItems: "center" }}>
            <Pagination
              count={pageCount}
              page={page}
              onChange={(e, value) => setPage(value)}
              size="large"
              sx={{
                "& .MuiPaginationItem-root": { fontWeight: 900 },
                "& .MuiPaginationItem-root.Mui-selected": {
                  bgcolor: COLORS.dark,
                  color: "#fff",
                  "&:hover": { bgcolor: COLORS.darkHover },
                },
              }}
            />
          </Stack>
        )}
      </Container>
    </Box>
  );
}