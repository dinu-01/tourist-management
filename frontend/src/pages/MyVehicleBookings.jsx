// frontend/src/pages/MyVehicleBookings.jsx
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
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";

export default function MyVehicleBookings() {
  // ✅ COMPACT DARK BLUE + WHITE THEME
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

  // PDF download states
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingAllPdf, setDownloadingAllPdf] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    pickupDate: null,
    returnDate: null,
    quantity: 1,
    pickupLocation: "",
    destination: "",
    specialRequests: "",
  });

  const [availability, setAvailability] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [datesChanged, setDatesChanged] = useState(false);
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
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      setAuthToken(token);
      const res = await api.get("/vehicle-bookings/my-bookings");
      setBookings(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  // PDF Download Functions
  const downloadSingleBookingPDF = async (booking) => {
    setDownloadingPdf(true);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/vehicle-bookings/download-pdf/${booking._id}`, {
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
      a.download = `vehicle_booking_${booking.bookingCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      setSnackbar({
        open: true,
        message: "Vehicle booking slip downloaded successfully!",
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
      
      const response = await fetch(`http://localhost:5000/api/vehicle-bookings/download-all-pdf`, {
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
      a.download = 'all_my_vehicle_bookings.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      setSnackbar({
        open: true,
        message: "All vehicle bookings downloaded successfully!",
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

  // Handle Edit Click
  const handleEditClick = (booking) => {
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
      pickupDate: new Date(booking.pickupDate),
      returnDate: new Date(booking.returnDate),
      quantity: booking.quantity,
      pickupLocation: booking.pickupLocation,
      destination: booking.destination || "",
      specialRequests: booking.specialRequests || "",
    });

    setEditDialogOpen(true);
    setAvailability(null);
    setHasChanges(false);
    setDatesChanged(false);
  };

  // Check if form has changes
  const checkForChanges = (newForm) => {
    if (!selectedBooking) return false;

    const pickupChanged =
      newForm.pickupDate?.toDateString() !== new Date(selectedBooking.pickupDate).toDateString();
    const returnChanged =
      newForm.returnDate?.toDateString() !== new Date(selectedBooking.returnDate).toDateString();
    const quantityChanged = newForm.quantity !== selectedBooking.quantity;
    const locationChanged = newForm.pickupLocation !== selectedBooking.pickupLocation;
    const destinationChanged = newForm.destination !== (selectedBooking.destination || "");
    const requestsChanged = newForm.specialRequests !== (selectedBooking.specialRequests || "");

    setDatesChanged(pickupChanged || returnChanged || quantityChanged);

    return (
      pickupChanged ||
      returnChanged ||
      quantityChanged ||
      locationChanged ||
      destinationChanged ||
      requestsChanged
    );
  };

  // Handle form field changes
  const handleEditFormChange = (field, value) => {
    const newForm = { ...editForm, [field]: value };
    setEditForm(newForm);
    setHasChanges(checkForChanges(newForm));
    setAvailability(null);
  };

  // Check Availability for Edit
  const checkAvailability = async () => {
    if (!editForm.pickupDate || !editForm.returnDate) {
      setSnackbar({ open: true, message: "Please select pickup and return dates", severity: "warning" });
      return;
    }

    if (editForm.returnDate <= editForm.pickupDate) {
      setSnackbar({ open: true, message: "Return date must be after pickup date", severity: "warning" });
      return;
    }

    setCheckingAvailability(true);
    try {
      const formattedPickup = editForm.pickupDate.toISOString().split("T")[0];
      const formattedReturn = editForm.returnDate.toISOString().split("T")[0];

      const res = await api.get("/vehicle-bookings/availability", {
        params: {
          centerId: selectedBooking.centerId,
          vehicleId: selectedBooking.vehicleId,
          pickupDate: formattedPickup,
          returnDate: formattedReturn,
          quantity: editForm.quantity,
          excludeBookingId: selectedBooking._id,
        },
      });

      setAvailability(res.data);

      setSnackbar({
        open: true,
        message: res.data.available
          ? `✓ Available! ${res.data.remaining} vehicles available`
          : `✗ Only ${res.data.remaining} vehicles available`,
        severity: res.data.available ? "success" : "warning",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to check availability",
        severity: "error",
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  // Handle Edit Submit
  const handleEditSubmit = async () => {
    if (!editForm.pickupDate || !editForm.returnDate) {
      setSnackbar({ open: true, message: "Please select pickup and return dates", severity: "error" });
      return;
    }

    if (!editForm.pickupLocation) {
      setSnackbar({ open: true, message: "Please enter pickup location", severity: "error" });
      return;
    }

    if (datesChanged && !availability?.available) {
      setSnackbar({
        open: true,
        message: "Please check availability for the new dates/quantity first",
        severity: "error",
      });
      return;
    }

    setUpdating(true);
    try {
      const updateData = {
        pickupDate: editForm.pickupDate.toISOString(),
        returnDate: editForm.returnDate.toISOString(),
        quantity: editForm.quantity,
        pickupLocation: editForm.pickupLocation,
        destination: editForm.destination,
        specialRequests: editForm.specialRequests,
      };

      await api.put(`/vehicle-bookings/${selectedBooking._id}`, updateData);

      setSnackbar({ open: true, message: "Booking updated successfully!", severity: "success" });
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
    try {
      await api.put(`/vehicle-bookings/${selectedBooking._id}/cancel`);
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
    try {
      await api.delete(`/vehicle-bookings/${selectedBooking._id}`);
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
          {/* Header with Back Button and PDF Actions */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2, flexWrap: "wrap" }}>
            <Tooltip title="Go Back">
              <IconButton
                onClick={handleBack}
                sx={{
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 1.5,
                  "&:hover": {
                    bgcolor: COLORS.lightBg,
                    borderColor: COLORS.dark,
                  },
                }}
              >
                <ArrowBackIcon sx={{ fontSize: 20, color: COLORS.dark }} />
              </IconButton>
            </Tooltip>

            <Box>
              <Typography variant="h5" fontWeight={800} sx={{ color: COLORS.dark }}>
                My Vehicle Bookings
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                {bookings.length} booking{bookings.length !== 1 ? "s" : ""} total
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }} />

            {/* Download All PDF Button */}
            {bookings.length > 0 && (
              <Tooltip title="Download All Bookings as PDF">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={downloadAllBookingsPDF}
                  disabled={downloadingAllPdf}
                  startIcon={downloadingAllPdf ? <CircularProgress size={16} /> : <DownloadIcon />}
                  sx={{
                    borderColor: COLORS.dark,
                    color: COLORS.dark,
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: COLORS.darkHover,
                      bgcolor: COLORS.lightBg,
                    },
                  }}
                >
                  {downloadingAllPdf ? "Downloading..." : "Download All"}
                </Button>
              </Tooltip>
            )}

            <Tooltip title="Refresh">
              <IconButton
                onClick={loadBookings}
                size="small"
                sx={{
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 1.5,
                  "&:hover": { bgcolor: COLORS.lightBg },
                }}
              >
                <RefreshIcon sx={{ fontSize: 18, color: COLORS.dark }} />
              </IconButton>
            </Tooltip>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {/* Tabs - Compact */}
          <Paper
            sx={{
              mb: 2,
              p: 0.5,
              bgcolor: COLORS.white,
              borderRadius: 2,
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <Tabs
              value={tab}
              onChange={(e, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                minHeight: 40,
                "& .MuiTabs-indicator": { backgroundColor: COLORS.dark, height: 2 },
                "& .MuiTab-root": {
                  fontWeight: 600,
                  textTransform: "none",
                  minHeight: 40,
                  fontSize: "0.8rem",
                  px: 2,
                },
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
            <Paper
              sx={{
                p: 4,
                textAlign: "center",
                bgcolor: COLORS.white,
                borderRadius: 2,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <DirectionsCarIcon sx={{ fontSize: 48, color: COLORS.textMuted, mb: 1 }} />
              <Typography variant="body1" sx={{ color: COLORS.textMuted, fontWeight: 600 }} gutterBottom>
                No vehicle bookings found
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                {tab === "all" ? "You haven't made any vehicle bookings yet" : `No ${tab} vehicle bookings`}
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={1.5}>
              {filteredBookings.map((booking) => (
                <Grid item xs={12} key={booking._id}>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                    {/* COMPACT BOX CARD */}
                    <Box
                      sx={{
                        bgcolor: COLORS.white,
                        borderRadius: 1.5,
                        border: `1px solid ${COLORS.border}`,
                        boxShadow: COLORS.shadow,
                        overflow: "hidden",
                        transition: "all 0.2s",
                        "&:hover": {
                          borderColor: COLORS.dark,
                          boxShadow: "0 2px 12px rgba(13,71,161,0.12)",
                        },
                      }}
                    >
                      <Box sx={{ p: 1.5 }}>
                        <Grid container spacing={1.5} alignItems="center">
                          {/* LEFT - Vehicle Info */}
                          <Grid item xs={12} sm={7}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
                              <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                                {booking.vehicleName}
                              </Typography>
                              <Chip
                                label={`${getStatusIcon(booking.status)} ${booking.status.toUpperCase()}`}
                                color={getStatusColor(booking.status)}
                                size="small"
                                sx={{ height: 20, fontSize: "0.65rem", fontWeight: 600 }}
                              />
                            </Box>

                            <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                              #{booking.bookingCode}
                            </Typography>

                            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 0.5 }}>
                              <Chip
                                label={booking.vehicleType}
                                size="small"
                                variant="outlined"
                                sx={{ height: 24, fontSize: "0.7rem", borderColor: COLORS.border, color: COLORS.dark }}
                              />
                              <Chip
                                label={`${booking.quantity} vehicle${booking.quantity > 1 ? "s" : ""}`}
                                size="small"
                                variant="outlined"
                                sx={{ height: 24, fontSize: "0.7rem", borderColor: COLORS.border, color: COLORS.dark }}
                              />
                            </Box>

                            <Box sx={{ display: "flex", gap: 2, mt: 0.75, flexWrap: "wrap" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <CalendarTodayIcon sx={{ fontSize: 12, color: COLORS.textMuted }} />
                                <Typography variant="caption" sx={{ color: COLORS.dark, fontWeight: 500 }}>
                                  {formatDate(booking.pickupDate)} - {formatDate(booking.returnDate)}
                                </Typography>
                              </Box>
                              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                                {booking.totalDays} day{booking.totalDays > 1 ? "s" : ""}
                              </Typography>
                            </Box>

                            <Typography variant="caption" sx={{ color: COLORS.textMuted, display: "block", mt: 0.5 }}>
                              📍 {booking.pickupLocation}
                            </Typography>
                          </Grid>

                          {/* RIGHT - Price & Actions */}
                          <Grid item xs={12} sm={5}>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: { xs: "flex-start", sm: "flex-end" },
                                gap: 2,
                                flexWrap: "wrap",
                              }}
                            >
                              <Box sx={{ textAlign: "right" }}>
                                <Typography variant="h6" sx={{ color: COLORS.dark, fontSize: "1rem" }} fontWeight={700}>
                                  Rs. {booking.totalAmount?.toLocaleString()}
                                </Typography>
                                <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                                  {booking.pricePerDay?.toLocaleString()} / day
                                </Typography>
                              </Box>

                              <Box sx={{ display: "flex", gap: 0.5 }}>
                                {/* PDF Download Button */}
                                <Tooltip title="Download Booking Slip (PDF)">
                                  <IconButton
                                    size="small"
                                    onClick={() => downloadSingleBookingPDF(booking)}
                                    disabled={downloadingPdf}
                                    sx={{ color: "#d32f2f", p: 0.5 }}
                                  >
                                    <PictureAsPdfIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>

                                <Tooltip title="Details">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setSelectedBooking(booking);
                                      setDetailsDialogOpen(true);
                                    }}
                                    sx={{ color: COLORS.dark, p: 0.5 }}
                                  >
                                    <VisibilityIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>

                                {booking.status === "pending" && (
                                  <>
                                    <Tooltip title="Edit">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleEditClick(booking)}
                                        sx={{ color: COLORS.dark, p: 0.5 }}
                                      >
                                        <EditIcon sx={{ fontSize: 18 }} />
                                      </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Cancel">
                                      <IconButton
                                        size="small"
                                        onClick={() => {
                                          setSelectedBooking(booking);
                                          setCancelDialogOpen(true);
                                        }}
                                        sx={{ color: "#f57c00", p: 0.5 }}
                                      >
                                        <CancelIcon sx={{ fontSize: 18 }} />
                                      </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => {
                                          setSelectedBooking(booking);
                                          setDeleteDialogOpen(true);
                                        }}
                                        sx={{ color: "#d32f2f", p: 0.5 }}
                                      >
                                        <DeleteIcon sx={{ fontSize: 18 }} />
                                      </IconButton>
                                    </Tooltip>
                                  </>
                                )}
                              </Box>
                            </Box>
                          </Grid>
                        </Grid>
                      </Box>
                    </Box>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}

          {/* DETAILS DIALOG with PDF Button */}
          <Dialog
            open={detailsDialogOpen}
            onClose={() => setDetailsDialogOpen(false)}
            maxWidth="xs"
            fullWidth
            PaperProps={{ sx: { borderRadius: 2, border: `1px solid ${COLORS.border}` } }}
          >
            <DialogTitle sx={{ bgcolor: COLORS.lightBg, py: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark }}>
                Booking Details
              </Typography>
            </DialogTitle>

            <DialogContent dividers sx={{ py: 1.5 }}>
              {selectedBooking && (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="body2" fontWeight={700} sx={{ color: COLORS.dark }}>
                      {selectedBooking.vehicleName}
                    </Typography>
                    <Chip
                      label={`${getStatusIcon(selectedBooking.status)} ${selectedBooking.status.toUpperCase()}`}
                      color={getStatusColor(selectedBooking.status)}
                      size="small"
                      sx={{ height: 20, fontSize: "0.65rem" }}
                    />
                  </Box>

                  <Divider />

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Booking Code</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedBooking.bookingCode}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Vehicle Type</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedBooking.vehicleType}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Pickup Date</Typography>
                    <Typography variant="body2" fontWeight={500}>{formatFullDate(selectedBooking.pickupDate)}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Return Date</Typography>
                    <Typography variant="body2" fontWeight={500}>{formatFullDate(selectedBooking.returnDate)}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Quantity</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedBooking.quantity}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Pickup Location</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedBooking.pickupLocation}</Typography>
                  </Box>

                  {selectedBooking.destination && (
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Destination</Typography>
                      <Typography variant="body2" fontWeight={500}>{selectedBooking.destination}</Typography>
                    </Box>
                  )}

                  <Divider />

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2" sx={{ color: COLORS.textMuted }}>Total Amount</Typography>
                    <Typography variant="h6" sx={{ color: COLORS.dark }} fontWeight={700}>
                      Rs. {selectedBooking.totalAmount?.toLocaleString()}
                    </Typography>
                  </Box>

                  {selectedBooking.specialRequests && (
                    <>
                      <Divider />
                      <Box>
                        <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Special Requests</Typography>
                        <Typography variant="body2" sx={{ bgcolor: COLORS.lightBg, p: 1, borderRadius: 1, mt: 0.5 }}>
                          {selectedBooking.specialRequests}
                        </Typography>
                      </Box>
                    </>
                  )}
                </Box>
              )}
            </DialogContent>

            <DialogActions sx={{ p: 1.5, justifyContent: "space-between" }}>
              <Button
                onClick={() => setDetailsDialogOpen(false)}
                size="small"
                sx={{
                  color: COLORS.dark,
                  fontWeight: 600,
                  "&:hover": { bgcolor: COLORS.lightBg },
                }}
              >
                Close
              </Button>
              
              {selectedBooking && (
                <Button
                  onClick={() => {
                    setDetailsDialogOpen(false);
                    downloadSingleBookingPDF(selectedBooking);
                  }}
                  size="small"
                  startIcon={<PictureAsPdfIcon />}
                  sx={{
                    bgcolor: "#d32f2f",
                    color: "white",
                    fontWeight: 600,
                    "&:hover": { bgcolor: "#b71c1c" },
                  }}
                >
                  Download PDF
                </Button>
              )}
            </DialogActions>
          </Dialog>

          {/* EDIT DIALOG - Compact */}
          <Dialog
            open={editDialogOpen}
            onClose={() => setEditDialogOpen(false)}
            maxWidth="sm"
            fullWidth
            PaperProps={{ sx: { borderRadius: 2, border: `1px solid ${COLORS.border}` } }}
          >
            <DialogTitle sx={{ bgcolor: COLORS.lightBg, py: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark }}>
                Edit Booking
              </Typography>
            </DialogTitle>

            <DialogContent dividers sx={{ py: 1.5 }}>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Pickup Date"
                    value={editForm.pickupDate}
                    onChange={(date) => handleEditFormChange("pickupDate", date)}
                    slotProps={{ textField: { size: "small", fullWidth: true, required: true } }}
                    minDate={new Date()}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Return Date"
                    value={editForm.returnDate}
                    onChange={(date) => handleEditFormChange("returnDate", date)}
                    slotProps={{ textField: { size: "small", fullWidth: true, required: true } }}
                    minDate={editForm.pickupDate || new Date()}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Vehicles"
                    type="number"
                    value={editForm.quantity}
                    onChange={(e) => handleEditFormChange("quantity", Math.max(1, parseInt(e.target.value) || 1))}
                    InputProps={{ inputProps: { min: 1 } }}
                  />
                </Grid>

                {datesChanged && (
                  <Grid item xs={6}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="small"
                      onClick={checkAvailability}
                      disabled={checkingAvailability || !editForm.pickupDate || !editForm.returnDate}
                      sx={{
                        height: "40px",
                        bgcolor: COLORS.dark,
                        fontWeight: 600,
                        "&:hover": { bgcolor: COLORS.darkHover },
                      }}
                    >
                      {checkingAvailability ? "Checking..." : "Check"}
                    </Button>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Pickup Location"
                    value={editForm.pickupLocation}
                    onChange={(e) => handleEditFormChange("pickupLocation", e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationOnIcon sx={{ fontSize: 18, color: COLORS.dark }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Destination (Optional)"
                    value={editForm.destination}
                    onChange={(e) => handleEditFormChange("destination", e.target.value)}
                    multiline
                    rows={2}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                    label="Special Requests"
                    value={editForm.specialRequests}
                    onChange={(e) => handleEditFormChange("specialRequests", e.target.value)}
                  />
                </Grid>
              </Grid>
            </DialogContent>

            <DialogActions sx={{ p: 1.5 }}>
              <Button
                onClick={() => setEditDialogOpen(false)}
                size="small"
                sx={{ color: COLORS.textMuted }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleEditSubmit}
                variant="contained"
                size="small"
                disabled={updating || !hasChanges || (datesChanged && !availability?.available)}
                sx={{
                  bgcolor: COLORS.dark,
                  fontWeight: 600,
                  "&:hover": { bgcolor: COLORS.darkHover },
                }}
              >
                {updating ? <CircularProgress size={20} /> : "Update"}
              </Button>
            </DialogActions>
          </Dialog>

          {/* CANCEL DIALOG */}
          <Dialog
            open={cancelDialogOpen}
            onClose={() => setCancelDialogOpen(false)}
            PaperProps={{ sx: { borderRadius: 2 } }}
          >
            <DialogTitle sx={{ py: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700}>Cancel Booking?</Typography>
            </DialogTitle>
            <DialogContent>
              <Alert severity="warning" sx={{ fontSize: "0.8rem" }}>Are you sure you want to cancel this booking?</Alert>
              {selectedBooking && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" display="block">{selectedBooking.vehicleName}</Typography>
                  <Typography variant="caption" display="block" color="text.secondary">#{selectedBooking.bookingCode}</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 1.5 }}>
              <Button onClick={() => setCancelDialogOpen(false)} size="small">No</Button>
              <Button onClick={handleCancel} color="warning" variant="contained" size="small">Yes, Cancel</Button>
            </DialogActions>
          </Dialog>

          {/* DELETE DIALOG */}
          <Dialog
            open={deleteDialogOpen}
            onClose={() => setDeleteDialogOpen(false)}
            PaperProps={{ sx: { borderRadius: 2 } }}
          >
            <DialogTitle sx={{ py: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700}>Delete Booking?</Typography>
            </DialogTitle>
            <DialogContent>
              <Alert severity="error" sx={{ fontSize: "0.8rem" }}>This action cannot be undone.</Alert>
              {selectedBooking && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>{selectedBooking.vehicleName}</Typography>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 1.5 }}>
              <Button onClick={() => setDeleteDialogOpen(false)} size="small">Cancel</Button>
              <Button onClick={handleDelete} color="error" variant="contained" size="small">Delete</Button>
            </DialogActions>
          </Dialog>

          {/* Snackbar */}
          <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          >
            <Alert severity={snackbar.severity} variant="filled" sx={{ fontSize: "0.8rem" }}>
              {snackbar.message}
            </Alert>
          </Snackbar>
        </Container>
      </Box>
    </LocalizationProvider>
  );
}