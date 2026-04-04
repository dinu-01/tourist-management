// frontend/src/pages/HotelDashboard.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Stack,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Divider,
  Fab,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  useMediaQuery,
  useTheme,
  Avatar,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Tabs,
  Tab,
  Menu,
  MenuItem,
  LinearProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api, setAuthToken } from "../services/api";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

// Icons
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import HotelIcon from "@mui/icons-material/Hotel";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import LogoutIcon from "@mui/icons-material/Logout";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PendingIcon from "@mui/icons-material/Pending";
import HomeIcon from "@mui/icons-material/Home";
import SettingsIcon from "@mui/icons-material/Settings";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleIcon from "@mui/icons-material/People";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

const API_BASE = "http://localhost:5000";
const drawerWidth = 280;

export default function HotelDashboard() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  // ✅ Theme tokens (Blue/White - Box Type)
  const COLORS = {
    dark: "#0D47A1",
    dark2: "#0b3a86",
    primary: "#1976D2",
    light: "#E3F2FD",
    border: "rgba(13,71,161,0.12)",
    shadow: "0 2px 8px rgba(0,0,0,0.06)",
    text: "#0f172a",
    muted: "rgba(15,23,42,0.68)",
    glass: "#ffffff",
  };

  // Hotels
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Dashboard Stats
  const [stats, setStats] = useState({
    totalHotels: 0,
    totalRooms: 0,
    availableRooms: 0,
    bookedRooms: 0,
    pendingBookings: 0,
    monthlyIncome: 0,
    totalCustomers: 0,
  });

  // Bookings
  const [bookings, setBookings] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingsDialogOpen, setBookingsDialogOpen] = useState(false);
  const [bookingDetailsOpen, setBookingDetailsOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bookingTab, setBookingTab] = useState("pending");

  // Report Dialog
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Menu
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAuthToken(token);
    loadHotels();
    // eslint-disable-next-line
  }, []);

  const loadHotels = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/hotels/my");
      const hotelsData = Array.isArray(res.data) ? res.data : [];
      setHotels(hotelsData);
      
      // Load stats after hotels are loaded
      await loadStats(hotelsData);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load hotels");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async (hotelsData) => {
    try {
      let totalRooms = 0;
      let availableRooms = 0;
      let bookedRooms = 0;
      let pendingBookings = 0;
      let monthlyIncome = 0;
      let uniqueCustomers = new Set();

      const today = new Date();
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      for (const hotel of hotelsData) {
        // Calculate rooms
        const hotelRooms = hotel.rooms || [];
        totalRooms += hotelRooms.length;
        
        hotelRooms.forEach(room => {
          availableRooms += room.availableRoomCount || 0;
        });

        // Fetch bookings for this hotel
        try {
          const bookingsRes = await api.get(`/bookings/hotel/${hotel._id}`);
          const hotelBookings = bookingsRes.data || [];
          
          // Count pending bookings
          pendingBookings += hotelBookings.filter(b => b.status === "pending").length;
          
          // Calculate monthly income from confirmed bookings
          const monthlyBookings = hotelBookings.filter(b => {
            const bookingDate = new Date(b.createdAt);
            return b.status === "confirmed" && bookingDate >= monthStart && bookingDate <= monthEnd;
          });
          monthlyIncome += monthlyBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
          
          // Add unique customers
          hotelBookings.forEach(b => {
            if (b.touristId) uniqueCustomers.add(b.touristId.toString());
          });
        } catch (err) {
          console.log(`No bookings for hotel: ${hotel.hotelName}`);
        }
      }
      
      // Calculate booked rooms (total rooms - available rooms)
      bookedRooms = totalRooms - availableRooms;

      setStats({
        totalHotels: hotelsData.length,
        totalRooms,
        availableRooms,
        bookedRooms,
        pendingBookings,
        monthlyIncome,
        totalCustomers: uniqueCustomers.size,
      });
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  const loadHotelBookings = async (hotelId) => {
    try {
      const res = await api.get(`/bookings/hotel/${hotelId}`);
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to load bookings",
        severity: "error",
      });
    }
  };

  // Generate Report Function
  const fetchReportData = async () => {
    setReportLoading(true);
    try {
      const hotelsData = hotels;
      
      if (hotelsData.length === 0) {
        setReportData({
          currentDate: new Date().toLocaleDateString(),
          dailyIncome: 0,
          weeklyIncome: 0,
          monthlyIncome: 0,
          mostBookedRoom: null,
          cancelledBookingsCount: 0,
          totalHotels: 0,
          totalRooms: 0,
          totalBookings: 0,
        });
        setReportLoading(false);
        return;
      }
      
      // Fetch all bookings for all hotels
      let allBookings = [];
      for (const hotel of hotelsData) {
        try {
          const bookingsRes = await api.get(`/bookings/hotel/${hotel._id}`);
          const hotelBookings = bookingsRes.data || [];
          
          const bookingsWithHotel = hotelBookings.map(booking => ({
            ...booking,
            hotelName: hotel.hotelName,
          }));
          
          allBookings = [...allBookings, ...bookingsWithHotel];
        } catch (err) {
          console.log(`No bookings for hotel: ${hotel.hotelName}`);
        }
      }
      
      // Date calculations
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      monthStart.setHours(0, 0, 0, 0);
      
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);
      
      // Filter confirmed bookings for income
      const confirmedBookings = allBookings.filter(b => b.status === "confirmed");
      
      // Daily income
      const dailyBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= today && bookingDate <= todayEnd;
      });
      const dailyIncome = dailyBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      // Weekly income
      const weeklyBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= weekStart;
      });
      const weeklyIncome = weeklyBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      // Monthly income
      const monthlyBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= monthStart;
      });
      const monthlyIncome = monthlyBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      // Find most booked room type
      const roomBookings = {};
      confirmedBookings.forEach(b => {
        const roomType = b.roomType;
        if (!roomBookings[roomType]) {
          roomBookings[roomType] = { name: roomType, count: 0 };
        }
        roomBookings[roomType].count += b.numberOfRooms || 1;
      });
      
      let mostBookedRoom = null;
      let maxCount = 0;
      Object.values(roomBookings).forEach(r => {
        if (r.count > maxCount) {
          maxCount = r.count;
          mostBookedRoom = r;
        }
      });
      
      // Count cancelled bookings
      const cancelledBookings = allBookings.filter(b => b.status === "cancelled");
      
      const reportDataObj = {
        currentDate: today.toLocaleDateString(),
        dailyIncome,
        weeklyIncome,
        monthlyIncome,
        mostBookedRoom,
        cancelledBookingsCount: cancelledBookings.length,
        totalHotels: hotelsData.length,
        totalRooms: hotelsData.reduce((sum, h) => sum + (h.rooms?.length || 0), 0),
        totalBookings: allBookings.length,
      };
      
      setReportData(reportDataObj);
    } catch (err) {
      console.error("Error fetching report data:", err);
      setSnackbar({ open: true, message: "Failed to generate report data", severity: "error" });
    } finally {
      setReportLoading(false);
    }
  };

  const handleOpenReportDialog = async () => {
    setReportDialogOpen(true);
    await fetchReportData();
  };

  const handleGeneratePDF = async () => {
    if (!reportData) {
      setSnackbar({ open: true, message: "No report data available", severity: "error" });
      return;
    }
    
    setGeneratingReport(true);
    try {
      const response = await api.post("/hotels/generate-report", 
        { reportData },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `hotel_earnings_report_${new Date().toISOString().split("T")[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      setSnackbar({ open: true, message: "Report downloaded successfully", severity: "success" });
      setReportDialogOpen(false);
    } catch (err) {
      console.error("Error generating PDF:", err);
      setSnackbar({ open: true, message: "Failed to generate PDF report", severity: "error" });
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleViewBookings = async (hotel) => {
    setSelectedHotel(hotel);
    await loadHotelBookings(hotel._id);
    setBookingsDialogOpen(true);
  };

  const handleViewBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setBookingDetailsOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.put(`/bookings/${selectedBooking._id}/confirm`);
      setSnackbar({ open: true, message: "Booking confirmed successfully", severity: "success" });
      setConfirmDialogOpen(false);
      setBookingDetailsOpen(false);
      if (selectedHotel) await loadHotelBookings(selectedHotel._id);
      await loadStats(hotels);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to confirm booking",
        severity: "error",
      });
    }
  };

  const handleRejectBooking = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.put(`/bookings/${selectedBooking._id}/reject`);
      setSnackbar({ open: true, message: "Booking rejected successfully", severity: "success" });
      setRejectDialogOpen(false);
      setBookingDetailsOpen(false);
      if (selectedHotel) await loadHotelBookings(selectedHotel._id);
      await loadStats(hotels);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to reject booking",
        severity: "error",
      });
    }
  };

  const handleCompleteBooking = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.put(`/bookings/${selectedBooking._id}/complete`);
      setSnackbar({ open: true, message: "Booking completed successfully", severity: "success" });
      setBookingDetailsOpen(false);
      if (selectedHotel) await loadHotelBookings(selectedHotel._id);
      await loadStats(hotels);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to complete booking",
        severity: "error",
      });
    }
  };

  const handleDeleteBooking = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.delete(`/bookings/${selectedBooking._id}/owner`);
      setSnackbar({ open: true, message: "Booking deleted successfully", severity: "success" });
      setDeleteDialogOpen(false);
      setBookingDetailsOpen(false);
      if (selectedHotel) await loadHotelBookings(selectedHotel._id);
      await loadStats(hotels);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to delete booking",
        severity: "error",
      });
    }
  };

  const deleteHotel = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.delete(`/hotels/${id}`);
      loadHotels();
      setSnackbar({ open: true, message: "Hotel deleted successfully", severity: "success" });
    } catch (e) {
      setError(e?.response?.data?.message || "Delete failed");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setAuthToken(null);
    navigate("/");
  };

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "error";
      case "completed":
        return "info";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed":
        return <CheckCircleIcon />;
      case "pending":
        return <PendingIcon />;
      case "cancelled":
        return <CancelIcon />;
      case "completed":
        return <CheckCircleIcon />;
      case "rejected":
        return <CancelIcon />;
      default:
        return <BookOnlineIcon />;
    }
  };

  const getStarRating = (rating) => "⭐".repeat(rating || 0);

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/hotel-dashboard" },
    { text: "Hotels", icon: <HotelIcon />, path: "/hotel-dashboard" },
    { text: "Bookings", icon: <BookOnlineIcon />, path: "/hotel-owner-bookings" },
    { text: "Generate Report", icon: <PictureAsPdfIcon />, action: handleOpenReportDialog },
    { text: "Home", icon: <HomeIcon />, path: "/" },
    { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
  ];

  const drawer = (
    <Box
      sx={{
        height: "100%",
        color: "white",
        background: "#1a1a2e",
      }}
    >
      <Toolbar sx={{ justifyContent: "center", py: 2 }}>
        <Avatar sx={{ bgcolor: COLORS.primary, mr: 1 }}>
          <HotelIcon />
        </Avatar>
        <Typography variant="h6" fontWeight={900} sx={{ color: "#fff", fontSize: "0.9rem" }}>
          HOTEL OWNER
        </Typography>
      </Toolbar>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

      <List sx={{ px: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => {
                if (item.action) {
                  item.action();
                } else {
                  navigate(item.path);
                }
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                py: 1,
                borderRadius: 1,
                mb: 0.3,
                "&:hover": { bgcolor: "rgba(255,255,255,0.08)" },
              }}
            >
              <ListItemIcon sx={{ color: "rgba(255,255,255,0.8)", minWidth: 36 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  color: "white",
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", my: 1.5 }} />

      <Box sx={{ p: 1.5 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            borderRadius: 1,
            fontWeight: 900,
            fontSize: "0.75rem",
            py: 0.8,
            bgcolor: "rgba(255,255,255,0.1)",
            color: "white",
            "&:hover": { bgcolor: "rgba(255,255,255,0.15)" },
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  const filteredBookings = bookings.filter((b) => (bookingTab === "all" ? true : b.status === bookingTab));

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          display: "flex",
          minHeight: "100vh",
          bgcolor: COLORS.light,
        }}
      >
        {/* App Bar for mobile */}
        <AppBar position="fixed" sx={{ display: { md: "none" }, bgcolor: COLORS.dark, boxShadow: "none", borderBottom: `1px solid ${COLORS.border}` }}>
          <Toolbar sx={{ minHeight: 56 }}>
            <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1, fontWeight: 900, fontSize: "1rem" }}>
              Hotel Dashboard
            </Typography>

            <IconButton color="inherit" onClick={handleMenuClick} size="small">
              <Avatar sx={{ width: 32, height: 32, bgcolor: COLORS.primary, fontSize: "0.8rem" }}>H</Avatar>
            </IconButton>

            <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  handleLogout();
                }}
                sx={{ fontSize: "0.8rem" }}
              >
                <LogoutIcon sx={{ mr: 1, fontSize: 18 }} /> Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Side Drawer */}
        <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: "block", md: "none" },
              "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth },
            }}
          >
            {drawer}
          </Drawer>

          <Drawer
            variant="permanent"
            sx={{
              display: { xs: "none", md: "block" },
              "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, borderRight: `1px solid ${COLORS.border}` },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>

        {/* Main */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 1.5, md: 2 },
            width: { md: `calc(100% - ${drawerWidth}px)` },
            mt: { xs: 7, md: 0 },
          }}
        >
          {/* Header */}
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Box>
              <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                Hotel Dashboard
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                Manage your hotels and bookings
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Tooltip title="Refresh">
                <IconButton
                  onClick={loadHotels}
                  size="small"
                  sx={{
                    bgcolor: COLORS.glass,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 1,
                    "&:hover": { bgcolor: COLORS.light },
                  }}
                >
                  <RefreshIcon sx={{ color: COLORS.dark, fontSize: 20 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title="Generate Report">
                <IconButton
                  onClick={handleOpenReportDialog}
                  size="small"
                  sx={{
                    bgcolor: COLORS.glass,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 1,
                    "&:hover": { bgcolor: COLORS.light },
                  }}
                >
                  <PictureAsPdfIcon sx={{ color: COLORS.dark, fontSize: 20 }} />
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => navigate("/hotel/new")}
                sx={{
                  borderRadius: 1,
                  fontWeight: 900,
                  fontSize: "0.75rem",
                  py: 0.6,
                  px: 1.5,
                  bgcolor: COLORS.dark,
                  "&:hover": { bgcolor: COLORS.dark2 },
                }}
              >
                Add Hotel
              </Button>
            </Box>
          </Box>

          {/* Dashboard Stats Cards */}
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid item xs={6} sm={4} md={3}>
              <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                <HotelIcon sx={{ color: COLORS.dark, fontSize: 28, mb: 0.5 }} />
                <Typography variant="h6" fontWeight={900}>{stats.totalHotels}</Typography>
                <Typography variant="caption" color="text.secondary">Total Hotels</Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={6} sm={4} md={3}>
              <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                <MeetingRoomIcon sx={{ color: COLORS.dark, fontSize: 28, mb: 0.5 }} />
                <Typography variant="h6" fontWeight={900}>{stats.totalRooms}</Typography>
                <Typography variant="caption" color="text.secondary">Total Rooms</Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={6} sm={4} md={3}>
              <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                <EventAvailableIcon sx={{ color: "#4caf50", fontSize: 28, mb: 0.5 }} />
                <Typography variant="h6" fontWeight={900}>{stats.availableRooms}</Typography>
                <Typography variant="caption" color="text.secondary">Available Rooms</Typography>
              </Paper>
            </Grid>
            
           
            <Grid item xs={6} sm={4} md={3}>
              <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                <PendingIcon sx={{ color: "#ff9800", fontSize: 28, mb: 0.5 }} />
                <Typography variant="h6" fontWeight={900}>{stats.pendingBookings}</Typography>
                <Typography variant="caption" color="text.secondary">Pending Bookings</Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={6} sm={4} md={3}>
              <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                <AttachMoneyIcon sx={{ color: "#4caf50", fontSize: 28, mb: 0.5 }} />
                <Typography variant="h6" fontWeight={900}>Rs. {stats.monthlyIncome.toLocaleString()}</Typography>
                <Typography variant="caption" color="text.secondary">Monthly Income</Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={6} sm={4} md={3}>
              <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                <PeopleIcon sx={{ color: COLORS.dark, fontSize: 28, mb: 0.5 }} />
                <Typography variant="h6" fontWeight={900}>{stats.totalCustomers}</Typography>
                <Typography variant="caption" color="text.secondary">Total Customers</Typography>
              </Paper>
            </Grid>
            
         
          </Grid>

          {/* Error */}
          {error && (
            <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {/* Snackbar */}
          <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: "100%", borderRadius: 1 }}>
              {snackbar.message}
            </Alert>
          </Snackbar>

          {/* Loading/Empty/Cards */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={40} thickness={4} sx={{ color: COLORS.dark }} />
            </Box>
          ) : hotels.length === 0 ? (
            <Paper
              component={motion.div}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              sx={{
                p: 3,
                textAlign: "center",
                borderRadius: 1,
                background: COLORS.glass,
                border: `1px solid ${COLORS.border}`,
                boxShadow: COLORS.shadow,
              }}
            >
              <HotelIcon sx={{ fontSize: 48, color: COLORS.dark, mb: 1 }} />
              <Typography variant="h6" fontWeight={900} gutterBottom>
                No Hotels Yet
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted, display: "block", mb: 2 }}>
                Start by adding your first hotel property
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={() => navigate("/hotel/new")}
                sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.75rem", bgcolor: COLORS.dark }}
              >
                Add Your First Hotel
              </Button>
            </Paper>
          ) : (
            <AnimatePresence>
              <Grid container spacing={1.5}>
                {hotels.map((hotel, index) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={hotel._id}>
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                      <Card
                        sx={{
                          borderRadius: 1,
                          overflow: "hidden",
                          border: `1px solid ${COLORS.border}`,
                          background: COLORS.glass,
                          boxShadow: COLORS.shadow,
                          transition: "transform 0.2s, box-shadow 0.2s",
                          "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 12px rgba(13,71,161,0.1)" },
                        }}
                      >
                        <CardMedia
                          component="img"
                          height="120"
                          image={
                            hotel.profilePicUrl
                              ? `${API_BASE}${hotel.profilePicUrl}`
                              : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=60"
                          }
                          alt={hotel.hotelName}
                          sx={{ objectFit: "cover" }}
                        />

                        <CardContent sx={{ p: 1.2 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                            <Chip
                              label={hotel.hotelCode || "HOTEL"}
                              size="small"
                              sx={{ bgcolor: COLORS.dark, color: "white", fontWeight: 800, fontSize: "0.6rem", height: 20 }}
                            />
                            <Chip label={hotel.hotelType} size="small" variant="outlined" sx={{ fontSize: "0.6rem", height: 20 }} />
                          </Box>

                          <Typography variant="body2" fontWeight={900} gutterBottom sx={{ color: COLORS.text, fontSize: "0.85rem" }}>
                            {hotel.hotelName}
                          </Typography>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, mb: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              {getStarRating(hotel.starRating)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ({hotel.starRating || 0}★)
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              {hotel.location?.city || "N/A"}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
                            <PhoneIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              {hotel.contactNumber || "-"}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
                            <Badge
                              badgeContent={
                                hotel.rooms?.reduce((acc, r) => acc + (r.availableRoomCount || 0), 0) || 0
                              }
                              color="primary"
                              sx={{ "& .MuiBadge-badge": { fontSize: "0.6rem", height: 16, minWidth: 16 } }}
                            >
                              <BookOnlineIcon sx={{ fontSize: 14, color: COLORS.primary }} />
                            </Badge>
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              {hotel.rooms?.length || 0} Rooms
                            </Typography>
                          </Box>

                          <Divider sx={{ my: 1 }} />

                          <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                              onClick={() => navigate(`/hotel/${hotel._id}`)}
                              sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.65rem", py: 0.4, px: 1, bgcolor: COLORS.dark }}
                            >
                              View
                            </Button>

                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                              onClick={() => navigate(`/hotel/${hotel._id}/edit`)}
                              sx={{
                                borderRadius: 1,
                                fontWeight: 900,
                                fontSize: "0.65rem",
                                py: 0.4,
                                px: 1,
                                borderColor: COLORS.dark,
                                color: COLORS.dark,
                              }}
                            >
                              Edit
                            </Button>

                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<BookOnlineIcon sx={{ fontSize: 14 }} />}
                              onClick={() => handleViewBookings(hotel)}
                              sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.65rem", py: 0.4, px: 1, bgcolor: COLORS.primary }}
                            >
                              Bookings
                            </Button>

                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<DeleteIcon sx={{ fontSize: 14 }} />}
                              onClick={() => deleteHotel(hotel._id, hotel.hotelName)}
                              sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.65rem", py: 0.4, px: 1, bgcolor: "#ef4444" }}
                            >
                              Del
                            </Button>
                          </Stack>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </AnimatePresence>
          )}
        </Box>

        {/* Report Dialog */}
        <Dialog open={reportDialogOpen} onClose={() => setReportDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PictureAsPdfIcon sx={{ color: COLORS.dark }} />
              <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
                Hotel Earnings Report
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent dividers sx={{ p: 2 }}>
            {reportLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress size={40} />
              </Box>
            ) : reportData ? (
              <Grid container spacing={2}>
                {/* Daily Income */}
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary">Daily Income</Typography>
                    <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                      Rs. {reportData.dailyIncome.toLocaleString()}
                    </Typography>
                  </Paper>
                </Grid>
                
                {/* Weekly Income */}
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary">Weekly Income</Typography>
                    <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                      Rs. {reportData.weeklyIncome.toLocaleString()}
                    </Typography>
                  </Paper>
                </Grid>
                
                {/* Monthly Income */}
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary">Monthly Income</Typography>
                    <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                      Rs. {reportData.monthlyIncome.toLocaleString()}
                    </Typography>
                  </Paper>
                </Grid>
                
                {/* Statistics */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="subtitle2" fontWeight={900} sx={{ mb: 1 }}>
                    Performance Statistics
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Total Hotels</Typography>
                      <Typography variant="body1" fontWeight={900}>{reportData.totalHotels}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Total Rooms</Typography>
                      <Typography variant="body1" fontWeight={900}>{reportData.totalRooms}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Total Bookings</Typography>
                      <Typography variant="body1" fontWeight={900}>{reportData.totalBookings}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Cancelled Bookings</Typography>
                      <Typography variant="body1" fontWeight={900} sx={{ color: "#f44336" }}>
                        {reportData.cancelledBookingsCount}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
                
                {/* Most Booked Room */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="subtitle2" fontWeight={900} sx={{ mb: 1 }}>
                    Most Booked Room Type
                  </Typography>
                  {reportData.mostBookedRoom ? (
                    <Paper sx={{ p: 1, bgcolor: COLORS.light, borderRadius: 1 }}>
                      <Typography variant="body2" fontWeight={900}>
                        {reportData.mostBookedRoom.name}
                      </Typography>
                      <Typography variant="caption">
                        {reportData.mostBookedRoom.count} bookings
                      </Typography>
                    </Paper>
                  ) : (
                    <Typography variant="caption" color="text.secondary">No bookings yet</Typography>
                  )}
                </Grid>
              </Grid>
            ) : (
              <Typography>No report data available</Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ bgcolor: COLORS.light, py: 1 }}>
            <Button onClick={() => setReportDialogOpen(false)} size="small">Close</Button>
            <Button 
              onClick={handleGeneratePDF} 
              variant="contained" 
              size="small"
              disabled={generatingReport || !reportData}
              startIcon={generatingReport ? <CircularProgress size={16} /> : <PictureAsPdfIcon />}
              sx={{ borderRadius: 1, bgcolor: COLORS.dark }}
            >
              {generatingReport ? "Generating..." : "Download PDF"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Bookings Dialog */}
        <Dialog open={bookingsDialogOpen} onClose={() => setBookingsDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
              Bookings - {selectedHotel?.hotelName}
            </Typography>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 2 }}>
            <Tabs
              value={bookingTab}
              onChange={(e, v) => setBookingTab(v)}
              sx={{ mb: 1.5, "& .MuiTabs-indicator": { bgcolor: COLORS.dark }, "& .MuiTab-root": { fontSize: "0.75rem", minHeight: 36 } }}
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab label="All" value="all" />
              <Tab label="Pending" value="pending" />
              <Tab label="Confirmed" value="confirmed" />
              <Tab label="Completed" value="completed" />
              <Tab label="Cancelled" value="cancelled" />
              <Tab label="Rejected" value="rejected" />
            </Tabs>

            {filteredBookings.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 3 }}>
                <Typography variant="body2" sx={{ color: COLORS.muted }}>No bookings found</Typography>
              </Box>
            ) : (
              <Grid container spacing={1}>
                {filteredBookings.map((booking) => (
                  <Grid item xs={12} key={booking._id}>
                    <Card sx={{ borderRadius: 1, border: `1px solid ${COLORS.border}`, bgcolor: COLORS.glass }}>
                      <CardContent sx={{ p: 1.5 }}>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={12} md={6}>
                            <Typography variant="body2" fontWeight={900}>
                              {booking.touristName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              Booking: {booking.bookingCode}
                            </Typography>
                            <Typography variant="caption" display="block">
                              Room: {booking.roomType} | {booking.numberOfRooms} room(s)
                            </Typography>
                            <Typography variant="caption" display="block">
                              {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} md={3}>
                            <Chip
                              icon={getStatusIcon(booking.status)}
                              label={booking.status.toUpperCase()}
                              color={getStatusColor(booking.status)}
                              size="small"
                              sx={{ fontSize: "0.65rem", height: 24 }}
                            />
                            <Typography variant="body2" sx={{ mt: 0.5, color: COLORS.dark, fontWeight: 900 }}>
                              Rs. {booking.totalAmount?.toLocaleString()}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} md={3}>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleViewBookingDetails(booking)}
                              fullWidth
                              sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.7rem", py: 0.4 }}
                            >
                              View Details
                            </Button>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </DialogContent>

          <DialogActions sx={{ bgcolor: COLORS.light, py: 1 }}>
            <Button onClick={() => setBookingsDialogOpen(false)} sx={{ fontWeight: 900, fontSize: "0.75rem" }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Booking Details Dialog */}
        <Dialog open={bookingDetailsOpen} onClose={() => setBookingDetailsOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
              Booking Details
            </Typography>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 2 }}>
            {selectedBooking && (
              <Grid container spacing={1.5}>
                <Grid item xs={12}>
                  <Chip
                    icon={getStatusIcon(selectedBooking.status)}
                    label={selectedBooking.status.toUpperCase()}
                    color={getStatusColor(selectedBooking.status)}
                    size="small"
                  />
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Booking Code</Typography>
                  <Typography variant="body2" fontWeight={900}>{selectedBooking.bookingCode}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Guest</Typography>
                  <Typography variant="body2" fontWeight={900}>{selectedBooking.touristName}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Check-in</Typography>
                  <Typography variant="body2">{new Date(selectedBooking.checkInDate).toLocaleDateString()}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Check-out</Typography>
                  <Typography variant="body2">{new Date(selectedBooking.checkOutDate).toLocaleDateString()}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Number of Rooms</Typography>
                  <Typography variant="body2">{selectedBooking.numberOfRooms}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Number of Guests</Typography>
                  <Typography variant="body2">{selectedBooking.numberOfGuests}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body1" sx={{ color: COLORS.dark, fontWeight: 900 }}>
                    Total: Rs. {selectedBooking.totalAmount?.toLocaleString()}
                  </Typography>
                </Grid>

                {selectedBooking.specialRequests && (
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary">Special Requests</Typography>
                    <Paper sx={{ p: 1, bgcolor: "rgba(13,71,161,0.04)", borderRadius: 1 }}>
                      <Typography variant="caption">{selectedBooking.specialRequests}</Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            )}
          </DialogContent>

          <DialogActions sx={{ bgcolor: COLORS.light, py: 1 }}>
            {selectedBooking?.status === "pending" && (
              <>
                <Button onClick={() => { setBookingDetailsOpen(false); setConfirmDialogOpen(true); }} variant="contained" color="success" size="small" sx={{ fontSize: "0.7rem" }}>
                  Confirm
                </Button>
                <Button onClick={() => { setBookingDetailsOpen(false); setRejectDialogOpen(true); }} variant="contained" color="warning" size="small" sx={{ fontSize: "0.7rem" }}>
                  Reject
                </Button>
                <Button onClick={() => { setBookingDetailsOpen(false); setDeleteDialogOpen(true); }} variant="outlined" color="error" size="small" sx={{ fontSize: "0.7rem" }}>
                  Delete
                </Button>
              </>
            )}
            {selectedBooking?.status === "confirmed" && (
              <Button onClick={() => { handleCompleteBooking(); }} variant="contained" color="info" size="small" sx={{ fontSize: "0.7rem" }}>
                Mark Completed
              </Button>
            )}
            <Button onClick={() => setBookingDetailsOpen(false)} sx={{ fontSize: "0.75rem" }}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Confirm Dialog */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark, fontSize: "1rem", py: 1.5 }}>Confirm Booking?</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ borderRadius: 1 }}>Are you sure you want to confirm this booking?</Alert>
          </DialogContent>
          <DialogActions sx={{ py: 1 }}>
            <Button onClick={() => setConfirmDialogOpen(false)} sx={{ fontSize: "0.75rem" }}>Cancel</Button>
            <Button onClick={handleConfirmBooking} variant="contained" color="success" size="small">Confirm</Button>
          </DialogActions>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
          <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark, fontSize: "1rem", py: 1.5 }}>Reject Booking?</DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ borderRadius: 1 }}>Are you sure you want to reject this booking?</Alert>
          </DialogContent>
          <DialogActions sx={{ py: 1 }}>
            <Button onClick={() => setRejectDialogOpen(false)} sx={{ fontSize: "0.75rem" }}>Cancel</Button>
            <Button onClick={handleRejectBooking} variant="contained" color="warning" size="small">Reject</Button>
          </DialogActions>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark, fontSize: "1rem", py: 1.5 }}>Delete Booking?</DialogTitle>
          <DialogContent>
            <Alert severity="error" sx={{ borderRadius: 1 }}>This action cannot be undone.</Alert>
          </DialogContent>
          <DialogActions sx={{ py: 1 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} sx={{ fontSize: "0.75rem" }}>Cancel</Button>
            <Button onClick={handleDeleteBooking} variant="contained" color="error" size="small">Delete</Button>
          </DialogActions>
        </Dialog>

        {/* FAB */}
        <Fab
          sx={{
            position: "fixed",
            bottom: 16,
            right: 16,
            display: { xs: "flex", md: "none" },
            bgcolor: COLORS.dark,
            width: 48,
            height: 48,
            "&:hover": { bgcolor: COLORS.dark2 },
          }}
          onClick={() => navigate("/hotel/new")}
        >
          <AddIcon sx={{ color: "white" }} />
        </Fab>
      </Box>
    </LocalizationProvider>
  );
}