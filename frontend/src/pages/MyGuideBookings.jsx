// frontend/src/pages/MyGuideBookings.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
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
  TextField,
  Snackbar,
  IconButton,
  Tooltip,
  Paper,
  Divider,
  InputAdornment,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import { motion } from "framer-motion";
import PublicNavbar from "../components/PublicNavbar";

import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import CancelIcon from "@mui/icons-material/Cancel";
import EditIcon from "@mui/icons-material/Edit";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

export default function MyGuideBookings() {
  const COLORS = {
    dark: "#0D47A1",
    darkHover: "#08306b",
    primary: "#1565C0",
    lightBg: "#E3F2FD",
    white: "#FFFFFF",
    border: "rgba(13,71,161,0.12)",
    textMuted: "#5c6bc0",
    shadow: "0 2px 8px rgba(13,71,161,0.08)",
    cardBg: "#FFFFFF",
  };

  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [availability, setAvailability] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingAllPdf, setDownloadingAllPdf] = useState(false);

  const [editForm, setEditForm] = useState({
    startDate: null,
    endDate: null,
    numberOfPeople: 1,
    meetingPoint: "",
    destination: "",
    specialRequests: "",
  });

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

      const res = await api.get("/guide-bookings/my-bookings");
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  const downloadSingleBookingPDF = async (booking) => {
    setDownloadingPdf(true);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/guide-bookings/download-pdf/${booking._id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to download PDF');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `guide_booking_${booking.bookingCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      setSnackbar({
        open: true,
        message: "Guide booking slip downloaded successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error('PDF download error:', error);
      setSnackbar({
        open: true,
        message: error.message || "Failed to download booking slip",
        severity: "error",
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const downloadAllBookingsPDF = async () => {
    setDownloadingAllPdf(true);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/guide-bookings/download-all-pdf`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to download PDF');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'all_my_guide_bookings.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      setSnackbar({
        open: true,
        message: "All guide bookings downloaded successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error('PDF download error:', error);
      setSnackbar({
        open: true,
        message: error.message || "Failed to download bookings",
        severity: "error",
      });
    } finally {
      setDownloadingAllPdf(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed": return "success";
      case "pending": return "warning";
      case "cancelled": return "error";
      case "completed": return "info";
      default: return "default";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed": return "✅";
      case "pending": return "⏳";
      case "cancelled": return "❌";
      case "completed": return "🎉";
      default: return "📅";
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setDetailsDialogOpen(true);
  };

  const handleEditClick = async (booking) => {
    if (booking.status !== "pending") {
      setSnackbar({
        open: true,
        message: "Only pending bookings can be edited",
        severity: "warning",
      });
      return;
    }

    setSelectedBooking(booking);
    setEditForm({
      startDate: new Date(booking.startDate),
      endDate: new Date(booking.endDate),
      numberOfPeople: booking.numberOfPeople || 1,
      meetingPoint: booking.meetingPoint || "",
      destination: booking.destination || "",
      specialRequests: booking.specialRequests || "",
    });

    // Check availability for date range
    try {
      const formattedStart = new Date(booking.startDate).toISOString().split("T")[0];
      const formattedEnd = new Date(booking.endDate).toISOString().split("T")[0];
      
      const res = await api.get("/guide-bookings/availability", {
        params: {
          guideProfileId: booking.guideProfileId,
          startDate: formattedStart,
          endDate: formattedEnd,
        },
      });
      setAvailability(res.data);
    } catch (err) {
      console.error("Error checking availability:", err);
      setAvailability(null);
    }

    setEditDialogOpen(true);
  };

  const handleDateRangeChange = async (start, end) => {
    setEditForm((p) => ({ ...p, startDate: start, endDate: end }));

    if (start && end && selectedBooking) {
      try {
        const formattedStart = new Date(start).toISOString().split("T")[0];
        const formattedEnd = new Date(end).toISOString().split("T")[0];
        
        const res = await api.get("/guide-bookings/availability", {
          params: {
            guideProfileId: selectedBooking.guideProfileId,
            startDate: formattedStart,
            endDate: formattedEnd,
          },
        });
        setAvailability(res.data);
      } catch (err) {
        console.error("Error checking availability:", err);
        setAvailability(null);
      }
    }
  };

  const handleEditSubmit = async () => {
    if (!selectedBooking) return;

    if (!editForm.startDate || !editForm.endDate) {
      setSnackbar({ open: true, message: "Please select both start and end dates", severity: "error" });
      return;
    }

    if (new Date(editForm.startDate) >= new Date(editForm.endDate)) {
      setSnackbar({ open: true, message: "End date must be after start date", severity: "error" });
      return;
    }

    if (!editForm.meetingPoint) {
      setSnackbar({ open: true, message: "Please enter meeting point", severity: "error" });
      return;
    }

    if (!editForm.destination) {
      setSnackbar({ open: true, message: "Please enter destination", severity: "error" });
      return;
    }

    setUpdating(true);
    try {
      const payload = {
        startDate: editForm.startDate.toISOString(),
        endDate: editForm.endDate.toISOString(),
        numberOfPeople: Number(editForm.numberOfPeople) || 1,
        meetingPoint: editForm.meetingPoint,
        destination: editForm.destination,
        specialRequests: editForm.specialRequests,
      };

      await api.put(`/guide-bookings/${selectedBooking._id}`, payload);

      setSnackbar({ open: true, message: "Booking updated successfully", severity: "success" });
      setEditDialogOpen(false);
      loadBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to update booking",
        severity: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedBooking) return;
    try {
      await api.put(`/guide-bookings/${selectedBooking._id}/cancel`);
      setSnackbar({ open: true, message: "Booking cancelled successfully", severity: "success" });
      setCancelDialogOpen(false);
      loadBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to cancel booking",
        severity: "error",
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedBooking) return;
    try {
      await api.delete(`/guide-bookings/${selectedBooking._id}`);
      setSnackbar({ open: true, message: "Booking deleted successfully", severity: "success" });
      setDeleteDialogOpen(false);
      loadBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to delete booking",
        severity: "error",
      });
    }
  };

  const filteredBookings = tab === "all" ? bookings : bookings.filter((b) => b.status === tab);

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  const formatFullDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const calculateTotalDays = (start, end) => {
    if (!start || !end) return 0;
    const diffTime = Math.abs(new Date(end) - new Date(start));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", bgcolor: COLORS.lightBg }}>
        <CircularProgress size={50} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", bgcolor: COLORS.lightBg }}>
        <PublicNavbar />
        <Container maxWidth="lg" sx={{ py: 3 }}>
          {/* Header */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2, flexWrap: "wrap" }}>
            <Tooltip title="Go Back">
              <IconButton
                onClick={handleBack}
                sx={{
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 1.5,
                  "&:hover": { bgcolor: COLORS.lightBg },
                }}
              >
                <ArrowBackIcon sx={{ fontSize: 20, color: COLORS.dark }} />
              </IconButton>
            </Tooltip>

            <Box>
              <Typography variant="h5" fontWeight={800} sx={{ color: COLORS.dark }}>
                My Guide Bookings
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                {bookings.length} booking{bookings.length !== 1 ? "s" : ""} total
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }} />

            {bookings.length > 0 && (
              <Tooltip title="Download All Bookings as PDF">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={downloadAllBookingsPDF}
                  disabled={downloadingAllPdf}
                  startIcon={downloadingAllPdf ? <CircularProgress size={16} /> : <DownloadIcon />}
                  sx={{ borderColor: COLORS.dark, color: COLORS.dark, fontWeight: 600 }}
                >
                  {downloadingAllPdf ? "Downloading..." : "Download All"}
                </Button>
              </Tooltip>
            )}

            <Tooltip title="Refresh">
              <IconButton onClick={loadBookings} size="small" sx={{ bgcolor: COLORS.white, border: `1px solid ${COLORS.border}` }}>
                <RefreshIcon sx={{ fontSize: 18, color: COLORS.dark }} />
              </IconButton>
            </Tooltip>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {/* Tabs */}
          <Paper sx={{ mb: 2, p: 0.5, bgcolor: COLORS.white, borderRadius: 2, border: `1px solid ${COLORS.border}` }}>
            <Tabs
              value={tab}
              onChange={(e, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                minHeight: 40,
                "& .MuiTabs-indicator": { backgroundColor: COLORS.dark, height: 2 },
                "& .MuiTab-root": { fontWeight: 600, textTransform: "none", minHeight: 40, fontSize: "0.8rem", px: 2 },
                "& .MuiTab-root.Mui-selected": { color: `${COLORS.dark} !important` },
              }}
            >
              <Tab label={`All (${bookings.length})`} value="all" />
              <Tab label="Pending" value="pending" />
              <Tab label="Confirmed" value="confirmed" />
              <Tab label="Completed" value="completed" />
              <Tab label="Cancelled" value="cancelled" />
            </Tabs>
          </Paper>

          {/* Empty State */}
          {filteredBookings.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: "center", bgcolor: COLORS.white, borderRadius: 2 }}>
              <Typography variant="body1" sx={{ color: COLORS.textMuted, fontWeight: 600 }} gutterBottom>
                No guide bookings found
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={1.5}>
              {filteredBookings.map((booking) => (
                <Grid item xs={12} key={booking._id}>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <Box sx={{ bgcolor: COLORS.white, borderRadius: 1.5, border: `1px solid ${COLORS.border}`, p: 1.5 }}>
                      <Grid container spacing={1.5} alignItems="center">
                        <Grid item xs={12} sm={6}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
                            <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                              {booking.guideName}
                            </Typography>
                            <Chip
                              label={`${getStatusIcon(booking.status)} ${booking.status.toUpperCase()}`}
                              color={getStatusColor(booking.status)}
                              size="small"
                              sx={{ height: 20, fontSize: "0.65rem", fontWeight: 600 }}
                            />
                          </Box>
                          <Typography variant="caption" sx={{ color: COLORS.textMuted }}>#{booking.bookingCode}</Typography>
                          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 0.5 }}>
                            <Chip icon={<CalendarTodayIcon sx={{ fontSize: 14 }} />} label={`${formatDate(booking.startDate)} - ${formatDate(booking.endDate)}`} size="small" variant="outlined" sx={{ height: 24, fontSize: "0.7rem" }} />
                            <Chip icon={<PeopleIcon sx={{ fontSize: 14 }} />} label={`${booking.numberOfPeople} people`} size="small" variant="outlined" sx={{ height: 24, fontSize: "0.7rem" }} />
                            <Chip icon={<AttachMoneyIcon sx={{ fontSize: 14 }} />} label={`${booking.totalDays} days`} size="small" variant="outlined" sx={{ height: 24, fontSize: "0.7rem" }} />
                          </Box>
                        </Grid>

                        <Grid item xs={12} sm={3}>
                          <Typography variant="h6" sx={{ color: COLORS.dark, fontSize: "1rem" }} fontWeight={700}>
                            Rs. {booking.totalAmount?.toLocaleString()}
                          </Typography>
                          <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                            Rs. {booking.pricePerDay?.toLocaleString()} / day
                          </Typography>
                        </Grid>

                        <Grid item xs={12} sm={3}>
                          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                            <Tooltip title="Download PDF">
                              <IconButton size="small" onClick={() => downloadSingleBookingPDF(booking)} sx={{ color: "#d32f2f" }}>
                                <PictureAsPdfIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Details">
                              <IconButton size="small" onClick={() => handleViewDetails(booking)} sx={{ color: COLORS.dark }}>
                                <VisibilityIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            {booking.status === "pending" && (
                              <>
                                <Tooltip title="Edit">
                                  <IconButton size="small" onClick={() => handleEditClick(booking)} sx={{ color: COLORS.dark }}>
                                    <EditIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Cancel">
                                  <IconButton size="small" onClick={() => { setSelectedBooking(booking); setCancelDialogOpen(true); }} sx={{ color: "#f57c00" }}>
                                    <CancelIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete">
                                  <IconButton size="small" onClick={() => { setSelectedBooking(booking); setDeleteDialogOpen(true); }} sx={{ color: "#d32f2f" }}>
                                    <DeleteIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onClose={() => setDetailsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.lightBg, py: 1.5 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark }}>Booking Details</Typography>
        </DialogTitle>
        <DialogContent dividers sx={{ py: 1.5 }}>
          {selectedBooking && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Guide</Typography>
                <Typography variant="body2" fontWeight={500}>{selectedBooking.guideName}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Booking Code</Typography>
                <Typography variant="body2" fontWeight={500}>{selectedBooking.bookingCode}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Start Date</Typography>
                <Typography variant="body2" fontWeight={500}>{formatFullDate(selectedBooking.startDate)}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>End Date</Typography>
                <Typography variant="body2" fontWeight={500}>{formatFullDate(selectedBooking.endDate)}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Total Days</Typography>
                <Typography variant="body2" fontWeight={500}>{selectedBooking.totalDays}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>People</Typography>
                <Typography variant="body2" fontWeight={500}>{selectedBooking.numberOfPeople}</Typography>
              </Box>
              <Divider />
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ color: COLORS.textMuted }}>Total Amount</Typography>
                <Typography variant="h6" sx={{ color: COLORS.dark }} fontWeight={700}>
                  Rs. {selectedBooking.totalAmount?.toLocaleString()}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
          {selectedBooking && (
            <Button onClick={() => downloadSingleBookingPDF(selectedBooking)} startIcon={<PictureAsPdfIcon />} sx={{ bgcolor: "#d32f2f", color: "white" }}>
              Download PDF
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.lightBg }}>Edit Booking</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <DatePicker label="Start Date" value={editForm.startDate} onChange={(date) => handleDateRangeChange(date, editForm.endDate)} minDate={new Date()} slotProps={{ textField: { fullWidth: true, size: "small" } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <DatePicker label="End Date" value={editForm.endDate} onChange={(date) => handleDateRangeChange(editForm.startDate, date)} minDate={editForm.startDate || new Date()} slotProps={{ textField: { fullWidth: true, size: "small" } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Meeting Point" value={editForm.meetingPoint} onChange={(e) => setEditForm({ ...editForm, meetingPoint: e.target.value })} required />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Destination" value={editForm.destination} onChange={(e) => setEditForm({ ...editForm, destination: e.target.value })} required />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Number of People" type="number" value={editForm.numberOfPeople} onChange={(e) => setEditForm({ ...editForm, numberOfPeople: Math.max(1, Number(e.target.value)) })} />
            </Grid>
          </Grid>
          {availability && !availability.available && (
            <Alert severity="error" sx={{ mt: 2 }}>Guide is not available for selected dates!</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained" disabled={updating || (availability && !availability.available)}>
            {updating ? <CircularProgress size={24} /> : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel/Delete Dialogs */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>Cancel Booking?</DialogTitle>
        <DialogContent><Alert severity="warning">Are you sure you want to cancel this booking?</Alert></DialogContent>
        <DialogActions><Button onClick={() => setCancelDialogOpen(false)}>No</Button><Button onClick={handleCancel} color="warning">Yes, Cancel</Button></DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Booking?</DialogTitle>
        <DialogContent><Alert severity="error">This action cannot be undone.</Alert></DialogContent>
        <DialogActions><Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button><Button onClick={handleDelete} color="error">Delete</Button></DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </LocalizationProvider>
  );
}