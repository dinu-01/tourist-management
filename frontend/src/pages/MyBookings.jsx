// frontend/src/pages/TouristDashboard.jsx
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
import RefreshIcon from "@mui/icons-material/Refresh";
import HotelIcon from "@mui/icons-material/Hotel";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PeopleIcon from "@mui/icons-material/People";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import EditIcon from "@mui/icons-material/Edit";
import ReceiptIcon from "@mui/icons-material/Receipt";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";

export default function TouristDashboard() {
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
  
  // Dialog states
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingAllPdf, setDownloadingAllPdf] = useState(false);
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    checkInDate: null,
    checkOutDate: null,
    numberOfGuests: 1,
    numberOfRooms: 1,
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
    setError("");
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      setAuthToken(token);

      const res = await api.get("/bookings/my-bookings");
      setBookings(Array.isArray(res.data) ? res.data : []);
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
      
      const response = await fetch(`http://localhost:5000/api/bookings/download-pdf/${booking._id}`, {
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
      a.download = `booking_${booking.bookingCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      setSnackbar({
        open: true,
        message: "Booking slip downloaded successfully!",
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
      
      const response = await fetch(`http://localhost:5000/api/bookings/my-bookings?downloadAll=pdf`, {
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
      a.download = 'all_my_bookings.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      
      setSnackbar({
        open: true,
        message: "All bookings downloaded successfully!",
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

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setDetailsDialogOpen(true);
  };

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
      checkInDate: new Date(booking.checkInDate),
      checkOutDate: new Date(booking.checkOutDate),
      numberOfGuests: booking.numberOfGuests,
      numberOfRooms: booking.numberOfRooms,
      specialRequests: booking.specialRequests || "",
    });
    
    setEditDialogOpen(true);
    setAvailability(null);
    setHasChanges(false);
    setDatesChanged(false);
  };

  const checkForChanges = (newForm) => {
    if (!selectedBooking) return false;
    
    const checkInChanged = newForm.checkInDate?.toDateString() !== new Date(selectedBooking.checkInDate).toDateString();
    const checkOutChanged = newForm.checkOutDate?.toDateString() !== new Date(selectedBooking.checkOutDate).toDateString();
    const guestsChanged = newForm.numberOfGuests !== selectedBooking.numberOfGuests;
    const roomsChanged = newForm.numberOfRooms !== selectedBooking.numberOfRooms;
    const requestsChanged = newForm.specialRequests !== (selectedBooking.specialRequests || "");
    
    setDatesChanged(checkInChanged || checkOutChanged || guestsChanged || roomsChanged);
    
    return checkInChanged || checkOutChanged || guestsChanged || roomsChanged || requestsChanged;
  };

  const handleEditFormChange = (field, value) => {
    const newForm = { ...editForm, [field]: value };
    setEditForm(newForm);
    setHasChanges(checkForChanges(newForm));
    setAvailability(null);
  };

  const checkAvailability = async () => {
    if (!editForm.checkInDate || !editForm.checkOutDate) {
      setSnackbar({
        open: true,
        message: "Please select check-in and check-out dates",
        severity: "warning",
      });
      return;
    }

    if (editForm.checkOutDate <= editForm.checkInDate) {
      setSnackbar({
        open: true,
        message: "Check-out date must be after check-in date",
        severity: "warning",
      });
      return;
    }

    setCheckingAvailability(true);
    try {
      const formattedCheckIn = editForm.checkInDate.toISOString().split('T')[0];
      const formattedCheckOut = editForm.checkOutDate.toISOString().split('T')[0];
      
      const res = await api.get("/bookings/availability", {
        params: {
          hotelId: selectedBooking.hotelId,
          roomId: selectedBooking.roomId,
          checkInDate: formattedCheckIn,
          checkOutDate: formattedCheckOut,
          numberOfRooms: editForm.numberOfRooms,
          excludeBookingId: selectedBooking._id
        }
      });
      
      setAvailability(res.data);
      
      setSnackbar({
        open: true,
        message: res.data.available ? "✓ Available!" : "✗ Not available for these dates",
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

  const handleEditSubmit = async () => {
    if (!editForm.checkInDate || !editForm.checkOutDate) {
      setSnackbar({
        open: true,
        message: "Please select check-in and check-out dates",
        severity: "error",
      });
      return;
    }

    if (datesChanged && !availability?.available) {
      setSnackbar({
        open: true,
        message: "Please check availability for the new dates first",
        severity: "error",
      });
      return;
    }

    setUpdating(true);
    try {
      const updateData = {
        checkInDate: editForm.checkInDate.toISOString(),
        checkOutDate: editForm.checkOutDate.toISOString(),
        numberOfGuests: editForm.numberOfGuests,
        numberOfRooms: editForm.numberOfRooms,
        specialRequests: editForm.specialRequests,
      };

      await api.put(`/bookings/${selectedBooking._id}`, updateData);
      
      setSnackbar({
        open: true,
        message: "Booking updated successfully!",
        severity: "success",
      });
      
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

  const handleCancelClick = (booking) => {
    if (booking.status !== "pending") {
      setSnackbar({
        open: true,
        message: "Only pending bookings can be cancelled",
        severity: "warning",
      });
      return;
    }
    setSelectedBooking(booking);
    setCancelDialogOpen(true);
  };

  const handleDeleteClick = (booking) => {
    setSelectedBooking(booking);
    setDeleteDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    try {
      await api.put(`/bookings/${selectedBooking._id}/cancel`);
      setSnackbar({
        open: true,
        message: "Booking cancelled successfully",
        severity: "success",
      });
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

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/bookings/${selectedBooking._id}`);
      setSnackbar({
        open: true,
        message: "Booking deleted successfully",
        severity: "success",
      });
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

  const calculateNights = () => {
    if (!editForm.checkInDate || !editForm.checkOutDate) return 0;
    return Math.ceil((editForm.checkOutDate - editForm.checkInDate) / (1000 * 60 * 60 * 24));
  };

  const editTotalNights = calculateNights();
  const editTotalPrice = editTotalNights * (selectedBooking?.pricePerNight || 0) * editForm.numberOfRooms;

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
            {/* Back Button */}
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
                My Bookings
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
                  px: 2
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
              <HotelIcon sx={{ fontSize: 48, color: COLORS.textMuted, mb: 1 }} />
              <Typography variant="body1" sx={{ color: COLORS.textMuted, fontWeight: 600 }} gutterBottom>
                No bookings found
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                {tab === "all" ? "You haven't made any bookings yet" : `No ${tab} bookings`}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={() => navigate("/hotels")}
                  size="small"
                  sx={{
                    bgcolor: COLORS.dark,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    borderRadius: 1.5,
                    "&:hover": { bgcolor: COLORS.darkHover },
                  }}
                >
                  Browse Hotels
                </Button>
              </Box>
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
                          {/* LEFT - Hotel Info */}
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
                              <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark, fontSize: "0.9rem" }}>
                                {booking.hotelName}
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
                                icon={<MeetingRoomIcon sx={{ fontSize: 14 }} />}
                                label={booking.roomType}
                                size="small"
                                variant="outlined"
                                sx={{ height: 24, fontSize: "0.7rem", borderColor: COLORS.border, color: COLORS.dark }}
                              />
                              <Chip
                                icon={<PeopleIcon sx={{ fontSize: 14 }} />}
                                label={`${booking.numberOfGuests} guest${booking.numberOfGuests > 1 ? "s" : ""}`}
                                size="small"
                                variant="outlined"
                                sx={{ height: 24, fontSize: "0.7rem", borderColor: COLORS.border, color: COLORS.dark }}
                              />
                              <Chip
                                label={`${booking.numberOfRooms} room${booking.numberOfRooms > 1 ? "s" : ""}`}
                                size="small"
                                variant="outlined"
                                sx={{ height: 24, fontSize: "0.7rem", borderColor: COLORS.border, color: COLORS.dark }}
                              />
                            </Box>

                            <Box sx={{ display: "flex", gap: 2, mt: 0.75 }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <CalendarTodayIcon sx={{ fontSize: 12, color: COLORS.textMuted }} />
                                <Typography variant="caption" sx={{ color: COLORS.dark, fontWeight: 500 }}>
                                  {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                                </Typography>
                              </Box>
                              <Typography variant="caption" sx={{ color: COLORS.textMuted }}>
                                {booking.totalNights} night{booking.totalNights > 1 ? "s" : ""}
                              </Typography>
                            </Box>
                          </Grid>

                          {/* RIGHT - Price & Actions */}
                          <Grid item xs={12} sm={6}>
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
                                  {booking.pricePerNight?.toLocaleString()} / night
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
                                    onClick={() => handleViewDetails(booking)}
                                    sx={{ color: COLORS.dark, p: 0.5 }}
                                  >
                                    <VisibilityIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </Tooltip>

                                <Tooltip title="View Hotel">
                                  <IconButton
                                    size="small"
                                    onClick={() => navigate(`/hotel-tourist/${booking.hotelId}`)}
                                    sx={{ color: COLORS.dark, p: 0.5 }}
                                  >
                                    <HotelIcon sx={{ fontSize: 18 }} />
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
                                        onClick={() => handleCancelClick(booking)}
                                        sx={{ color: "#f57c00", p: 0.5 }}
                                      >
                                        <CancelIcon sx={{ fontSize: 18 }} />
                                      </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Delete">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleDeleteClick(booking)}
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

          {/* DETAILS DIALOG with PDF button */}
          <Dialog
            open={detailsDialogOpen}
            onClose={() => setDetailsDialogOpen(false)}
            maxWidth="xs"
            fullWidth
            PaperProps={{ sx: { borderRadius: 2, border: `1px solid ${COLORS.border}` } }}
          >
            <DialogTitle sx={{ bgcolor: COLORS.lightBg, py: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ color: COLORS.dark }}>
                <ReceiptIcon sx={{ fontSize: 18, mr: 1, verticalAlign: "middle" }} />
                Booking Details
              </Typography>
            </DialogTitle>

            <DialogContent dividers sx={{ py: 1.5 }}>
              {selectedBooking && (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="body2" fontWeight={700} sx={{ color: COLORS.dark }}>
                      {selectedBooking.hotelName}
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
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Room Type</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedBooking.roomType}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Check-in</Typography>
                    <Typography variant="body2" fontWeight={500}>{formatFullDate(selectedBooking.checkInDate)}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Check-out</Typography>
                    <Typography variant="body2" fontWeight={500}>{formatFullDate(selectedBooking.checkOutDate)}</Typography>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="caption" sx={{ color: COLORS.textMuted }}>Guests / Rooms</Typography>
                    <Typography variant="body2" fontWeight={500}>{selectedBooking.numberOfGuests} / {selectedBooking.numberOfRooms}</Typography>
                  </Box>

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
                    label="Check-in"
                    value={editForm.checkInDate}
                    onChange={(date) => handleEditFormChange('checkInDate', date)}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                    minDate={new Date()}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Check-out"
                    value={editForm.checkOutDate}
                    onChange={(date) => handleEditFormChange('checkOutDate', date)}
                    slotProps={{ textField: { size: "small", fullWidth: true } }}
                    minDate={editForm.checkInDate || new Date()}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Guests"
                    type="number"
                    value={editForm.numberOfGuests}
                    onChange={(e) => handleEditFormChange('numberOfGuests', Math.max(1, parseInt(e.target.value) || 1))}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Rooms"
                    type="number"
                    value={editForm.numberOfRooms}
                    onChange={(e) => handleEditFormChange('numberOfRooms', Math.max(1, parseInt(e.target.value) || 1))}
                  />
                </Grid>

                {datesChanged && (
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="small"
                      onClick={checkAvailability}
                      disabled={checkingAvailability}
                      sx={{
                        bgcolor: COLORS.dark,
                        fontWeight: 600,
                        "&:hover": { bgcolor: COLORS.darkHover },
                      }}
                    >
                      {checkingAvailability ? "Checking..." : "Check Availability"}
                    </Button>
                  </Grid>
                )}

                {editForm.checkInDate && editForm.checkOutDate && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 1, bgcolor: COLORS.lightBg, borderRadius: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="caption">Total:</Typography>
                        <Typography variant="subtitle2" fontWeight={700} sx={{ color: COLORS.dark }}>
                          Rs. {editTotalPrice.toLocaleString()} ({editTotalNights} nights)
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                    label="Special Requests"
                    value={editForm.specialRequests}
                    onChange={(e) => handleEditFormChange('specialRequests', e.target.value)}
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

          {/* CANCEL DIALOG - Compact */}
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
                  <Typography variant="caption" display="block">{selectedBooking.hotelName}</Typography>
                  <Typography variant="caption" display="block" color="text.secondary">#{selectedBooking.bookingCode}</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 1.5 }}>
              <Button onClick={() => setCancelDialogOpen(false)} size="small">No</Button>
              <Button onClick={handleCancelConfirm} color="warning" variant="contained" size="small">Yes, Cancel</Button>
            </DialogActions>
          </Dialog>

          {/* DELETE DIALOG - Compact */}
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
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>{selectedBooking.hotelName}</Typography>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 1.5 }}>
              <Button onClick={() => setDeleteDialogOpen(false)} size="small">Cancel</Button>
              <Button onClick={handleDeleteConfirm} color="error" variant="contained" size="small">Delete</Button>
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