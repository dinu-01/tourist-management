import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Alert,
  FormControlLabel,
  Checkbox,
  Link,
  CircularProgress,
  Typography,
  Paper,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api, setAuthToken } from "../services/api";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", form);
      const { token, user } = res.data;

      if (remember) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        sessionStorage.setItem("token", token);
        sessionStorage.setItem("user", JSON.stringify(user));
      }

      setAuthToken(token);

      if (user.role === "admin") {
        setLoading(false);
        return nav("/admin");
      }

      const isProvider = ["vehicleOwner", "guide", "hotelOwner"].includes(user.role);

      if (isProvider) {
        if (!user.profileCompleted) {
          setLoading(false);
          return nav("/provider-profile");
        }

        if (user.approvalStatus !== "approved") {
          setLoading(false);
          return nav("/pending");
        }

        setLoading(false);
        if (user.role === "vehicleOwner") return nav("/vehicle-dashboard");
        if (user.role === "hotelOwner") return nav("/hotel-dashboard");
        if (user.role === "guide") return nav("/guide-dashboard");
      }

      if (user.role === "tourist") {
        try {
          await api.get("/tourist/profile");
          setLoading(false);
          return nav("/tourist-dashboard");
        } catch (err) {
          if (err.response?.status === 404) {
            setLoading(false);
            return nav("/create-tourist-profile");
          }
          setLoading(false);
          return nav("/tourist-dashboard");
        }
      }

      setLoading(false);
      return nav("/dashboard");
    } catch (err) {
      setLoading(false);
      setError(err?.response?.data?.message || "Login failed");
    }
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
          Login to your account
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
            label="Email"
            name="email"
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
            sx={inputStyle}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
              mt: 0.5,
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  disabled={loading}
                  sx={{
                    color: "#0D47A1",
                    "&.Mui-checked": {
                      color: "#0D47A1",
                    },
                  }}
                />
              }
              label={
                <span style={{ color: "#0f172a", fontWeight: 600 }}>
                  Remember me
                </span>
              }
            />

            <Link
              component="button"
              type="button"
              onClick={() => alert("Forgot password page later")}
              sx={{
                color: "#0D47A1",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Forgot Password?
            </Link>
          </Box>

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
              "Login"
            )}
          </Button>

          <Button
            fullWidth
            onClick={() => nav("/signup")}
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
            New here? Create account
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
};