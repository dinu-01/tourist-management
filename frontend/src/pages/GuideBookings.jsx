// frontend/src/pages/GuideBookings.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  IconButton,
  Tooltip,
  Paper,
  Divider,
  Stack,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import { motion } from "framer-motion";
import RefreshIcon from "@mui/icons-material/Refresh";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PeopleIcon from "@mui/icons-material/People";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

export default function GuideBookings() {
  const navigate = useNavigate();

  const COLORS = useMemo(
    () => ({
      dark: "#0D47A1",
      darkHover: "#08306b",
      bg: "#f5f7fb",
      border: "rgba(13,71,161,0.18)",
      soft: "rgba(13,71,161,0.06)",
      shadow: "0 18px 45px rgba(13,71,161,0.14)",
      glass: "rgba(255,255,255,0.92)",
    }),
    []
  );

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");

  const [selectedBooking, setSelectedBooking] = useState(null);

  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      setAuthToken(token);

      const res = await api.get("/guide-bookings/guide/my-bookings");
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.put(`/guide-bookings/guide/${selectedBooking._id}/confirm`);
      setSnackbar({ open: true, message: "Booking confirmed ✅", severity: "success" });
      setConfirmDialogOpen(false);
      setSelectedBooking(null);
      loadBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to confirm",
        severity: "error",
      });
    }
  };

  const handleReject = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.put(`/guide-bookings/guide/${selectedBooking._id}/reject`);
      setSnackbar({ open: true, message: "Booking rejected ❌", severity: "success" });
      setRejectDialogOpen(false);
      setSelectedBooking(null);
      loadBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to reject",
        severity: "error",
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.delete(`/guide-bookings/guide/${selectedBooking._id}`);
      setSnackbar({ open: true, message: "Booking deleted 🗑️", severity: "success" });
      setDeleteDialogOpen(false);
      setSelectedBooking(null);
      loadBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to delete",
        severity: "error",
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed": return "success";
      case "pending": return "warning";
      case "cancelled":
      case "rejected": return "error";
      case "completed": return "info";
      default: return "default";
    }
  };

  const filteredBookings = tab === "all" ? bookings : bookings.filter((b) => b.status === tab);

  const formatDate = (d) => {
    try {
      return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "N/A";
    }
  };

  const money = (v) => {
    const n = Number(v || 0);
    return `Rs. ${n.toLocaleString()}`;
  };

  return (
    <Box sx={{ py: 4, minHeight: "100vh", bgcolor: COLORS.bg }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            p: { xs: 2, md: 3 },
            mb: 3,
            borderRadius: 4,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.glass,
            backdropFilter: "blur(10px)",
            boxShadow: COLORS.shadow,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight={900} sx={{ color: COLORS.dark }}>
              Guide Bookings
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your pending, confirmed and completed bookings
            </Typography>
          </Box>

          <Tooltip title="Refresh">
            <IconButton onClick={loadBookings} sx={{ color: COLORS.dark }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Paper>

        {/* Tabs */}
        <Paper
          sx={{
            p: 1,
            mb: 3,
            borderRadius: 4,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.glass,
            backdropFilter: "blur(10px)",
          }}
        >
          <Tabs
            value={tab}
            onChange={(e, v) => setTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              "& .MuiTab-root": { fontWeight: 900, textTransform: "none" },
              "& .MuiTabs-indicator": { backgroundColor: COLORS.dark, height: 3, borderRadius: 999 },
            }}
          >
            <Tab label="All" value="all" />
            <Tab label="Pending" value="pending" />
            <Tab label="Confirmed" value="confirmed" />
            <Tab label="Completed" value="completed" />
            <Tab label="Cancelled" value="cancelled" />
            <Tab label="Rejected" value="rejected" />
          </Tabs>
        </Paper>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Loading / Empty */}
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredBookings.length === 0 ? (
          <Paper
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 4,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.glass,
            }}
          >
            <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
              No bookings found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try switching the tab or refresh.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {filteredBookings.map((booking) => (
              <Card
                key={booking._id}
                component={motion.div}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                sx={{
                  borderRadius: 4,
                  border: `1px solid ${COLORS.border}`,
                  background: COLORS.glass,
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 10px 26px rgba(13,71,161,0.10)",
                }}
              >
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <Typography variant="h6" fontWeight={900}>
                        {booking.touristName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Booking Code: {booking.bookingCode || "N/A"}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                        <CalendarTodayIcon sx={{ fontSize: 12, color: COLORS.dark }} />
                        <Typography variant="body2">
                          {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {booking.totalDays} day(s)
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <PeopleIcon sx={{ fontSize: 12, color: COLORS.dark }} />
                        <Typography variant="body2">{booking.numberOfPeople} people</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                        <LocationOnIcon sx={{ fontSize: 12, color: COLORS.dark }} />
                        <Typography variant="body2">{booking.meetingPoint}</Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        → {booking.destination}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Chip
                        label={(booking.status || "unknown").toUpperCase()}
                        color={getStatusColor(booking.status)}
                        size="small"
                        sx={{ fontWeight: 900, mb: 1 }}
                      />
                      <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
                        {money(booking.totalAmount)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {money(booking.pricePerDay)} / day
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: "flex", gap: 1, justifyContent: { xs: "flex-start", md: "flex-end" }, flexWrap: "wrap" }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => {
                            setSelectedBooking(booking);
                            setDetailsDialogOpen(true);
                          }}
                          sx={{ borderRadius: 3, fontWeight: 900, borderColor: COLORS.dark, color: COLORS.dark }}
                        >
                          View
                        </Button>

                        {booking.status === "pending" && (
                          <>
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<CheckCircleIcon />}
                              onClick={() => {
                                setSelectedBooking(booking);
                                setConfirmDialogOpen(true);
                              }}
                              sx={{
                                borderRadius: 3,
                                fontWeight: 900,
                                bgcolor: COLORS.dark,
                                "&:hover": { bgcolor: COLORS.darkHover },
                              }}
                            >
                              Confirm
                            </Button>

                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<CancelIcon />}
                              onClick={() => {
                                setSelectedBooking(booking);
                                setRejectDialogOpen(true);
                              }}
                              sx={{
                                borderRadius: 3,
                                fontWeight: 900,
                                bgcolor: "#f59e0b",
                                "&:hover": { bgcolor: "#d97706" },
                              }}
                            >
                              Reject
                            </Button>
                          </>
                        )}

                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => {
                            setSelectedBooking(booking);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Container>

      {/* DETAILS DIALOG */}
      <Dialog open={detailsDialogOpen} onClose={() => setDetailsDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Booking Details</DialogTitle>
        <DialogContent dividers>
          {!selectedBooking ? (
            <Typography>No booking selected</Typography>
          ) : (
            <Box sx={{ display: "grid", gap: 1 }}>
              <Typography><b>Tourist:</b> {selectedBooking.touristName}</Typography>
              <Typography><b>Email:</b> {selectedBooking.touristEmail}</Typography>
              <Typography><b>Phone:</b> {selectedBooking.touristPhone}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography><b>Start Date:</b> {formatDate(selectedBooking.startDate)}</Typography>
              <Typography><b>End Date:</b> {formatDate(selectedBooking.endDate)}</Typography>
              <Typography><b>Total Days:</b> {selectedBooking.totalDays}</Typography>
              <Typography><b>People:</b> {selectedBooking.numberOfPeople}</Typography>
              <Typography><b>Meeting Point:</b> {selectedBooking.meetingPoint}</Typography>
              <Typography><b>Destination:</b> {selectedBooking.destination}</Typography>
              <Typography><b>Special Requests:</b> {selectedBooking.specialRequests || "—"}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography><b>Status:</b> {selectedBooking.status}</Typography>
              <Typography><b>Price per Day:</b> {money(selectedBooking.pricePerDay)}</Typography>
              <Typography variant="h6" sx={{ color: COLORS.dark }}><b>Total Amount:</b> {money(selectedBooking.totalAmount)}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialogOpen(false)} sx={{ fontWeight: 900 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* CONFIRM DIALOG */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Confirm Booking?</DialogTitle>
        <DialogContent dividers>
          <Alert severity="info" sx={{ mb: 1 }}>
            Are you sure you want to confirm this booking?
          </Alert>
          {selectedBooking && (
            <Typography variant="body2">
              {selectedBooking.touristName} • {selectedBooking.totalDays} day(s) • {money(selectedBooking.totalAmount)}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)} sx={{ fontWeight: 900 }}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} variant="contained" sx={{ fontWeight: 900, bgcolor: COLORS.dark }}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* REJECT DIALOG */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Reject Booking?</DialogTitle>
        <DialogContent dividers>
          <Alert severity="warning">
            Are you sure you want to reject this booking?
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)} sx={{ fontWeight: 900 }}>
            Cancel
          </Button>
          <Button onClick={handleReject} variant="contained" color="warning" sx={{ fontWeight: 900 }}>
            Reject
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE DIALOG */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Delete Booking?</DialogTitle>
        <DialogContent dividers>
          <Alert severity="error">
            This will permanently delete the booking. Continue?
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ fontWeight: 900 }}>
            Cancel
          </Button>
          <Button onClick={handleDelete} variant="contained" color="error" sx={{ fontWeight: 900 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ width: "100%", fontWeight: 800 }}
          onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}