// frontend/src/pages/VehicleCentersList.jsx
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
import { motion, AnimatePresence } from "framer-motion";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import StorefrontIcon from "@mui/icons-material/Storefront";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import PinDropIcon from "@mui/icons-material/PinDrop";

const API_BASE = "http://localhost:5000";

export default function VehicleCentersList() {
  // ✅ SAME THEME as dashboard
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

  const navigate = useNavigate();

  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterType, setFilterType] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    loadCenters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterCity, filterType, sortBy]);

  const loadCenters = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/vehicle-centers/all");
      setCenters(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load centers");
    } finally {
      setLoading(false);
    }
  };

  const cities = useMemo(() => {
    const list = centers.map((c) => c.location?.city).filter(Boolean);
    return [...new Set(list)].sort();
  }, [centers]);

  const types = useMemo(() => {
    const list = centers.map((c) => c.centerType).filter(Boolean);
    return [...new Set(list)].sort();
  }, [centers]);

  const filteredCenters = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return centers
      .filter((c) => {
        if (!term) return true;
        return (
          (c.centerName || "").toLowerCase().includes(term) ||
          (c.location?.city || "").toLowerCase().includes(term)
        );
      })
      .filter((c) => (!filterCity ? true : c.location?.city === filterCity))
      .filter((c) => (!filterType ? true : c.centerType === filterType))
      .sort((a, b) => {
        if (sortBy === "name") return (a.centerName || "").localeCompare(b.centerName || "");
        if (sortBy === "vehicles") return (b.vehicles?.length || 0) - (a.vehicles?.length || 0);
        return 0;
      });
  }, [centers, searchTerm, filterCity, filterType, sortBy]);

  const pageCount = Math.ceil(filteredCenters.length / itemsPerPage) || 1;
  const displayedCenters = filteredCenters.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleCenterClick = (centerId) => {
    navigate(`/vehicle-center/${centerId}`);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCity("");
    setFilterType("");
    setSortBy("name");
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: COLORS.bg }}>
        <CircularProgress size={42} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.bg }}>
      <PublicNavbar />
      <Container maxWidth="lg" sx={{ py: 2 }}>
        {/* Back Button */}
        <Box sx={{ mb: 1.5 }}>
          <Button
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            onClick={() => navigate("/tourist-dashboard")}
            sx={{ borderRadius: 0.5, fontSize: "12px", color: COLORS.dark, fontWeight: 600 }}
          >
            Back to Dashboard
          </Button>
        </Box>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
            <Box>
              <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                Vehicle Rental Centers
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                Find the best vehicle rental services across Sri Lanka
              </Typography>
            </Box>

            <Tooltip title="Refresh">
              <IconButton
                onClick={loadCenters}
                size="small"
                sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 0.5, p: 0.5 }}
              >
                <RefreshIcon sx={{ fontSize: 16, color: COLORS.dark }} />
              </IconButton>
            </Tooltip>
          </Box>
        </motion.div>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 0.5, fontSize: "12px" }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Search + Filters */}
        <Paper
          sx={{
            p: 1.5,
            mb: 1.5,
            borderRadius: 0.5,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            bgcolor: COLORS.glass,
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search centers or cities..."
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
                <InputLabel sx={{ fontSize: "0.75rem" }}>Center Type</InputLabel>
                <Select
                  value={filterType}
                  label="Center Type"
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
                  <MenuItem value="vehicles" sx={{ fontSize: "0.75rem" }}>Most Vehicles</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Divider sx={{ my: 1 }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Typography variant="caption" sx={{ color: COLORS.muted, fontWeight: 600 }}>
              Found {filteredCenters.length} centers
            </Typography>

            <Button
              variant="outlined"
              size="small"
              onClick={clearFilters}
              sx={{
                borderRadius: 0.5,
                borderColor: COLORS.dark,
                color: COLORS.dark,
                fontSize: "10px",
                "&:hover": { bgcolor: COLORS.light, borderColor: COLORS.dark2 },
              }}
            >
              Clear Filters
            </Button>
          </Box>
        </Paper>

        {/* Centers Grid */}
        {displayedCenters.length === 0 ? (
          <Paper
            sx={{
              p: 2.5,
              textAlign: "center",
              borderRadius: 0.5,
              border: `1px solid ${COLORS.border}`,
              bgcolor: COLORS.glass,
            }}
          >
            <StorefrontIcon sx={{ fontSize: 48, color: "rgba(13,71,161,0.22)", mb: 1 }} />
            <Typography variant="body2" sx={{ color: COLORS.muted }}>
              No vehicle centers found matching your criteria
            </Typography>
          </Paper>
        ) : (
          <AnimatePresence>
            <Grid container spacing={1.5}>
              {displayedCenters.map((center, index) => {
                const img = center.profilePicUrl
                  ? `${API_BASE}${center.profilePicUrl}`
                  : "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1200&q=80";

                return (
                  <Grid item xs={12} sm={6} md={4} key={center._id}>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        onClick={() => handleCenterClick(center._id)}
                        sx={{
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          cursor: "pointer",
                          borderRadius: 0.5,
                          border: `1px solid ${COLORS.border}`,
                          boxShadow: COLORS.shadow,
                          overflow: "hidden",
                          transition: "transform 0.2s, box-shadow 0.2s",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            boxShadow: "0 6px 18px rgba(13,71,161,0.12)",
                          },
                        }}
                      >
                        <CardMedia
                          component="img"
                          height="140"
                          image={img}
                          alt={center.centerName}
                          sx={{ objectFit: "cover" }}
                        />

                        <CardContent sx={{ flexGrow: 1, p: 1.2 }}>
                          <Typography variant="body2" fontWeight={900} sx={{ color: COLORS.text, fontSize: "0.85rem", mb: 0.5 }}>
                            {center.centerName}
                          </Typography>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              {center.location?.city || "N/A"}
                              {center.location?.country ? `, ${center.location.country}` : ""}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                            <DirectionsCarIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              {center.vehicles?.length || 0} Vehicles Available
                            </Typography>
                          </Box>

                          {center.centerType && (
                            <Chip
                              label={center.centerType}
                              size="small"
                              sx={{ height: 20, fontSize: "0.6rem", bgcolor: COLORS.light, color: COLORS.dark, mb: 0.5 }}
                            />
                          )}

                          {center.contactNumber && (
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                              <PhoneIcon sx={{ fontSize: 10, color: COLORS.muted }} />
                              <Typography variant="caption" sx={{ color: COLORS.muted, fontSize: "0.6rem" }}>
                                {center.contactNumber}
                              </Typography>
                            </Box>
                          )}

                          {center.shortDescription && (
                            <Typography variant="caption" sx={{ mt: 0.5, color: COLORS.muted, display: "block", fontSize: "0.6rem" }}>
                              {center.shortDescription.length > 80
                                ? `${center.shortDescription.substring(0, 80)}...`
                                : center.shortDescription}
                            </Typography>
                          )}
                        </CardContent>

                        <CardActions sx={{ p: 1, pt: 0 }}>
                          <Button
                            fullWidth
                            variant="contained"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCenterClick(center._id);
                            }}
                            sx={{
                              borderRadius: 0.5,
                              fontSize: "0.7rem",
                              py: 0.6,
                              bgcolor: COLORS.dark,
                              "&:hover": { bgcolor: COLORS.dark2 },
                            }}
                          >
                            View Center
                          </Button>
                        </CardActions>
                      </Card>
                    </motion.div>
                  </Grid>
                );
              })}
            </Grid>
          </AnimatePresence>
        )}

        {/* Pagination */}
        {pageCount > 1 && (
          <Stack spacing={1.5} sx={{ mt: 2.5, alignItems: "center" }}>
            <Pagination
              count={pageCount}
              page={page}
              onChange={(e, v) => setPage(v)}
              size="small"
              sx={{
                "& .MuiPaginationItem-root": {
                  fontWeight: 600,
                  fontSize: "0.75rem",
                },
                "& .MuiPaginationItem-root.Mui-selected": {
                  bgcolor: COLORS.dark,
                  color: "#fff",
                  "&:hover": { bgcolor: COLORS.dark2 },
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