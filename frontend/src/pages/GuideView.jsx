import { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  Chip,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

const API_BASE = "http://localhost:5000";

export default function GuideView() {
  const nav = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [guide, setGuide] = useState(null);

  // ✅ Box Type Theme (Sharp corners, compact)
  const COLORS = {
    dark: "#0D47A1",
    dark2: "#0b3a86",
    bg: "#f5f7fb",
    light: "#E3F2FD",
    glass: "#ffffff",
    border: "rgba(13,71,161,0.12)",
    shadow: "0 2px 8px rgba(0,0,0,0.06)",
  };

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    loadGuide();
    // eslint-disable-next-line
  }, [id]);

  const loadGuide = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get(`/guides/${id}`);
      setGuide(res.data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load guide");
    } finally {
      setLoading(false);
    }
  };

  const deleteGuide = async () => {
    if (!window.confirm("Delete this guide profile?")) return;
    setErr("");
    try {
      await api.delete(`/guides/${id}`);
      nav("/guide-dashboard");
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          bgcolor: COLORS.light,
        }}
      >
        <CircularProgress size={48} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 1.5, md: 2 },
        bgcolor: COLORS.light,
      }}
    >
      <Paper
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: 1,
          maxWidth: 800,
          mx: "auto",
          border: `1px solid ${COLORS.border}`,
          background: COLORS.glass,
          boxShadow: COLORS.shadow,
        }}
      >
        <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
          Guide Profile
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3, display: "block" }}>
          View your profile details and manage updates
        </Typography>

        {err && (
          <Alert severity="error" sx={{ mt: 1.5, mb: 1, borderRadius: 1 }} onClose={() => setErr("")}>
            {err}
          </Alert>
        )}
        {!guide && (
          <Alert severity="info" sx={{ mt: 1.5, borderRadius: 1 }}>
            No guide data found
          </Alert>
        )}

        {guide && (
          <>
            <Divider sx={{ my: 1.5 }} />

            <Box
              component="img"
              src={
                guide.profilePicUrl
                  ? `${API_BASE}${guide.profilePicUrl}`
                  : "https://images.unsplash.com/photo-1520975958225-8d158b79b1b3?auto=format&fit=crop&w=600&q=60"
              }
              alt="Guide"
              sx={{
                width: "100%",
                height: { xs: 140, md: 160 },
                objectFit: "cover",
                borderRadius: 1,
                border: `1px solid ${COLORS.border}`,
              }}
            />

            <Typography fontWeight={900} fontSize="1.1rem" sx={{ mt: 1.5, color: COLORS.dark }}>
              {guide.displayName || guide.name || "Guide"}
            </Typography>

            <Typography variant="caption" sx={{ opacity: 0.75, mt: 0.3, display: "block" }}>
              City: <b>{guide.city || "-"}</b> • Experience:{" "}
              <b>{guide.experienceYears ?? 0} years</b>
            </Typography>

            <Stack direction="row" spacing={0.8} sx={{ mt: 1, flexWrap: "wrap" }}>
              {guide.guideCode && (
                <Chip
                  size="small"
                  label={guide.guideCode}
                  sx={{ fontWeight: 900, fontSize: "0.65rem", height: 24 }}
                  variant="outlined"
                />
              )}
              {(guide.languages || []).map((l) => (
                <Chip
                  key={l}
                  size="small"
                  label={l}
                  sx={{ fontWeight: 700, fontSize: "0.65rem", height: 24, bgcolor: "rgba(13,71,161,0.06)" }}
                />
              ))}
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            <Typography variant="body2" fontWeight={900} sx={{ color: COLORS.dark }}>
              Short Description
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.85, fontSize: "0.8rem" }}>
              {guide.shortDescription || "-"}
            </Typography>

            <Divider sx={{ my: 1.5 }} />

            <Typography variant="body2" sx={{ opacity: 0.85, fontSize: "0.8rem" }}>
              Contact: <b>{guide.contactNumber || "-"}</b>
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.85, fontSize: "0.8rem" }}>
              Email: <b>{guide.emailAddress || "-"}</b>
            </Typography>

            <Divider sx={{ my: 1.5 }} />

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              <Button
                variant="contained"
                onClick={() => nav(`/guide/${id}/edit`)}
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: "0.7rem",
                  borderRadius: 1,
                  py: 0.6,
                  px: 2,
                  bgcolor: COLORS.dark,
                  "&:hover": { bgcolor: COLORS.dark2 },
                }}
              >
                Update
              </Button>

              <Button
                variant="contained"
                color="error"
                onClick={deleteGuide}
                size="small"
                sx={{ fontWeight: 900, fontSize: "0.7rem", borderRadius: 1, py: 0.6, px: 2 }}
              >
                Delete
              </Button>

              <Button
                variant="outlined"
                onClick={() => nav("/guide-dashboard")}
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: "0.7rem",
                  borderRadius: 1,
                  py: 0.6,
                  px: 2,
                  borderColor: COLORS.dark,
                  color: COLORS.dark,
                }}
              >
                Back
              </Button>
            </Stack>
          </>
        )}
      </Paper>
    </Box>
  );
}