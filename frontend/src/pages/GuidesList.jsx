// frontend/src/pages/GuidesList.jsx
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
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";

import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LanguageIcon from "@mui/icons-material/Language";
import StarIcon from "@mui/icons-material/Star";
import RefreshIcon from "@mui/icons-material/Refresh";
import BadgeIcon from "@mui/icons-material/Badge";

const API_BASE = "http://localhost:5000";

export default function GuidesList() {
  const COLORS = {
    dark: "#0D47A1",
    darkHover: "#08306b",
    primary: "#1565C0",
    lightBg: "#E3F2FD",
    white: "#FFFFFF",
    border: "rgba(13,71,161,0.12)",
    textMuted: "rgba(13,71,161,0.7)",
    shadow: "0 2px 8px rgba(0,0,0,0.06)",
  };

  const navigate = useNavigate();
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterLanguage, setFilterLanguage] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    loadGuides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterCity, filterLanguage, sortBy]);

  const loadGuides = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/guides/all");
      setGuides(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load guides");
    } finally {
      setLoading(false);
    }
  };

  const normalizeLanguages = (langs) => {
    if (!langs) return [];
    if (Array.isArray(langs) && typeof langs[0] === "string") return langs;

    if (Array.isArray(langs)) {
      return langs
        .map((x) => {
          if (typeof x === "string") return x;
          if (typeof x === "object") return Object.values(x)[0] || "";
          return "";
        })
        .filter(Boolean);
    }
    return [];
  };

  const cities = useMemo(
    () => [...new Set(guides.map((g) => g.city).filter(Boolean))].sort(),
    [guides]
  );

  const languages = useMemo(() => {
    const all = guides.flatMap((g) => normalizeLanguages(g.languages));
    return [...new Set(all)].filter(Boolean).sort();
  }, [guides]);

  const filteredGuides = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return guides
      .map((g) => ({ ...g, languages: normalizeLanguages(g.languages) }))
      .filter((g) => {
        if (!term) return true;
        return (
          (g.displayName || "").toLowerCase().includes(term) ||
          (g.city || "").toLowerCase().includes(term)
        );
      })
      .filter((g) => (!filterCity ? true : g.city === filterCity))
      .filter((g) => (!filterLanguage ? true : g.languages?.includes(filterLanguage)))
      .sort((a, b) => {
        if (sortBy === "name") return (a.displayName || "").localeCompare(b.displayName || "");
        if (sortBy === "experience") return (b.experienceYears || 0) - (a.experienceYears || 0);
        return 0;
      });
  }, [guides, searchTerm, filterCity, filterLanguage, sortBy]);

  const pageCount = Math.ceil(filteredGuides.length / itemsPerPage) || 1;
  const displayedGuides = filteredGuides.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleGuideClick = (guideId) => navigate(`/guide-details/${guideId}`);

  const isLoggedIn = !!(localStorage.getItem("token") || sessionStorage.getItem("token"));

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.lightBg }}>
      <PublicNavbar />
      <Container maxWidth="xl" sx={{ py: 2.5 }}>
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
            <Box>
              <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                Find Your Perfect Guide
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                Discover experienced local guides across Sri Lanka
              </Typography>
            </Box>

            <Tooltip title="Refresh">
              <IconButton
                onClick={loadGuides}
                size="small"
                sx={{
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 1,
                  "&:hover": { bgcolor: COLORS.lightBg },
                }}
              >
                <RefreshIcon sx={{ color: COLORS.dark, fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </motion.div>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Login Prompt */}
        {!isLoggedIn && (
          <Alert
            severity="info"
            sx={{
              mb: 1.5,
              borderRadius: 1,
              border: `1px solid ${COLORS.border}`,
              bgcolor: COLORS.white,
              fontSize: "0.75rem",
              py: 0,
            }}
            action={
              <Button color="inherit" size="small" onClick={() => navigate("/login")} sx={{ fontWeight: 900, fontSize: "0.7rem" }}>
                Login
              </Button>
            }
          >
            Please login to book guides
          </Alert>
        )}

        {/* Search + Filters */}
        <Paper
          sx={{
            p: 1.5,
            mb: 2,
            bgcolor: COLORS.white,
            borderRadius: 1,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search guides or cities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root.Mui-focused fieldset": { borderColor: COLORS.dark },
                }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>City</InputLabel>
                <Select
                  value={filterCity}
                  label="City"
                  onChange={(e) => setFilterCity(e.target.value)}
                >
                  <MenuItem value="">All Cities</MenuItem>
                  {cities.map((city) => (
                    <MenuItem key={city} value={city}>
                      {city}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Language</InputLabel>
                <Select
                  value={filterLanguage}
                  label="Language"
                  onChange={(e) => setFilterLanguage(e.target.value)}
                >
                  <MenuItem value="">All Languages</MenuItem>
                  {languages.map((lang) => (
                    <MenuItem key={lang} value={lang}>
                      {lang}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <MenuItem value="name">Name</MenuItem>
                  <MenuItem value="experience">Experience</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Divider sx={{ my: 1.5 }} />

          {/* Results count */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
            <Typography variant="caption" sx={{ color: COLORS.textMuted, fontWeight: 800 }}>
              Found {filteredGuides.length} guides
            </Typography>

            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setSearchTerm("");
                setFilterCity("");
                setFilterLanguage("");
                setSortBy("name");
              }}
              sx={{
                borderRadius: 1,
                borderColor: COLORS.dark,
                color: COLORS.dark,
                fontWeight: 900,
                fontSize: "0.7rem",
                py: 0.3,
                "&:hover": { bgcolor: COLORS.lightBg },
              }}
            >
              Clear Filters
            </Button>
          </Box>
        </Paper>

        {/* Grid */}
        {displayedGuides.length === 0 ? (
          <Paper
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: COLORS.white,
              borderRadius: 1,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
            }}
          >
            <Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 900 }}>
              No guides found matching your criteria
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={1.5}>
            {displayedGuides.map((guide, index) => {
              const img = guide.profilePicUrl
                ? `${API_BASE}${guide.profilePicUrl}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    guide.displayName || "Guide"
                  )}&background=0D47A1&color=fff&size=200`;

              return (
                <Grid item xs={12} sm={6} md={4} lg={3} key={guide._id}>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
                    <Card
                      onClick={() => handleGuideClick(guide._id)}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        cursor: "pointer",
                        borderRadius: 1,
                        border: `1px solid ${COLORS.border}`,
                        boxShadow: COLORS.shadow,
                        overflow: "hidden",
                        transition: "transform 0.2s, box-shadow 0.2s",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 4px 12px rgba(13,71,161,0.12)",
                        },
                      }}
                    >
                      <CardMedia 
                        component="img" 
                        height="140" 
                        image={img} 
                        alt={guide.displayName} 
                        sx={{ objectFit: "cover" }} 
                      />

                      <CardContent sx={{ p: 1, pb: 0.5 }}>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.5 }}>
                          <Typography variant="body1" fontWeight={900} sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                            {guide.displayName}
                          </Typography>
                          <Chip
                            icon={<BadgeIcon sx={{ fontSize: 12 }} />}
                            label={`${guide.experienceYears || 0}y`}
                            size="small"
                            sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900, height: 22, fontSize: "0.7rem" }}
                          />
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                          <LocationOnIcon sx={{ fontSize: 12, color: COLORS.dark }} />
                          <Typography variant="caption" sx={{ color: COLORS.textMuted, fontWeight: 600 }}>
                            {guide.city || "N/A"}
                          </Typography>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.3 }}>
                          <StarIcon sx={{ fontSize: 12, color: COLORS.dark }} />
                          <Typography variant="caption" sx={{ color: COLORS.textMuted, fontWeight: 600 }}>
                            {guide.experienceYears || 0} years exp
                          </Typography>
                        </Box>

                        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mt: 0.8 }}>
                          {(guide.languages || []).slice(0, 2).map((lang, i) => (
                            <Chip
                              key={i}
                              icon={<LanguageIcon sx={{ fontSize: 12 }} />}
                              label={lang}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: COLORS.dark,
                                color: COLORS.dark,
                                fontWeight: 700,
                                fontSize: "0.65rem",
                                height: 22,
                              }}
                            />
                          ))}
                          {(guide.languages || []).length > 2 && (
                            <Chip
                              label={`+${guide.languages.length - 2}`}
                              size="small"
                              sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900, height: 22, fontSize: "0.65rem" }}
                            />
                          )}
                        </Box>

                        {guide.shortDescription && (
                          <Typography variant="caption" sx={{ mt: 0.8, color: COLORS.textMuted, display: "block", fontSize: "0.7rem" }}>
                            {guide.shortDescription.length > 60
                              ? `${guide.shortDescription.substring(0, 60)}...`
                              : guide.shortDescription}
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
                            handleGuideClick(guide._id);
                          }}
                          sx={{
                            borderRadius: 1,
                            bgcolor: COLORS.dark,
                            fontWeight: 900,
                            fontSize: "0.7rem",
                            py: 0.5,
                            "&:hover": { bgcolor: COLORS.darkHover },
                          }}
                        >
                          View Profile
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
          <Stack spacing={1.5} sx={{ mt: 2.5, alignItems: "center" }}>
            <Pagination
              count={pageCount}
              page={page}
              onChange={(e, value) => setPage(value)}
              size="small"
              sx={{
                "& .MuiPaginationItem-root": { fontWeight: 900, fontSize: "0.75rem" },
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
      <PublicFooter />
    </Box>
  );
}