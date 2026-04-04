import { useState } from "react";
import {
  Box,
  Button,
  MenuItem,
  TextField,
  Alert,
  CircularProgress,
  Typography,
  Paper,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api, setAuthToken } from "../services/api";

export default function Signup() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "tourist",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/register", form);
      const { token, user } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setAuthToken(token);

      if (user.role === "tourist") {
        return nav("/create-tourist-profile");
      }

      if (["vehicleOwner", "guide", "hotelOwner"].includes(user.role)) {
        return nav("/provider-profile");
      }

      return nav("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const roleDescriptions = {
    tourist: "Book hotels, vehicles and tours with quick access.",
    vehicleOwner: "List your vehicles and manage rental bookings.",
    guide: "Create your guide profile and offer guiding services.",
    hotelOwner: "List your hotel, rooms and manage room bookings.",
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #08305b, #43237b)",
        px: 2,
        py: 4,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 460,
          p: 4,
          borderRadius: "22px",
          backgroundColor: "#ffffff",
          border: "1px solid rgba(13, 71, 161, 0.15)",
          boxShadow: "0 12px 35px rgba(13, 71, 161, 0.12)",
        }}
      >
        <Typography
          variant="h4"
          sx={{
            textAlign: "center",
            fontWeight: 900,
            color: "#0D47A1",
            mb: 1,
          }}
        >
          Booking.Sudern
        </Typography>

        <Typography
          sx={{
            textAlign: "center",
            color: "#5b6b84",
            mb: 3,
            fontSize: "15px",
          }}
        >
          Create your account
        </Typography>

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: "12px",
            }}
          >
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={submit}>
          <TextField
            fullWidth
            label="Full Name"
            name="name"
            value={form.name}
            onChange={onChange}
            required
            disabled={loading}
            sx={inputStyle}
          />

          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            required
            disabled={loading}
            sx={inputStyle}
          />

          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            required
            disabled={loading}
            helperText="Minimum 6 characters"
            sx={inputStyle}
          />

          <TextField
            select
            fullWidth
            label="Register as"
            name="role"
            value={form.role}
            onChange={onChange}
            disabled={loading}
            helperText={roleDescriptions[form.role]}
            sx={inputStyle}
          >
            <MenuItem value="tourist">Tourist</MenuItem>
            <MenuItem value="vehicleOwner">Vehicle Rental Owner</MenuItem>
            <MenuItem value="guide">Tour Guide</MenuItem>
            <MenuItem value="hotelOwner">Hotel Owner</MenuItem>
          </TextField>

          {form.role !== "tourist" && (
            <Box
              component={motion.div}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              sx={{
                mt: 1,
                mb: 2,
                p: 2,
                borderRadius: "12px",
                backgroundColor: "#f8fbff",
                border: "1px solid rgba(13, 71, 161, 0.15)",
              }}
            >
              <Typography
                sx={{
                  color: "#0D47A1",
                  fontWeight: 700,
                  fontSize: "14px",
                  mb: 0.5,
                }}
              >
                Provider approval required
              </Typography>

              <Typography
                sx={{
                  color: "#5b6b84",
                  fontSize: "13px",
                  lineHeight: 1.6,
                }}
              >
                Service providers need admin approval before full system access.
              </Typography>
            </Box>
          )}

          <Button
            component={motion.button}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              py: 1.4,
              borderRadius: "12px",
              fontWeight: 800,
              fontSize: "15px",
              textTransform: "none",
              backgroundColor: "#0D47A1",
              boxShadow: "0 8px 20px rgba(13, 71, 161, 0.25)",
              "&:hover": {
                backgroundColor: "#08306b",
              },
            }}
          >
            {loading ? (
              <CircularProgress size={22} sx={{ color: "#fff" }} />
            ) : (
              "Sign Up"
            )}
          </Button>

          <Button
            fullWidth
            onClick={() => nav("/login")}
            disabled={loading}
            sx={{
              mt: 2,
              py: 1.2,
              borderRadius: "12px",
              fontWeight: 700,
              textTransform: "none",
              color: "#0D47A1",
              border: "1px solid rgba(13, 71, 161, 0.25)",
              backgroundColor: "#f8fbff",
              "&:hover": {
                backgroundColor: "#eef5ff",
                borderColor: "#0D47A1",
              },
            }}
          >
            Already have an account? Login
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

const inputStyle = {
  mb: 2,
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: "#f8fbff",
    color: "#0f172a",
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
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#0D47A1",
  },
  "& .MuiFormHelperText-root": {
    color: "#6b7a90",
    marginLeft: "2px",
  },
};