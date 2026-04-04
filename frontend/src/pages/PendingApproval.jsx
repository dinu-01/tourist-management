import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Typography,
  Chip,
  Alert,
  Paper,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

export default function PendingApproval() {
  const nav = useNavigate();

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "{}")
  );
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [checking, setChecking] = useState(false);

  const isProvider = ["vehicleOwner", "guide", "hotelOwner"].includes(
    user?.role
  );

  const goDashboardByRole = (role) => {
    if (role === "hotelOwner") return nav("/hotel-dashboard");
    if (role === "vehicleOwner") return nav("/vehicle-dashboard");
    if (role === "guide") return nav("/guide-dashboard");
    return nav("/dashboard");
  };

  const checkStatus = async () => {
    setChecking(true);
    setErr("");
    setMsg("");

    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (token) setAuthToken(token);

      const res = await api.get("/auth/me");
      const freshUser = res.data;

      setUser(freshUser);
      localStorage.setItem("user", JSON.stringify(freshUser));

      const provider = ["vehicleOwner", "guide", "hotelOwner"].includes(
        freshUser?.role
      );

      if (!provider) {
        setMsg("Welcome. Redirecting to dashboard...");
        return nav("/dashboard");
      }

      if (freshUser.approvalStatus === "approved") {
        setMsg("Approved. Redirecting to your dashboard...");
        return goDashboardByRole(freshUser.role);
      }

      if (freshUser.approvalStatus === "rejected") {
        setMsg("Your request was rejected. Please contact admin.");
        return;
      }

      setMsg("Your account is still pending approval.");
    } catch (e) {
      setErr(
        e?.response?.data?.message ||
          "Status check failed. Make sure backend has GET /auth/me"
      );
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();
    const timer = setInterval(checkStatus, 4000);
    return () => clearInterval(timer);
  }, []);

  if (!isProvider) {
    return (
      <Box sx={styles.page}>
        <Paper sx={styles.card}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <Typography sx={styles.brand}>Booking.Sudern</Typography>
            <Typography sx={styles.title}>Welcome</Typography>
            <Typography sx={styles.subtitle}>
              You are ready to explore Sri Lanka
            </Typography>

            {msg && (
              <Alert severity="success" sx={{ mb: 1.5, borderRadius: "10px" }}>
                {msg}
              </Alert>
            )}

            {err && (
              <Alert severity="error" sx={{ mb: 1.5, borderRadius: "10px" }}>
                {err}
              </Alert>
            )}

            <Button
              fullWidth
              variant="contained"
              onClick={() => nav("/dashboard")}
              sx={styles.primaryButton}
            >
              Go to Dashboard
            </Button>
          </motion.div>
        </Paper>
      </Box>
    );
  }

  const status = user?.approvalStatus || "pending";

  return (
    <Box sx={styles.page}>
      <Paper sx={styles.card}>
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Typography sx={styles.brand}>Booking.Sudern</Typography>
          <Typography sx={styles.title}>Verification Status</Typography>
          <Typography sx={styles.subtitle}>
            Your provider account needs admin approval
          </Typography>

          {msg && (
            <Alert severity="info" sx={{ mb: 1.5, borderRadius: "10px" }}>
              {msg}
            </Alert>
          )}

          {err && (
            <Alert severity="error" sx={{ mb: 1.5, borderRadius: "10px" }}>
              {err}
            </Alert>
          )}

          <Box sx={styles.centerBox}>
            <Typography sx={styles.helloText}>
              Hello, {user?.name || "Provider"}
            </Typography>

            <Box sx={styles.chipRow}>
              <Chip
                label={`Role: ${user?.role || "-"}`}
                sx={styles.roleChip}
              />
              <Chip
                label={`Status: ${status}`}
                sx={{
                  ...styles.statusChip,
                  backgroundColor:
                    status === "approved"
                      ? "#dcfce7"
                      : status === "rejected"
                      ? "#fee2e2"
                      : "#fef3c7",
                  color:
                    status === "approved"
                      ? "#166534"
                      : status === "rejected"
                      ? "#991b1b"
                      : "#92400e",
                  border:
                    status === "approved"
                      ? "1px solid #86efac"
                      : status === "rejected"
                      ? "1px solid #fca5a5"
                      : "1px solid #fcd34d",
                }}
              />
            </Box>

            <Typography sx={styles.statusText}>
              Your account is currently <b>{status}</b>.
              <br />
              {status === "approved"
                ? "Redirecting you to your dashboard..."
                : status === "rejected"
                ? "Your request was rejected. Please contact admin."
                : "Please wait until the admin approves your provider account."}
            </Typography>

            {status !== "rejected" && (
              <Box sx={{ mt: 2, mb: 1 }}>
                <motion.div
                  animate={{ width: ["25%", "80%", "25%"] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={styles.progressLine}
                />
              </Box>
            )}

            {checking && (
              <Box sx={styles.loadingBox}>
                <CircularProgress size={18} sx={{ color: "#0D47A1" }} />
                <Typography sx={styles.loadingText}>
                  Checking approval status...
                </Typography>
              </Box>
            )}

            <Box sx={styles.buttonRow}>
              <Button
                component={motion.button}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                fullWidth
                variant="contained"
                disabled={checking}
                onClick={checkStatus}
                sx={styles.primaryButton}
              >
                {checking ? "Checking..." : "Refresh Status"}
              </Button>

              <Button
                component={motion.button}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                fullWidth
                variant="outlined"
                onClick={() => nav("/login")}
                sx={styles.secondaryButton}
              >
                Back
              </Button>
            </Box>

            <Typography sx={styles.tipText}>
              Tip: After approval you can access your dashboard and manage your
              services.
            </Typography>
          </Box>
        </motion.div>
      </Paper>
    </Box>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
     background: "linear-gradient(135deg, #08305b, #43237b)",
    px: 2,
    py: 2,
  },

  card: {
    width: "100%",
    maxWidth: 430,
    p: 3,
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    border: "1px solid rgba(13, 71, 161, 0.15)",
    boxShadow: "0 10px 25px rgba(13, 71, 161, 0.10)",
  },

  brand: {
    textAlign: "center",
    fontSize: "26px",
    fontWeight: 900,
    color: "#0D47A1",
    mb: 0.5,
  },

  title: {
    textAlign: "center",
    fontSize: "22px",
    fontWeight: 800,
    color: "#0f172a",
    mb: 0.5,
  },

  subtitle: {
    textAlign: "center",
    color: "#5b6b84",
    mb: 2,
    fontSize: "13px",
  },

  centerBox: {
    textAlign: "center",
    p: 2,
    borderRadius: "14px",
    backgroundColor: "#f8fbff",
    border: "1px solid rgba(13, 71, 161, 0.10)",
  },

  helloText: {
    fontSize: "16px",
    fontWeight: 800,
    color: "#0f172a",
    mb: 1.5,
  },

  chipRow: {
    display: "flex",
    justifyContent: "center",
    gap: 1,
    flexWrap: "wrap",
    mb: 1.5,
  },

  roleChip: {
    backgroundColor: "#e0ecff",
    color: "#0D47A1",
    fontWeight: 700,
    border: "1px solid rgba(13, 71, 161, 0.15)",
  },

  statusChip: {
    fontWeight: 700,
  },

  statusText: {
    fontSize: "13px",
    color: "#475569",
    lineHeight: 1.7,
    mb: 1,
  },

  progressLine: {
    height: "4px",
    borderRadius: "999px",
    background: "linear-gradient(90deg, #0D47A1, #60a5fa)",
    margin: "0 auto",
  },

  loadingBox: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 1,
    mt: 1,
    mb: 1,
  },

  loadingText: {
    fontSize: "12px",
    color: "#5b6b84",
  },

  buttonRow: {
    display: "flex",
    gap: 1,
    mt: 2,
  },

  primaryButton: {
    py: 1.1,
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "13px",
    textTransform: "none",
    backgroundColor: "#0D47A1",
    boxShadow: "0 8px 18px rgba(13, 71, 161, 0.20)",
    "&:hover": {
      backgroundColor: "#08306b",
    },
  },

  secondaryButton: {
    py: 1.1,
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "13px",
    textTransform: "none",
    color: "#0D47A1",
    borderColor: "rgba(13, 71, 161, 0.25)",
    backgroundColor: "#ffffff",
    "&:hover": {
      borderColor: "#0D47A1",
      backgroundColor: "#eef5ff",
    },
  },

  tipText: {
    mt: 1.5,
    fontSize: "12px",
    color: "#64748b",
    lineHeight: 1.6,
  },
};