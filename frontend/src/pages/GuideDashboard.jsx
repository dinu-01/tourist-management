// frontend/src/pages/GuideDashboard.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Stack,
  Chip,
  Alert,
  Divider,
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
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Snackbar,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import { motion } from "framer-motion";

// Icons
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import LogoutIcon from "@mui/icons-material/Logout";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import HomeIcon from "@mui/icons-material/Home";
import SettingsIcon from "@mui/icons-material/Settings";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PendingIcon from "@mui/icons-material/Pending";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import TourIcon from "@mui/icons-material/Tour";
import EventIcon from "@mui/icons-material/Event";
import StarIcon from "@mui/icons-material/Star";

const API_BASE = "http://localhost:5000";
const drawerWidth = 280;

export default function GuideDashboard() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const COLORS = useMemo(
    () => ({
      dark: "#0D47A1",
      dark2: "#0b3a86",
      bg: "#f5f7fb",
      glass: "#ffffff",
      border: "rgba(13,71,161,0.12)",
      shadow: "0 2px 8px rgba(0,0,0,0.06)",
      drawerBg: "#0b1b3a",
      drawerHover: "rgba(13,71,161,0.28)",
      drawerActive: "rgba(13,71,161,0.38)",
      light: "#E3F2FD",
    }),
    []
  );

  // Guide profiles
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasProfile, setHasProfile] = useState(false);

  // Dashboard Stats
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedTours: 0,
    cancelledBookings: 0,
    totalEarnings: 0,
    averageRating: 0,
  });

  // Bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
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

  const [activeView, setActiveView] = useState("dashboard");

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAuthToken(token);
    loadGuideProfiles();
  }, [navigate]);

  const loadGuideProfiles = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/guides/my");
      const guideData = Array.isArray(res.data) ? res.data : [];
      setGuides(guideData);
      setHasProfile(guideData.length > 0);

      if (guideData.length > 0) {
        await loadGuideBookings();
        await loadStats(guideData);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load guide profiles");
    } finally {
      setLoading(false);
    }
  };

  const loadGuideBookings = async () => {
    setBookingsLoading(true);
    try {
      const res = await api.get("/guide-bookings/guide/my-bookings");
      const bookingsData = Array.isArray(res.data) ? res.data : [];
      setBookings(bookingsData);
      return bookingsData;
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to load bookings",
        severity: "error",
      });
      return [];
    } finally {
      setBookingsLoading(false);
    }
  };

  const loadStats = async (guideData) => {
    try {
      let bookingsData = bookings;
      if (bookingsData.length === 0) {
        const res = await api.get("/guide-bookings/guide/my-bookings");
        bookingsData = Array.isArray(res.data) ? res.data : [];
        setBookings(bookingsData);
      }

      const totalBookings = bookingsData.length;
      const pendingBookings = bookingsData.filter(b => b.status === "pending").length;
      const confirmedBookings = bookingsData.filter(b => b.status === "confirmed").length;
      const completedTours = bookingsData.filter(b => b.status === "completed").length;
      const cancelledBookings = bookingsData.filter(b => b.status === "cancelled" || b.status === "rejected").length;
      
      const totalEarnings = bookingsData
        .filter(b => b.status === "completed" || b.status === "confirmed")
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

      setStats({
        totalBookings,
        pendingBookings,
        confirmedBookings,
        completedTours,
        cancelledBookings,
        totalEarnings,
        averageRating: 0,
      });
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  const fetchReportData = async () => {
    setReportLoading(true);
    try {
      let allBookings = [];
      try {
        const res = await api.get("/guide-bookings/guide/my-bookings");
        allBookings = res.data || [];
      } catch (err) {
        console.log("No bookings found");
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      monthStart.setHours(0, 0, 0, 0);
      
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);
      
      const earningBookings = allBookings.filter(b => b.status === "confirmed" || b.status === "completed");
      
      const todayBookings = earningBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= today && bookingDate <= todayEnd;
      });
      const todayEarnings = todayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      const weekBookings = earningBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= weekStart;
      });
      const weeklyEarnings = weekBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      const monthBookings = earningBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= monthStart;
      });
      const monthlyEarnings = monthBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      setReportData({
        currentDate: today.toLocaleDateString(),
        todayEarnings,
        weeklyEarnings,
        monthlyEarnings,
        totalBookings: allBookings.length,
        totalEarnings: earningBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
      });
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
      const response = await api.post("/guides/generate-report", 
        { reportData },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `guide_earnings_report_${new Date().toISOString().split("T")[0]}.pdf`);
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

  const deleteGuideProfile = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.delete(`/guides/${id}`);
      setSnackbar({ open: true, message: "Guide profile deleted ✅", severity: "success" });
      loadGuideProfiles();
    } catch (err) {
      setError(err?.response?.data?.message || "Delete failed");
    }
  };

  const handleViewBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setDetailsDialogOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.put(`/guide-bookings/guide/${selectedBooking._id}/confirm`);
      setSnackbar({ open: true, message: "Booking confirmed ✅", severity: "success" });
      setConfirmDialogOpen(false);
      setDetailsDialogOpen(false);
      setSelectedBooking(null);
      await loadGuideBookings();
      await loadStats(guides);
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
      await api.put(`/guide-bookings/guide/${selectedBooking._id}/reject`);
      setSnackbar({ open: true, message: "Booking rejected ❌", severity: "success" });
      setRejectDialogOpen(false);
      setDetailsDialogOpen(false);
      setSelectedBooking(null);
      await loadGuideBookings();
      await loadStats(guides);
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
      await api.put(`/guide-bookings/guide/${selectedBooking._id}/complete`);
      setSnackbar({ open: true, message: "Tour completed ✅", severity: "success" });
      setDetailsDialogOpen(false);
      setSelectedBooking(null);
      await loadGuideBookings();
      await loadStats(guides);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to complete tour",
        severity: "error",
      });
    }
  };

  const handleDeleteBooking = async () => {
    if (!selectedBooking?._id) return;
    try {
      await api.delete(`/guide-bookings/guide/${selectedBooking._id}`);
      setSnackbar({ open: true, message: "Booking deleted 🗑️", severity: "success" });
      setDeleteDialogOpen(false);
      setDetailsDialogOpen(false);
      setSelectedBooking(null);
      await loadGuideBookings();
      await loadStats(guides);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to delete booking",
        severity: "error",
      });
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setAuthToken(null);
    navigate("/");
  };

  const handleDrawerToggle = () => setMobileOpen((p) => !p);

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

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed": return <CheckCircleIcon />;
      case "pending": return <PendingIcon />;
      case "cancelled":
      case "rejected": return <CancelIcon />;
      case "completed": return <CheckCircleIcon />;
      default: return <BookOnlineIcon />;
    }
  };

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return "N/A";
    }
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, view: "dashboard" },
    { text: "My Profile", icon: <PersonIcon />, view: "profile" },
    { text: "My Bookings", icon: <BookOnlineIcon />, view: "bookings" },
    { text: "Generate Report", icon: <PictureAsPdfIcon />, action: handleOpenReportDialog },
    { text: "Home", icon: <HomeIcon />, path: "/" },
    { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
  ];

  const drawer = (
    <Box sx={{ bgcolor: COLORS.drawerBg, height: "100%", color: "white" }}>
      <Toolbar sx={{ justifyContent: "center", py: 2, gap: 1 }}>
        <Avatar sx={{ bgcolor: COLORS.dark }}><PersonIcon /></Avatar>
        <Box>
          <Typography variant="subtitle2" sx={{ opacity: 0.85 }}>PROVIDER PANEL</Typography>
          <Typography variant="h6" fontWeight={900}>GUIDE</Typography>
        </Box>
      </Toolbar>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.10)" }} />
      <List sx={{ py: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => {
                if (item.action) {
                  item.action();
                } else if (item.view) {
                  setActiveView(item.view);
                } else if (item.path) {
                  navigate(item.path);
                }
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                py: 1.35,
                borderLeft: activeView === item.view ? `4px solid ${COLORS.dark}` : "4px solid transparent",
                bgcolor: activeView === item.view ? COLORS.drawerActive : "transparent",
                "&:hover": { bgcolor: COLORS.drawerHover },
              }}
            >
              <ListItemIcon sx={{ color: "rgba(255,255,255,0.9)", minWidth: 42 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 900, fontSize: "0.95rem", color: "white" }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Box sx={{ mt: "auto", p: 2 }}>
        <Button fullWidth variant="contained" color="error" startIcon={<LogoutIcon />} onClick={handleLogout} sx={{ borderRadius: 1, fontWeight: 900 }}>
          Logout
        </Button>
      </Box>
    </Box>
  );

  const filteredBookings = bookings.filter((b) => (bookingTab === "all" ? true : b.status === bookingTab));

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: COLORS.bg }}>
      {/* Mobile App Bar */}
      <AppBar position="fixed" sx={{ display: { md: "none" }, bgcolor: COLORS.drawerBg }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 1.5 }}><MenuIcon /></IconButton>
          <Typography variant="h6" fontWeight={900} sx={{ flexGrow: 1 }}>Guide Dashboard</Typography>
          <Tooltip title="Refresh">
            <IconButton color="inherit" onClick={() => {
              if (activeView === "dashboard") loadGuideProfiles();
              else if (activeView === "profile") loadGuideProfiles();
              else loadGuideBookings();
            }}><RefreshIcon /></IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, bgcolor: COLORS.drawerBg } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: "none", md: "block" }, "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, bgcolor: COLORS.drawerBg, borderRight: "1px solid rgba(255,255,255,0.08)" } }}>
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, width: { md: `calc(100% - ${drawerWidth}px)` }, mt: { xs: 8, md: 0 } }}>
        {/* Header Card */}
        <Paper component={motion.div} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          sx={{ p: { xs: 2, md: 3 }, mb: 3, borderRadius: 1, border: `1px solid ${COLORS.border}`, background: COLORS.glass, boxShadow: COLORS.shadow, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
          <Box>
            <Typography variant="h4" fontWeight={900} sx={{ color: COLORS.dark }}>
              {activeView === "dashboard" ? "Guide Dashboard" : activeView === "profile" ? "My Guide Profile" : "My Bookings"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {activeView === "dashboard" ? "Overview of your performance and earnings" 
                : activeView === "profile" ? "Create / update your profile & manage it" 
                : "Confirm / reject & manage bookings"}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => {
              if (activeView === "dashboard") loadGuideProfiles();
              else if (activeView === "profile") loadGuideProfiles();
              else loadGuideBookings();
            }} sx={{ borderRadius: 1, fontWeight: 900, borderColor: COLORS.dark, color: COLORS.dark }}>Refresh</Button>
            {activeView === "profile" && !hasProfile && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate("/guide/new")}
                sx={{ borderRadius: 1, fontWeight: 900, bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}>Create Profile</Button>
            )}
          </Stack>
        </Paper>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }} onClose={() => setError("")}>{error}</Alert>}

        {/* DASHBOARD VIEW */}
        {activeView === "dashboard" && (
          <Box>
            {loading ? (
              <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>
            ) : !hasProfile ? (
              <Paper sx={{ p: 6, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, background: COLORS.glass }}>
                <PersonIcon sx={{ fontSize: 60, color: "rgba(13,71,161,0.35)", mb: 1 }} />
                <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>No Guide Profile Yet</Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>Create your profile to start receiving bookings and track your earnings.</Typography>
                <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => navigate("/guide/new")}
                  sx={{ borderRadius: 1, fontWeight: 900, bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}>Create Guide Profile</Button>
              </Paper>
            ) : (
              <>
                {/* Stats Cards */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6} sm={4} md={3}>
                    <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                      <BookOnlineIcon sx={{ color: COLORS.dark, fontSize: 28, mb: 0.5 }} />
                      <Typography variant="h6" fontWeight={900}>{stats.totalBookings}</Typography>
                      <Typography variant="caption" color="text.secondary">Total Bookings</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={4} md={3}>
                    <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                      <PendingIcon sx={{ color: "#ff9800", fontSize: 28, mb: 0.5 }} />
                      <Typography variant="h6" fontWeight={900}>{stats.pendingBookings}</Typography>
                      <Typography variant="caption" color="text.secondary">Pending</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={4} md={3}>
                    <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                      <CheckCircleIcon sx={{ color: "#4caf50", fontSize: 28, mb: 0.5 }} />
                      <Typography variant="h6" fontWeight={900}>{stats.confirmedBookings}</Typography>
                      <Typography variant="caption" color="text.secondary">Confirmed</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={4} md={3}>
                    <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                      <TourIcon sx={{ color: "#2196f3", fontSize: 28, mb: 0.5 }} />
                      <Typography variant="h6" fontWeight={900}>{stats.completedTours}</Typography>
                      <Typography variant="caption" color="text.secondary">Completed Tours</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={4} md={3}>
                    <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                      <CancelIcon sx={{ color: "#f44336", fontSize: 28, mb: 0.5 }} />
                      <Typography variant="h6" fontWeight={900}>{stats.cancelledBookings}</Typography>
                      <Typography variant="caption" color="text.secondary">Cancelled</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} sm={4} md={3}>
                    <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
                      <AttachMoneyIcon sx={{ color: "#4caf50", fontSize: 28, mb: 0.5 }} />
                      <Typography variant="h6" fontWeight={900}>Rs. {stats.totalEarnings.toLocaleString()}</Typography>
                      <Typography variant="caption" color="text.secondary">Total Earnings</Typography>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Recent Bookings Section */}
                <Paper sx={{ p: 2, borderRadius: 1 }}>
                  <Typography variant="h6" fontWeight={900} sx={{ mb: 2, color: COLORS.dark }}>Recent Bookings</Typography>
                  {bookings.length === 0 ? (
                    <Typography color="text.secondary" sx={{ textAlign: "center", py: 3 }}>No bookings yet</Typography>
                  ) : (
                    <Stack spacing={1}>
                      {bookings.slice(0, 5).map((booking) => (
                        <Card key={booking._id} sx={{ borderRadius: 1 }}>
                          <CardContent sx={{ p: 1.5 }}>
                            <Grid container spacing={1} alignItems="center">
                              <Grid item xs={12} sm={5}>
                                <Typography variant="body2" fontWeight={900}>{booking.touristName}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {formatDate(booking.startDate)} - {formatDate(booking.endDate)} ({booking.totalDays} days)
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={3}>
                                <Chip icon={getStatusIcon(booking.status)} label={booking.status.toUpperCase()} color={getStatusColor(booking.status)} size="small" sx={{ fontWeight: 900 }} />
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Typography variant="body2" fontWeight={900}>Rs. {booking.totalAmount?.toLocaleString()}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Button variant="outlined" size="small" onClick={() => handleViewBookingDetails(booking)} sx={{ borderRadius: 1, fontSize: "0.7rem" }}>View</Button>
                              </Grid>
                            </Grid>
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  )}
                  {bookings.length > 5 && (
                    <Button fullWidth variant="text" onClick={() => setActiveView("bookings")} sx={{ mt: 2, fontWeight: 900 }}>View All Bookings →</Button>
                  )}
                </Paper>
              </>
            )}
          </Box>
        )}

        {/* PROFILE VIEW */}
        {activeView === "profile" && (
          <Box>
            {loading ? (
              <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>
            ) : guides.length === 0 ? (
              <Paper sx={{ p: 6, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, background: COLORS.glass }}>
                <PersonIcon sx={{ fontSize: 60, color: "rgba(13,71,161,0.35)", mb: 1 }} />
                <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>No Guide Profile Yet</Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>Create your profile to start receiving bookings.</Typography>
                <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => navigate("/guide/new")}
                  sx={{ borderRadius: 1, fontWeight: 900, bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}>Create Guide Profile</Button>
              </Paper>
            ) : (
              <Grid container spacing={3}>
                {guides.map((guide) => (
                  <Grid item xs={12} md={6} lg={4} key={guide._id}>
                    <Card component={motion.div} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      sx={{ borderRadius: 1, overflow: "hidden", border: `1px solid ${COLORS.border}`, background: COLORS.glass, boxShadow: COLORS.shadow }}>
                      <CardMedia component="img" height="200" image={guide.profilePicUrl ? `${API_BASE}${guide.profilePicUrl}` : "https://images.unsplash.com/photo-1520975958225-8d158b79b1b3?auto=format&fit=crop&w=1200&q=60"} alt={guide.displayName} />
                      <CardContent>
                        <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>{guide.displayName}</Typography>
                        <Typography sx={{ fontSize: 14, opacity: 0.8 }}>{guide.city} • {guide.experienceYears} years exp</Typography>
                        <Typography variant="body2" sx={{ mt: 1, fontWeight: 600, color: COLORS.dark }}>Rs. {guide.pricePerDay?.toLocaleString()} / day</Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                          {guide.guideCode && <Chip size="small" label={guide.guideCode} />}
                          {(guide.languages || []).slice(0, 3).map((lang) => <Chip key={lang} size="small" label={lang} />)}
                        </Stack>
                        <Typography variant="body2" sx={{ mt: 1, opacity: 0.85 }}>{guide.shortDescription}</Typography>
                        <Divider sx={{ my: 2 }} />
                        <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                          <Button variant="outlined" size="small" startIcon={<VisibilityIcon />} onClick={() => navigate(`/guide/${guide._id}`)}
                            sx={{ borderRadius: 1, fontWeight: 900, borderColor: COLORS.dark, color: COLORS.dark }}>View</Button>
                          <Button variant="contained" size="small" startIcon={<EditIcon />} onClick={() => navigate(`/guide/${guide._id}/edit`)}
                            sx={{ borderRadius: 1, fontWeight: 900, bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}>Edit</Button>
                          <Button variant="contained" size="small" color="error" startIcon={<DeleteIcon />} onClick={() => deleteGuideProfile(guide._id, guide.displayName)}
                            sx={{ borderRadius: 1, fontWeight: 900 }}>Delete</Button>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* BOOKINGS VIEW - UPDATED WITH DATE RANGE */}
        {activeView === "bookings" && (
          <Box>
            <Paper sx={{ mb: 3, p: 1, borderRadius: 1, border: `1px solid ${COLORS.border}`, background: COLORS.glass }}>
              <Tabs value={bookingTab} onChange={(e, v) => setBookingTab(v)} variant="scrollable" scrollButtons="auto"
                sx={{ "& .MuiTab-root": { fontWeight: 900, textTransform: "none" }, "& .MuiTabs-indicator": { backgroundColor: COLORS.dark, height: 2, borderRadius: 1 } }}>
                <Tab label="All" value="all" /><Tab label="Pending" value="pending" /><Tab label="Confirmed" value="confirmed" />
                <Tab label="Completed" value="completed" /><Tab label="Cancelled" value="cancelled" /><Tab label="Rejected" value="rejected" />
              </Tabs>
            </Paper>

            {bookingsLoading ? (
              <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>
            ) : filteredBookings.length === 0 ? (
              <Paper sx={{ p: 6, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, background: COLORS.glass }}>
                <BookOnlineIcon sx={{ fontSize: 60, color: "rgba(13,71,161,0.35)", mb: 1 }} />
                <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }} gutterBottom>No Bookings Found</Typography>
                <Typography color="text.secondary">{bookingTab === "all" ? "You don't have any bookings yet" : `No ${bookingTab} bookings`}</Typography>
              </Paper>
            ) : (
              <Grid container spacing={2}>
                {filteredBookings.map((booking) => (
                  <Grid item xs={12} key={booking._id}>
                    <Card component={motion.div} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      sx={{ borderRadius: 1, border: `1px solid ${COLORS.border}`, background: COLORS.glass, boxShadow: COLORS.shadow }}>
                      <CardContent>
                        <Grid container spacing={2} alignItems="center">
                          <Grid item xs={12} md={4}>
                            <Typography variant="h6" fontWeight={900}>{booking.touristName}</Typography>
                            <Typography variant="body2" color="text.secondary">Booking: {booking.bookingCode || "N/A"}</Typography>
                            <Typography variant="body2">📧 {booking.touristEmail}</Typography>
                            <Typography variant="body2">📞 {booking.touristPhone}</Typography>
                          </Grid>

                          <Grid item xs={12} md={4}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                              <CalendarTodayIcon fontSize="small" color="action" />
                              <Typography variant="body2">{formatDate(booking.startDate)} - {formatDate(booking.endDate)}</Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                              <EventIcon fontSize="small" color="action" />
                              <Typography variant="body2">{booking.totalDays} day(s)</Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                              <PeopleIcon fontSize="small" color="action" />
                              <Typography variant="body2">{booking.numberOfPeople} people</Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <LocationOnIcon fontSize="small" color="action" />
                              <Typography variant="body2">{booking.meetingPoint}</Typography>
                            </Box>
                          </Grid>

                          <Grid item xs={12} md={2}>
                            <Chip icon={getStatusIcon(booking.status)} label={(booking.status || "unknown").toUpperCase()} color={getStatusColor(booking.status)} size="small" sx={{ fontWeight: 900 }} />
                            <Typography variant="body2" sx={{ mt: 1, fontWeight: 900, color: COLORS.dark }}>Rs. {booking.totalAmount?.toLocaleString()}</Typography>
                            <Typography variant="caption" color="text.secondary">Rs. {booking.pricePerDay?.toLocaleString()} / day</Typography>
                          </Grid>

                          <Grid item xs={12} md={2}>
                            <Box sx={{ display: "flex", gap: 1, justifyContent: { xs: "flex-start", md: "flex-end" }, flexWrap: "wrap" }}>
                              <Button variant="outlined" size="small" onClick={() => handleViewBookingDetails(booking)}
                                sx={{ borderRadius: 1, fontWeight: 900, borderColor: COLORS.dark, color: COLORS.dark }}>Details</Button>
                              {booking.status === "pending" && (
                                <>
                                  <Button variant="contained" size="small" onClick={() => { setSelectedBooking(booking); setConfirmDialogOpen(true); }}
                                    sx={{ borderRadius: 1, fontWeight: 900, bgcolor: COLORS.dark, "&:hover": { bgcolor: COLORS.dark2 } }}>Confirm</Button>
                                  <Button variant="contained" size="small" color="warning" onClick={() => { setSelectedBooking(booking); setRejectDialogOpen(true); }}
                                    sx={{ borderRadius: 1, fontWeight: 900 }}>Reject</Button>
                                </>
                              )}
                              {booking.status === "confirmed" && (
                                <Button variant="contained" size="small" color="info" onClick={() => { setSelectedBooking(booking); handleCompleteBooking(); }}
                                  sx={{ borderRadius: 1, fontWeight: 900 }}>Complete</Button>
                              )}
                              <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => { setSelectedBooking(booking); setDeleteDialogOpen(true); }}><DeleteIcon /></IconButton></Tooltip>
                            </Box>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}
      </Box>

      {/* Report Dialog */}
      <Dialog open={reportDialogOpen} onClose={() => setReportDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5, color: COLORS.dark, fontWeight: 900 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><PictureAsPdfIcon sx={{ color: COLORS.dark }} /><Typography variant="h6" fontWeight={900}>Guide Earnings Report</Typography></Box>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 2 }}>
          {reportLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress size={40} /></Box>
          ) : reportData ? (
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">Today's Earnings</Typography>
                  <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>Rs. {reportData.todayEarnings?.toLocaleString() || 0}</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">Weekly Earnings</Typography>
                  <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>Rs. {reportData.weeklyEarnings?.toLocaleString() || 0}</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">Monthly Earnings</Typography>
                  <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>Rs. {reportData.monthlyEarnings?.toLocaleString() || 0}</Typography>
                </Paper>
              </Grid>
            </Grid>
          ) : (
            <Typography>No report data available</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: COLORS.light, py: 1 }}>
          <Button onClick={() => setReportDialogOpen(false)} size="small">Close</Button>
          <Button onClick={handleGeneratePDF} variant="contained" size="small" disabled={generatingReport || !reportData}
            startIcon={generatingReport ? <CircularProgress size={16} /> : <PictureAsPdfIcon />} sx={{ borderRadius: 1, bgcolor: COLORS.dark }}>
            {generatingReport ? "Generating..." : "Download PDF"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onClose={() => setDetailsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Booking Details</DialogTitle>
        <DialogContent dividers>
          {!selectedBooking ? (<Typography>No booking selected</Typography>) : (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h6" fontWeight={900} gutterBottom>Tourist: {selectedBooking.touristName}</Typography>
                <Chip icon={getStatusIcon(selectedBooking.status)} label={(selectedBooking.status || "unknown").toUpperCase()} color={getStatusColor(selectedBooking.status)} size="small" sx={{ fontWeight: 900 }} />
              </Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Booking Code</Typography><Typography fontWeight={700}>{selectedBooking.bookingCode || "N/A"}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total Days</Typography><Typography fontWeight={700}>{selectedBooking.totalDays} day(s)</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Start Date</Typography><Typography fontWeight={700}>{formatDate(selectedBooking.startDate)}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">End Date</Typography><Typography fontWeight={700}>{formatDate(selectedBooking.endDate)}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">People</Typography><Typography fontWeight={700}>{selectedBooking.numberOfPeople}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Price per Day</Typography><Typography fontWeight={700}>Rs. {selectedBooking.pricePerDay?.toLocaleString()}</Typography></Grid>
              <Grid item xs={12}><Typography variant="caption" color="text.secondary">Meeting Point</Typography><Typography fontWeight={700}>{selectedBooking.meetingPoint}</Typography></Grid>
              <Grid item xs={12}><Typography variant="caption" color="text.secondary">Destination</Typography><Typography fontWeight={700}>{selectedBooking.destination}</Typography></Grid>
              <Grid item xs={12}><Typography variant="caption" color="text.secondary">Total Amount</Typography><Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>Rs. {selectedBooking.totalAmount?.toLocaleString()}</Typography></Grid>
              {selectedBooking.specialRequests && (
                <Grid item xs={12}><Typography variant="caption" color="text.secondary">Special Requests</Typography><Paper sx={{ p: 1.5, bgcolor: "rgba(13,71,161,0.05)", borderRadius: 1 }}><Typography variant="body2">{selectedBooking.specialRequests}</Typography></Paper></Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          {selectedBooking?.status === "pending" && (
            <><Button variant="contained" onClick={() => { setDetailsDialogOpen(false); setConfirmDialogOpen(true); }} sx={{ fontWeight: 900, bgcolor: COLORS.dark }}>Confirm</Button>
            <Button variant="contained" color="warning" onClick={() => { setDetailsDialogOpen(false); setRejectDialogOpen(true); }} sx={{ fontWeight: 900 }}>Reject</Button></>
          )}
          {selectedBooking?.status === "confirmed" && (
            <Button variant="contained" color="info" onClick={() => { setDetailsDialogOpen(false); handleCompleteBooking(); }} sx={{ fontWeight: 900 }}>Complete Tour</Button>
          )}
          <Button onClick={() => setDetailsDialogOpen(false)} sx={{ fontWeight: 900 }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Confirm Booking?</DialogTitle>
        <DialogContent dividers><Alert severity="info" sx={{ borderRadius: 1 }}>Are you sure you want to confirm this booking?</Alert></DialogContent>
        <DialogActions><Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button><Button onClick={handleConfirmBooking} variant="contained" sx={{ bgcolor: COLORS.dark }}>Confirm</Button></DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Reject Booking?</DialogTitle>
        <DialogContent dividers><Alert severity="warning">Are you sure you want to reject this booking?</Alert></DialogContent>
        <DialogActions><Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button><Button onClick={handleRejectBooking} variant="contained" color="warning">Reject</Button></DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark }}>Delete Booking?</DialogTitle>
        <DialogContent dividers><Alert severity="error">This action cannot be undone.</Alert></DialogContent>
        <DialogActions><Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button><Button onClick={handleDeleteBooking} variant="contained" color="error">Delete</Button></DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: "100%", fontWeight: 800 }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}