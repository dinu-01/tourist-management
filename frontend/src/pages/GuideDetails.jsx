// frontend/src/pages/GuideDetails.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  Button,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  IconButton,
  Tooltip,
  Stack,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { motion } from "framer-motion";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LanguageIcon from "@mui/icons-material/Language";
import StarIcon from "@mui/icons-material/Star";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import RefreshIcon from "@mui/icons-material/Refresh";

const API_BASE = "http://localhost:5000";

export default function GuideDetails() {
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

  const { id } = useParams();
  const navigate = useNavigate();

  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (id) loadGuide();
    else {
      setError("Invalid guide ID");
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const formatLanguages = (languages) => {
    if (!languages) return [];

    if (Array.isArray(languages) && typeof languages[0] === "string") return languages;

    if (Array.isArray(languages)) {
      return languages
        .map((lang) => {
          if (typeof lang === "string") return lang;
          if (typeof lang === "object") return Object.values(lang)[0] || "";
          return "";
        })
        .filter(Boolean);
    }

    return [];
  };

  const loadGuide = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/guides/public/${id}`);

      if (res.data) {
        const formattedGuide = {
          ...res.data,
          languages: formatLanguages(res.data.languages),
        };
        setGuide(formattedGuide);
      } else {
        setError("Guide data is empty");
      }
    } catch (err) {
      if (err.response?.status === 404) setError("Guide not found");
      else if (err.response?.status === 403) setError("You don't have permission to view this guide");
      else if (err.code === "ERR_NETWORK")
        setError("Cannot connect to server. Make sure backend is running on port 5000");
      else setError(err?.response?.data?.message || "Failed to load guide details");
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    navigate(`/book-guide/${guide._id}`);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2 }}>
        <Paper
          sx={{
            p: 3,
            maxWidth: 450,
            textAlign: "center",
            borderRadius: 1,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            bgcolor: COLORS.white,
          }}
        >
          <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>
            {error}
          </Alert>

          <Stack direction="row" spacing={1} justifyContent="center">
            <Button
              variant="contained"
              onClick={loadGuide}
              startIcon={<RefreshIcon />}
              size="small"
              sx={{ borderRadius: 1, bgcolor: COLORS.dark, fontWeight: 900, "&:hover": { bgcolor: COLORS.darkHover } }}
            >
              Try Again
            </Button>

            <Button
              variant="outlined"
              onClick={() => navigate("/guides")}
              startIcon={<ArrowBackIcon />}
              size="small"
              sx={{
                borderRadius: 1,
                borderColor: COLORS.dark,
                color: COLORS.dark,
                fontWeight: 900,
                "&:hover": { bgcolor: COLORS.lightBg },
              }}
            >
              Back to Guides
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  if (!guide) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Paper
          sx={{
            p: 3,
            textAlign: "center",
            borderRadius: 1,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            bgcolor: COLORS.white,
          }}
        >
          <Typography variant="h6" sx={{ color: COLORS.dark }} fontWeight={900} gutterBottom>
            Guide not found
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/guides")}
            size="small"
            sx={{ mt: 1, borderRadius: 1, bgcolor: COLORS.dark, fontWeight: 900 }}
          >
            Browse Guides
          </Button>
        </Paper>
      </Box>
    );
  }

  const guideImage = guide.profilePicUrl
    ? `${API_BASE}${guide.profilePicUrl}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
        guide.displayName || "Guide"
      )}&background=0D47A1&color=fff&size=300`;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: 3,
        bgcolor: COLORS.lightBg,
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2 } }}>
        {/* Header row */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/guides")}
            size="small"
            sx={{
              fontWeight: 900,
              color: COLORS.dark,
              borderRadius: 1,
              "&:hover": { bgcolor: "rgba(13,71,161,0.08)" },
            }}
          >
            Back to Guides
          </Button>

          <Tooltip title="Refresh">
            <IconButton
              onClick={loadGuide}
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

        {/* Main profile card */}
        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 1,
            border: `1px solid ${COLORS.border}`,
            boxShadow: COLORS.shadow,
            bgcolor: COLORS.white,
          }}
        >
          <Grid container spacing={3}>
            {/* Image */}
            <Grid item xs={12} md={3.5}>
              <Card
                sx={{
                  borderRadius: 1,
                  overflow: "hidden",
                  border: `1px solid ${COLORS.border}`,
                }}
              >
                <CardMedia 
                  component="img" 
                  height="280" 
                  image={guideImage} 
                  alt={guide.displayName} 
                  sx={{ objectFit: "cover" }} 
                />
              </Card>

              {/* Quick info chips */}
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap", gap: 0.8 }}>
                {guide.guideCode && (
                  <Chip
                    label={`Code: ${guide.guideCode}`}
                    size="small"
                    sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900, fontSize: "11px", height: 24 }}
                  />
                )}
                {typeof guide.experienceYears !== "undefined" && (
                  <Chip
                    icon={<StarIcon sx={{ fontSize: 14 }} />}
                    label={`${guide.experienceYears} years`}
                    size="small"
                    sx={{ bgcolor: COLORS.lightBg, color: COLORS.dark, fontWeight: 900, fontSize: "11px", height: 24 }}
                  />
                )}
              </Stack>
            </Grid>

            {/* Details */}
            <Grid item xs={12} md={8.5}>
              <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark, mb: 0.5 }}>
                {guide.displayName}
              </Typography>

              <Typography variant="body2" sx={{ color: COLORS.textMuted, mb: 2 }}>
                <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: "middle", color: COLORS.dark }} />
                {guide.city || "Location not specified"}
              </Typography>

              <Divider sx={{ my: 2 }} />

              {/* Contact */}
              <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark, mb: 1.5 }}>
                Contact Information
              </Typography>

              <Grid container spacing={1.5} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <PhoneIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    <Typography variant="body2" sx={{ color: COLORS.dark }}>
                      <b>Phone:</b> {guide.contactNumber || "N/A"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <EmailIcon sx={{ color: COLORS.dark, fontSize: 18 }} />
                    <Typography variant="body2" sx={{ color: COLORS.dark }}>
                      <b>Email:</b> {guide.emailAddress || "N/A"}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {/* About */}
              <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark, mb: 1, mt: 1 }}>
                About Me
              </Typography>

              <Paper
                sx={{
                  p: 1.5,
                  bgcolor: COLORS.lightBg,
                  borderRadius: 1,
                  border: `1px solid ${COLORS.border}`,
                  mb: 2,
                }}
              >
                <Typography variant="body2" sx={{ color: COLORS.dark, fontSize: "0.875rem" }}>
                  {guide.shortDescription || "No description available."}
                </Typography>
              </Paper>

              {/* Languages */}
              <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark, mb: 1 }}>
                Languages Spoken
              </Typography>

              <Box sx={{ display: "flex", gap: 0.8, flexWrap: "wrap", mb: 2.5 }}>
                {guide.languages && guide.languages.length > 0 ? (
                  guide.languages.map((lang, index) => (
                    <Chip
                      key={index}
                      icon={<LanguageIcon sx={{ fontSize: 14 }} />}
                      label={lang}
                      size="small"
                      variant="outlined"
                      sx={{
                        borderColor: COLORS.dark,
                        color: COLORS.dark,
                        fontWeight: 900,
                        fontSize: "11px",
                        height: 26,
                      }}
                    />
                  ))
                ) : (
                  <Typography variant="body2" sx={{ color: COLORS.textMuted, fontSize: "0.75rem" }}>
                    No languages specified
                  </Typography>
                )}
              </Box>

              {/* Book */}
              <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
                <Button
                  variant="contained"
                  size="medium"
                  startIcon={<BookOnlineIcon />}
                  onClick={handleBookNow}
                  sx={{
                    py: 0.8,
                    px: 3,
                    bgcolor: COLORS.dark,
                    fontWeight: 900,
                    borderRadius: 1,
                    fontSize: "0.75rem",
                    "&:hover": { bgcolor: COLORS.darkHover },
                  }}
                >
                  Book This Guide
                </Button>

                {!isLoggedIn && (
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/login")}
                    size="medium"
                    sx={{
                      borderColor: COLORS.dark,
                      color: COLORS.dark,
                      fontWeight: 900,
                      borderRadius: 1,
                      fontSize: "0.75rem",
                      py: 0.8,
                      "&:hover": { bgcolor: COLORS.lightBg },
                    }}
                  >
                    Login to Book
                  </Button>
                )}
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* Login info */}
        {!isLoggedIn && (
          <Box sx={{ mt: 2 }}>
            <Alert
              severity="info"
              sx={{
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
              Please login to book this guide
            </Alert>
          </Box>
        )}
      </Container>
    </Box>
  );
}