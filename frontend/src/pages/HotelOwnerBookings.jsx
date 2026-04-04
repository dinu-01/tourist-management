// frontend/src/pages/HotelOwnerBookings.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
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
  TextField,
  Snackbar,
  IconButton,
  Tooltip,
  Paper,
  Divider,
  Avatar,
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
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";
import { motion } from "framer-motion";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

// Icons
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import HotelIcon from "@mui/icons-material/Hotel";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import LogoutIcon from "@mui/icons-material/Logout";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PendingIcon from "@mui/icons-material/Pending";
import DeleteIcon from "@mui/icons-material/Delete";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import HomeIcon from "@mui/icons-material/Home";
import SettingsIcon from "@mui/icons-material/Settings";

const drawerWidth = 280;

export default function HotelOwnerBookings() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  // ✅ Box Type Theme (Sharp corners, compact)
  const COLORS = useMemo(
    () => ({
      dark: "#0D47A1",
      dark2: "#0b3a86",
      primary: "#1976D2",
      light: "#E3F2FD",
      border: "rgba(13,71,161,0.12)",
      shadow: "0 2px 8px rgba(0,0,0,0.06)",
      glass: "#ffffff",
      muted: "rgba(15,23,42,0.68)",
      text: "#0f172a",
    }),
    []
  );

  // State for bookings
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [selectedHotel, setSelectedHotel] = useState("all");
  const [statusTab, setStatusTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });

  // Dialogs
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  // Menu
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAuthToken(token);
    loadHotelsAndBookings();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line
  }, [bookings, selectedHotel, statusTab, searchTerm, dateRange]);

  const loadHotelsAndBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const hotelsRes = await api.get("/hotels/my");
      const hotelList = Array.isArray(hotelsRes.data) ? hotelsRes.data : [];
      setHotels(hotelList);

      let allBookings = [];
      for (const hotel of hotelList) {
        try {
          const bookingsRes = await api.get(`/bookings/hotel/${hotel._id}`);
          const bList = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];
          allBookings = [
            ...allBookings,
            ...bList.map((b) => ({
              ...b,
              hotelName: hotel.hotelName,
              hotelId: hotel._id,
            })),
          ];
        } catch (err) {
          // ignore per-hotel errors
        }
      }

      allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBookings(allBookings);
      setFilteredBookings(allBookings);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...bookings];

    if (selectedHotel !== "all") {
      filtered = filtered.filter((b) => b.hotelId === selectedHotel);
    }

    if (statusTab !== "all") {
      filtered = filtered.filter((b) => b.status === statusTab);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.touristName?.toLowerCase().includes(term) ||
          b.bookingCode?.toLowerCase().includes(term) ||
          b.touristEmail?.toLowerCase().includes(term)
      );
    }

    if (dateRange.startDate) {
      filtered = filtered.filter((b) => new Date(b.checkInDate) >= dateRange.startDate);
    }
    if (dateRange.endDate) {
      filtered = filtered.filter((b) => new Date(b.checkOutDate) <= dateRange.endDate);
    }

    setFilteredBookings(filtered);
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setDetailsDialogOpen(true);
  };

  const handleConfirmBooking = async () => {
    try {
      await api.put(`/bookings/${selectedBooking._id}/confirm`);
      setSnackbar({ open: true, message: "Booking confirmed successfully", severity: "success" });
      setConfirmDialogOpen(false);
      setDetailsDialogOpen(false);
      loadHotelsAndBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to confirm booking",
        severity: "error",
      });
    }
  };

  const handleRejectBooking = async () => {
    try {
      await api.put(`/bookings/${selectedBooking._id}/reject`);
      setSnackbar({ open: true, message: "Booking rejected successfully", severity: "success" });
      setRejectDialogOpen(false);
      setDetailsDialogOpen(false);
      loadHotelsAndBookings();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to reject booking",
        severity: "error",
      });
    }
  };

  const handleDeleteBooking = async () => {
    try {
      await api.delete(`/bookings/${selectedBooking._id}/owner`);
      setSnackbar({ open: true, message: "Booking deleted successfully!", severity: "success" });
      setDeleteDialogOpen(false);
      setDetailsDialogOpen(false);
      loadHotelsAndBookings();
    } catch (err) {
      let errorMessage = "Failed to delete booking";
      if (err.response?.status === 401) {
        errorMessage = "Session expired. Please login again.";
        setTimeout(() => navigate("/login"), 2000);
      } else if (err.response?.status === 403) {
        errorMessage = "You don't have permission to delete this booking";
      } else if (err.response?.status === 404) {
        errorMessage = "Booking not found";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      setSnackbar({ open: true, message: errorMessage, severity: "error" });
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
        return <CheckCircleIcon sx={{ fontSize: 14 }} />;
      case "pending":
        return <PendingIcon sx={{ fontSize: 14 }} />;
      case "cancelled":
        return <CancelIcon sx={{ fontSize: 14 }} />;
      case "completed":
        return <CheckCircleIcon sx={{ fontSize: 14 }} />;
      case "rejected":
        return <CancelIcon sx={{ fontSize: 14 }} />;
      default:
        return <BookOnlineIcon sx={{ fontSize: 14 }} />;
    }
  };

  const clearFilters = () => {
    setSelectedHotel("all");
    setStatusTab("all");
    setSearchTerm("");
    setDateRange({ startDate: null, endDate: null });
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/hotel-dashboard" },
    { text: "Hotels", icon: <HotelIcon />, path: "/hotel-dashboard" },
    { text: "Bookings", icon: <BookOnlineIcon />, path: "/hotel-owner-bookings", active: true },
    { text: "Home", icon: <HomeIcon />, path: "/" },
    { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
  ];

  const drawer = (
    <Box sx={{ bgcolor: "#1a1a2e", height: "100%", color: "white" }}>
      <Toolbar sx={{ justifyContent: "center", py: 1.5 }}>
        <Avatar sx={{ bgcolor: COLORS.primary, mr: 0.5, width: 32, height: 32 }}>
          <HotelIcon sx={{ fontSize: 18 }} />
        </Avatar>
        <Typography variant="subtitle1" fontWeight={900} sx={{ color: "#fff", fontSize: "0.85rem" }}>
          HOTEL OWNER
        </Typography>
      </Toolbar>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />
      <List sx={{ px: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => {
                navigate(item.path);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                "&:hover": { bgcolor: "rgba(25,118,210,0.18)" },
                py: 1,
                borderRadius: 1,
                mb: 0.3,
                bgcolor: item.active ? "rgba(25,118,210,0.28)" : "transparent",
              }}
            >
              <ListItemIcon sx={{ color: "#90caf9", minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: item.active ? 800 : 500,
                  fontSize: "0.8rem",
                  color: "white",
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", my: 1 }} />
      <Box sx={{ p: 1.5 }}>
        <Button 
          fullWidth 
          variant="contained" 
          color="error" 
          startIcon={<LogoutIcon />} 
          onClick={handleLogout} 
          size="small"
          sx={{ borderRadius: 1, fontSize: "0.7rem", py: 0.6 }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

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
            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontSize: "1rem", fontWeight: 900 }}>
              Bookings
            </Typography>
            <IconButton color="inherit" onClick={handleMenuClick} size="small">
              <Avatar sx={{ width: 32, height: 32, bgcolor: COLORS.primary, fontSize: "0.8rem" }}>H</Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={menuOpen} onClose={handleMenuClose}>
              <MenuItem onClick={() => { handleMenuClose(); handleLogout(); }} sx={{ fontSize: "0.75rem" }}>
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
              "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, bgcolor: "#1a1a2e" },
            }}
          >
            {drawer}
          </Drawer>
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: "none", md: "block" },
              "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, bgcolor: "#1a1a2e", borderRight: `1px solid ${COLORS.border}` },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>

        {/* Main Content */}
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
                Booking Management
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                View and manage all hotel bookings
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Tooltip title="Refresh">
                <IconButton
                  onClick={loadHotelsAndBookings}
                  size="small"
                  sx={{
                    bgcolor: COLORS.glass,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 1,
                    "&:hover": { bgcolor: COLORS.light },
                  }}
                >
                  <RefreshIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title="Clear Filters">
                <IconButton
                  onClick={clearFilters}
                  size="small"
                  sx={{
                    bgcolor: COLORS.glass,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 1,
                    "&:hover": { bgcolor: COLORS.light },
                  }}
                >
                  <FilterListIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Error */}
          {error && (
            <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {/* Filters */}
          <Paper
            sx={{
              p: 1.5,
              mb: 2,
              borderRadius: 1,
              background: COLORS.glass,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
            }}
          >
            <Grid container spacing={1.5} alignItems="center">
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel sx={{ fontSize: "0.75rem" }}>Filter by Hotel</InputLabel>
                  <Select 
                    value={selectedHotel} 
                    label="Filter by Hotel" 
                    onChange={(e) => setSelectedHotel(e.target.value)}
                    sx={{ fontSize: "0.75rem" }}
                  >
                    <MenuItem value="all" sx={{ fontSize: "0.75rem" }}>All Hotels</MenuItem>
                    {hotels.map((hotel) => (
                      <MenuItem key={hotel._id} value={hotel._id} sx={{ fontSize: "0.75rem" }}>
                        {hotel.hotelName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search guest / code / email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{ "& .MuiInputBase-input": { fontSize: "0.75rem" } }}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 0.5, fontSize: 18, color: "text.secondary" }} />,
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="From Date"
                  value={dateRange.startDate}
                  onChange={(date) => setDateRange({ ...dateRange, startDate: date })}
                  slotProps={{ 
                    textField: { 
                      size: "small", 
                      fullWidth: true,
                      sx: { "& .MuiInputBase-input": { fontSize: "0.75rem" } }
                    } 
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="To Date"
                  value={dateRange.endDate}
                  onChange={(date) => setDateRange({ ...dateRange, endDate: date })}
                  slotProps={{ 
                    textField: { 
                      size: "small", 
                      fullWidth: true,
                      sx: { "& .MuiInputBase-input": { fontSize: "0.75rem" } }
                    } 
                  }}
                />
              </Grid>
            </Grid>
          </Paper>

          {/* Tabs */}
          <Paper
            sx={{
              mb: 1.5,
              borderRadius: 1,
              background: COLORS.glass,
              border: `1px solid ${COLORS.border}`,
              boxShadow: COLORS.shadow,
              overflow: "hidden",
            }}
          >
            <Tabs
              value={statusTab}
              onChange={(e, v) => setStatusTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                "& .MuiTab-root": { fontWeight: 900, fontSize: "0.7rem", minHeight: 40, py: 0.5 },
                "& .MuiTabs-indicator": { bgcolor: COLORS.dark, height: 2 },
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

          {/* Results */}
          <Typography variant="caption" sx={{ mb: 1, display: "block", color: COLORS.muted }}>
            Found {filteredBookings.length} bookings
          </Typography>

          {/* Loading */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={40} thickness={4} sx={{ color: COLORS.dark }} />
            </Box>
          ) : filteredBookings.length === 0 ? (
            <Paper
              sx={{
                p: 3,
                textAlign: "center",
                borderRadius: 1,
                background: COLORS.glass,
                border: `1px solid ${COLORS.border}`,
                boxShadow: COLORS.shadow,
              }}
            >
              <BookOnlineIcon sx={{ fontSize: 48, color: COLORS.primary, mb: 1 }} />
              <Typography variant="body1" sx={{ color: COLORS.muted }} fontWeight={900}>
                No bookings found
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                Try adjusting your filters
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={1.5}>
              {filteredBookings.map((booking) => (
                <Grid item xs={12} key={booking._id}>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <Card
                      sx={{
                        borderRadius: 1,
                        background: COLORS.glass,
                        border: `1px solid ${COLORS.border}`,
                        boxShadow: COLORS.shadow,
                        transition: "transform 0.2s, box-shadow 0.2s",
                        "&:hover": {
                          transform: "translateY(-1px)",
                          boxShadow: "0 4px 12px rgba(13,71,161,0.1)",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 1.2, "&:last-child": { pb: 1.2 } }}>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={12} sm={4}>
                            <Typography variant="body2" fontWeight={900} sx={{ color: COLORS.text, fontSize: "0.85rem" }}>
                              {booking.hotelName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: COLORS.muted, display: "block" }}>
                              Booking: {booking.bookingCode}
                            </Typography>
                            <Typography variant="caption" sx={{ color: COLORS.text }}>
                              Guest: {booking.touristName}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} sm={3}>
                            <Typography variant="caption" display="block">Room: {booking.roomType}</Typography>
                            <Typography variant="caption" display="block">
                              {booking.numberOfRooms} room(s) • {booking.numberOfGuests} guest(s)
                            </Typography>
                            <Typography variant="caption" display="block">
                              {new Date(booking.checkInDate).toLocaleDateString()} -{" "}
                              {new Date(booking.checkOutDate).toLocaleDateString()}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} sm={2}>
                            <Chip
                              icon={getStatusIcon(booking.status)}
                              label={booking.status.toUpperCase()}
                              color={getStatusColor(booking.status)}
                              size="small"
                              sx={{ fontWeight: 900, height: 24, fontSize: "0.65rem", mb: 0.5 }}
                            />
                            <Typography variant="body2" sx={{ color: COLORS.dark, fontWeight: 900, fontSize: "0.85rem" }}>
                              Rs. {booking.totalAmount?.toLocaleString()}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} sm={3}>
                            <Box sx={{ display: "flex", gap: 0.5, justifyContent: { xs: "flex-start", sm: "flex-end" }, flexWrap: "wrap" }}>
                              <Tooltip title="View Details">
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                                  onClick={() => handleViewDetails(booking)}
                                  sx={{
                                    borderRadius: 1,
                                    fontWeight: 900,
                                    fontSize: "0.65rem",
                                    py: 0.3,
                                    px: 1,
                                    borderColor: COLORS.dark,
                                    color: COLORS.dark,
                                  }}
                                >
                                  Details
                                </Button>
                              </Tooltip>

                              {booking.status === "pending" && (
                                <>
                                  <Tooltip title="Confirm">
                                    <Button
                                      variant="contained"
                                      size="small"
                                      onClick={() => {
                                        setSelectedBooking(booking);
                                        setConfirmDialogOpen(true);
                                      }}
                                      sx={{
                                        borderRadius: 1,
                                        fontWeight: 900,
                                        fontSize: "0.65rem",
                                        py: 0.3,
                                        px: 1,
                                        bgcolor: COLORS.dark,
                                      }}
                                    >
                                      Confirm
                                    </Button>
                                  </Tooltip>

                                  <Tooltip title="Reject">
                                    <Button
                                      variant="contained"
                                      size="small"
                                      color="warning"
                                      onClick={() => {
                                        setSelectedBooking(booking);
                                        setRejectDialogOpen(true);
                                      }}
                                      sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.65rem", py: 0.3, px: 1 }}
                                    >
                                      Reject
                                    </Button>
                                  </Tooltip>
                                </>
                              )}

                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => {
                                    setSelectedBooking(booking);
                                    setDeleteDialogOpen(true);
                                  }}
                                  sx={{ border: `1px solid rgba(244,67,54,0.25)`, borderRadius: 1, p: 0.4 }}
                                >
                                  <DeleteIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* DETAILS DIALOG */}
        <Dialog open={detailsDialogOpen} onClose={() => setDetailsDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
              Booking Details
            </Typography>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 2 }}>
            {selectedBooking && (
              <Grid container spacing={1.5}>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" fontWeight={900} gutterBottom>
                    {selectedBooking.hotelName}
                  </Typography>
                  <Chip
                    icon={getStatusIcon(selectedBooking.status)}
                    label={selectedBooking.status.toUpperCase()}
                    color={getStatusColor(selectedBooking.status)}
                    size="small"
                    sx={{ fontWeight: 900, height: 24 }}
                  />
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Booking Code</Typography>
                  <Typography variant="body2" fontWeight={900}>{selectedBooking.bookingCode}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Guest Name</Typography>
                  <Typography variant="body2" fontWeight={900}>{selectedBooking.touristName}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Email</Typography>
                  <Typography variant="body2">{selectedBooking.touristEmail}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Phone</Typography>
                  <Typography variant="body2">{selectedBooking.touristPhone}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Room Type</Typography>
                  <Typography variant="body2">{selectedBooking.roomType}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Rooms</Typography>
                  <Typography variant="body2">{selectedBooking.numberOfRooms}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Check-in</Typography>
                  <Typography variant="body2">{new Date(selectedBooking.checkInDate).toLocaleDateString()}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Check-out</Typography>
                  <Typography variant="body2">{new Date(selectedBooking.checkOutDate).toLocaleDateString()}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 0.5 }} />
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Subtotal</Typography>
                  <Typography variant="body2">Rs. {selectedBooking.subtotal?.toLocaleString()}</Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: COLORS.muted }}>Tax (10%)</Typography>
                  <Typography variant="body2">Rs. {selectedBooking.taxAmount?.toLocaleString()}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ color: COLORS.dark, fontWeight: 900 }}>
                    Total: Rs. {selectedBooking.totalAmount?.toLocaleString()}
                  </Typography>
                </Grid>

                {selectedBooking.specialRequests && (
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ color: COLORS.muted }}>Special Requests</Typography>
                    <Paper sx={{ p: 1, bgcolor: "rgba(13,71,161,0.04)", borderRadius: 1 }}>
                      <Typography variant="body2">{selectedBooking.specialRequests}</Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            )}
          </DialogContent>

          <DialogActions sx={{ bgcolor: COLORS.light, py: 1 }}>
            {selectedBooking?.status === "pending" && (
              <>
                <Button
                  onClick={() => { setDetailsDialogOpen(false); setConfirmDialogOpen(true); }}
                  variant="contained"
                  size="small"
                  sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.7rem", bgcolor: COLORS.dark }}
                >
                  Confirm
                </Button>
                <Button
                  onClick={() => { setDetailsDialogOpen(false); setRejectDialogOpen(true); }}
                  variant="contained"
                  color="warning"
                  size="small"
                  sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.7rem" }}
                >
                  Reject
                </Button>
              </>
            )}
            <Button onClick={() => setDetailsDialogOpen(false)} size="small" sx={{ fontSize: "0.7rem" }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* CONFIRM DIALOG */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark, fontSize: "1rem", py: 1.5 }}>Confirm Booking?</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ borderRadius: 1 }}>Are you sure you want to confirm this booking?</Alert>
          </DialogContent>
          <DialogActions sx={{ py: 1 }}>
            <Button onClick={() => setConfirmDialogOpen(false)} size="small" sx={{ fontSize: "0.7rem" }}>Cancel</Button>
            <Button onClick={handleConfirmBooking} variant="contained" size="small" sx={{ borderRadius: 1, bgcolor: COLORS.dark }}>Confirm</Button>
          </DialogActions>
        </Dialog>

        {/* REJECT DIALOG */}
        <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
          <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark, fontSize: "1rem", py: 1.5 }}>Reject Booking?</DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ borderRadius: 1 }}>Are you sure you want to reject this booking?</Alert>
          </DialogContent>
          <DialogActions sx={{ py: 1 }}>
            <Button onClick={() => setRejectDialogOpen(false)} size="small" sx={{ fontSize: "0.7rem" }}>Cancel</Button>
            <Button onClick={handleRejectBooking} variant="contained" color="warning" size="small" sx={{ borderRadius: 1 }}>Reject</Button>
          </DialogActions>
        </Dialog>

        {/* DELETE DIALOG */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle sx={{ fontWeight: 900, color: COLORS.dark, fontSize: "1rem", py: 1.5 }}>Delete Booking?</DialogTitle>
          <DialogContent>
            <Alert severity="error" sx={{ borderRadius: 1 }}>This action cannot be undone.</Alert>
          </DialogContent>
          <DialogActions sx={{ py: 1 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} size="small" sx={{ fontSize: "0.7rem" }}>Cancel</Button>
            <Button onClick={handleDeleteBooking} variant="contained" color="error" size="small" sx={{ borderRadius: 1 }}>Delete</Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ borderRadius: 1 }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
}