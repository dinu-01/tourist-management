// frontend/src/pages/ProviderProfile.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Alert,
  Typography,
  Paper,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

export default function ProviderProfile() {
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [loggedInUser, setLoggedInUser] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    address: "",
    age: "",
    personalEmail: "",
    nic: "",
    location: "",
    phoneNumbers: "",
  });

  const [loading, setLoading] = useState(true);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setAuthToken(token);

    loadUserProfile(); // ✅ Load user profile for email auto-fill

    (async () => {
      try {
        const res = await api.get("/profile/me");
        const profile = res.data;

        if (profile?.profileCompleted) {
          setAlreadySubmitted(true);
          nav("/pending");
          return;
        }

        if (profile) {
          setForm({
            fullName: profile.fullName || "",
            address: profile.address || "",
            age: profile.age || "",
            personalEmail: profile.personalEmail || "",
            nic: profile.nic || "",
            location: profile.location || "",
            phoneNumbers: (profile.phoneNumbers || []).join(", "),
          });
        }
      } catch (e) {
        // profile not found - ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [nav]);

  // ✅ Load logged in user profile from backend for email auto-fill
  const loadUserProfile = async () => {
    try {
      const response = await api.get("/auth/me");
      const userData = response.data;
      console.log("👤 Loaded user profile:", userData);
      setLoggedInUser(userData);
      
      // ✅ Auto fill personalEmail from logged in user
      setForm((prev) => ({
        ...prev,
        personalEmail: userData.email || "",
      }));
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // Fallback to localStorage
      const userStr = localStorage.getItem("user") || sessionStorage.getItem("user") || "{}";
      const user = JSON.parse(userStr);
      setLoggedInUser(user);
      setForm((prev) => ({
        ...prev,
        personalEmail: user.email || "",
      }));
    }
  };

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/profile/provider", {
        fullName: form.fullName.trim(),
        address: form.address.trim(),
        age: Number(form.age),
        personalEmail: form.personalEmail.trim(),
        nic: form.nic.trim(),
        location: form.location.trim(),
        phoneNumbers: form.phoneNumbers
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean),
        providerType: user.role,
      });

      const updatedUser = { ...user, profileCompleted: true };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      nav("/pending");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save profile");
    }
  };

  if (loading) {
    return (
      <Box sx={styles.page}>
        <Paper sx={styles.card}>
          <Box sx={{ textAlign: "center", py: 3 }}>
            <CircularProgress sx={{ color: "#0D47A1", mb: 1.5 }} />
            <Typography sx={styles.title}>Loading Profile</Typography>
            <Typography sx={styles.subtitle}>Please wait...</Typography>
          </Box>
        </Paper>
      </Box>
    );
  }

  if (alreadySubmitted) {
    return (
      <Box sx={styles.page}>
        <Paper sx={styles.card}>
          <Typography sx={styles.brand}>Booking.Sudern</Typography>
          <Typography sx={styles.title}>Profile Already Submitted</Typography>
          <Typography sx={styles.subtitle}>
            Please wait for admin approval before accessing the system.
          </Typography>

          <Alert severity="info" sx={{ mb: 2, borderRadius: "10px" }}>
            You already submitted your provider profile.
          </Alert>

          <Button
            fullWidth
            variant="contained"
            onClick={() => nav("/pending")}
            sx={styles.primaryButton}
          >
            Go to Pending Page
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={styles.page}>
      <Paper sx={styles.card}>
        <Typography sx={styles.brand}>Booking.Sudern</Typography>
        <Typography sx={styles.title}>Complete Your Profile</Typography>
        <Typography sx={styles.subtitle}>
          Fill your provider details to get admin approval
        </Typography>

        {/* ✅ Email Auto-fill notification */}
        {loggedInUser && (
          <Alert 
            severity="info" 
            sx={{ mb: 1.5, borderRadius: "10px", fontSize: "0.75rem" }}
          >
            <strong>✓ Email auto-filled:</strong> Your email has been filled automatically from your profile.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: "10px" }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={submit}>
          <TextField
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={onChange}
            required
            fullWidth
            sx={inputStyle}
          />

          <TextField
            label="Address"
            name="address"
            value={form.address}
            onChange={onChange}
            required
            fullWidth
            sx={inputStyle}
          />

          <TextField
            label="Age"
            name="age"
            type="number"
            value={form.age}
            onChange={onChange}
            required
            fullWidth
            sx={inputStyle}
          />

          <TextField
            label="Personal Email"
            name="personalEmail"
            value={form.personalEmail}
            onChange={onChange}
            required
            fullWidth
            type="email"
            helperText={loggedInUser?.email ? "✓ Auto-filled from your profile" : ""}
            InputProps={{
              readOnly: !!loggedInUser?.email,
            }}
            sx={{
              ...inputStyle,
              "& .MuiFormHelperText-root": { fontSize: "0.7rem", color: "success.main" }
            }}
          />

          <TextField
            label="NIC Number"
            name="nic"
            value={form.nic}
            onChange={onChange}
            required
            fullWidth
            sx={inputStyle}
          />

          <TextField
            label="Location"
            name="location"
            value={form.location}
            onChange={onChange}
            required
            fullWidth
            sx={inputStyle}
          />

          <TextField
            label="Phone Numbers (comma separated)"
            name="phoneNumbers"
            value={form.phoneNumbers}
            onChange={onChange}
            required
            fullWidth
            sx={inputStyle}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={styles.primaryButton}
          >
            Submit Profile
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

const inputStyle = {
  mb: 1.5,
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#f8fbff",
    color: "#0f172a",
    fontSize: "14px",
    "& fieldset": {
      borderColor: "rgba(13, 71, 161, 0.2)",
    },
    "&:hover fieldset": {
      borderColor: "#0D47A1",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#0D47A1",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#5b6b84",
    fontSize: "14px",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#0D47A1",
  },
};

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
    maxWidth: 420,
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

  primaryButton: {
    py: 1.1,
    mt: 0.5,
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
};