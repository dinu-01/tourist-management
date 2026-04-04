// frontend/src/pages/VehicleDashboard.jsx
import { useEffect, useState } from "react";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Divider,
  CircularProgress,
  Tooltip,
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
  Tabs,
  Tab,
  Snackbar,
  Badge,
  Fab,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

// Icons
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import LogoutIcon from "@mui/icons-material/Logout";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import StorefrontIcon from "@mui/icons-material/Storefront";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PendingIcon from "@mui/icons-material/Pending";
import HomeIcon from "@mui/icons-material/Home";
import SettingsIcon from "@mui/icons-material/Settings";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PeopleIcon from "@mui/icons-material/People";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import EventBusyIcon from "@mui/icons-material/EventBusy";

const API_BASE = "http://localhost:5000";
const drawerWidth = 280;

// Box Type Theme Colors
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

/* Add Vehicle Dialog */
function AddVehicleDialog({ open, center, onClose, onSuccess }) {
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [form, setForm] = useState({
    vehicleName: "",
    vehicleType: "Car",
    transmission: "Auto",
    fuelType: "Petrol",
    pricePerDay: "",
    availableCount: "",
    features: "",
  });

  useEffect(() => {
    if (open) {
      setErr("");
      setSaving(false);
      setImages([]);
      setPreviews([]);
      setForm({
        vehicleName: "",
        vehicleType: "Car",
        transmission: "Auto",
        fuelType: "Petrol",
        pricePerDay: "",
        availableCount: "",
        features: "",
      });
    }
  }, [open]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    setImages(files);

    const newPreviews = [];
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        if (newPreviews.length === files.length) {
          setPreviews(newPreviews);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const submit = async () => {
    if (!center?._id) return;

    if (!form.vehicleName || !form.pricePerDay || !form.availableCount) {
      setErr("Please fill all required fields");
      return;
    }

    setSaving(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("vehicleName", form.vehicleName);
      fd.append("vehicleType", form.vehicleType);
      fd.append("transmission", form.transmission);
      fd.append("fuelType", form.fuelType);
      fd.append("pricePerDay", String(form.pricePerDay));
      fd.append("availableCount", String(form.availableCount));

      const featuresArr = form.features.split(",").map(x => x.trim()).filter(Boolean);
      fd.append("features", JSON.stringify(featuresArr));

      images.forEach(f => fd.append("vehicleImages", f));

      await api.post(`/vehicle-centers/${center._id}/vehicles`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onSuccess?.();
      onClose?.();
    } catch (e) {
      setErr(e?.response?.data?.message || "Vehicle add failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      fullWidth 
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: 1 } }}
    >
      <DialogTitle sx={{ 
        fontWeight: 900,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        bgcolor: COLORS.light,
        py: 1.5
      }}>
        <Typography variant="h6" sx={{ color: COLORS.dark, fontWeight: 900 }}>
          Add Vehicle — {center?.centerName || ""}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2 }}>
        {err && <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }}>{err}</Alert>}

        <Grid container spacing={1.5}>
          <Grid item xs={12}>
            <TextField 
              label="Vehicle Name" 
              fullWidth 
              size="small"
              name="vehicleName" 
              value={form.vehicleName} 
              onChange={onChange} 
              required 
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField 
              select 
              label="Vehicle Type" 
              fullWidth 
              size="small"
              name="vehicleType" 
              value={form.vehicleType} 
              onChange={onChange}
            >
              <MenuItem value="Car">Car</MenuItem>
              <MenuItem value="Van">Van</MenuItem>
              <MenuItem value="Bike">Bike</MenuItem>
              <MenuItem value="Bus">Bus</MenuItem>
              <MenuItem value="Tuk">Tuk Tuk</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField 
              select 
              label="Transmission" 
              fullWidth 
              size="small"
              name="transmission" 
              value={form.transmission} 
              onChange={onChange}
            >
              <MenuItem value="Auto">Automatic</MenuItem>
              <MenuItem value="Manual">Manual</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField 
              select 
              label="Fuel Type" 
              fullWidth 
              size="small"
              name="fuelType" 
              value={form.fuelType} 
              onChange={onChange}
            >
              <MenuItem value="Petrol">Petrol</MenuItem>
              <MenuItem value="Diesel">Diesel</MenuItem>
              <MenuItem value="Hybrid">Hybrid</MenuItem>
              <MenuItem value="Electric">Electric</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField 
              label="Price Per Day (Rs.)" 
              type="number" 
              fullWidth 
              size="small"
              name="pricePerDay" 
              value={form.pricePerDay} 
              onChange={onChange} 
              required 
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField 
              label="Available Count" 
              type="number" 
              fullWidth 
              size="small"
              name="availableCount" 
              value={form.availableCount} 
              onChange={onChange} 
              required 
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Features (comma separated)"
              fullWidth
              size="small"
              name="features"
              value={form.features}
              onChange={onChange}
              placeholder="AC, GPS, Airbags, Bluetooth"
              helperText="Separate features with commas"
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="caption" fontWeight={600} gutterBottom>
              Vehicle Images (Max 3)
            </Typography>

            <Box
              sx={{
                border: `1px dashed ${COLORS.border}`,
                borderRadius: 1,
                p: 1.5,
                textAlign: "center",
                bgcolor: COLORS.light,
              }}
            >
              <input
                accept="image/*"
                type="file"
                id="vehicle-images"
                multiple
                hidden
                onChange={handleImageChange}
              />
              <label htmlFor="vehicle-images">
                <Button
                  variant="outlined"
                  component="span"
                  size="small"
                  startIcon={<CloudUploadIcon />}
                  sx={{ mb: 1 }}
                >
                  Choose Images
                </Button>
              </label>

              {previews.length > 0 && (
                <Grid container spacing={1} sx={{ mt: 1 }}>
                  {previews.map((preview, index) => (
                    <Grid item xs={4} key={index}>
                      <Box sx={{ position: "relative" }}>
                        <Card sx={{ borderRadius: 1 }}>
                          <CardMedia
                            component="img"
                            height="60"
                            image={preview}
                            alt={`Vehicle ${index + 1}`}
                          />
                        </Card>
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: -6,
                            right: -6,
                            bgcolor: "error.main",
                            color: "white",
                            width: 20,
                            height: 20,
                            "&:hover": { bgcolor: "error.dark" },
                          }}
                          onClick={() => removeImage(index)}
                        >
                          <DeleteIcon sx={{ fontSize: 12 }} />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 1.5 }}>
        <Button onClick={onClose} size="small" disabled={saving}>
          Cancel
        </Button>
        <Button 
          onClick={submit} 
          variant="contained" 
          size="small"
          disabled={saving}
          sx={{ borderRadius: 1, bgcolor: COLORS.dark }}
        >
          {saving ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Add Vehicle"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function VehicleDashboard() {
  const nav = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // State for centers
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Dashboard Stats
  const [stats, setStats] = useState({
    totalCenters: 0,
    totalVehicles: 0,
    availableVehicles: 0,
    bookedVehicles: 0,
    pendingBookings: 0,
    monthlyIncome: 0,
    totalCustomers: 0,
  });

  // State for bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [activeView, setActiveView] = useState("centers");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingTab, setBookingTab] = useState("all");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  
  // Report generation state
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  // Dialog states
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Add vehicle dialog
  const [openAddVehicle, setOpenAddVehicle] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      nav("/login");
      return;
    }
    setAuthToken(token);
    loadCenters();
  }, []);

  const loadCenters = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get("/vehicle-centers/my");
      const centersData = Array.isArray(res.data) ? res.data : [];
      setCenters(centersData);
      
      await loadStats(centersData);
      
      if (centersData.length > 0) {
        await loadAllBookings(centersData);
      } else {
        setBookingsLoading(false);
      }
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load centers");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async (centersData) => {
    try {
      let totalVehicles = 0;
      let availableVehicles = 0;
      let bookedVehicles = 0;
      let pendingBookings = 0;
      let monthlyIncome = 0;
      let uniqueCustomers = new Set();

      const today = new Date();
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      for (const center of centersData) {
        const centerVehicles = center.vehicles || [];
        totalVehicles += centerVehicles.length;
        
        centerVehicles.forEach(vehicle => {
          availableVehicles += vehicle.availableCount || 0;
        });

        try {
          const bookingsRes = await api.get(`/vehicle-bookings/owner/center/${center._id}`);
          const centerBookings = bookingsRes.data || [];
          
          pendingBookings += centerBookings.filter(b => b.status === "pending").length;
          
          const monthlyBookings = centerBookings.filter(b => {
            const bookingDate = new Date(b.createdAt);
            return b.status === "confirmed" && bookingDate >= monthStart && bookingDate <= monthEnd;
          });
          monthlyIncome += monthlyBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
          
          centerBookings.forEach(b => {
            if (b.touristId) uniqueCustomers.add(b.touristId.toString());
          });
        } catch (err) {
          console.log(`No bookings for center: ${center.centerName}`);
        }
      }
      
      bookedVehicles = totalVehicles - availableVehicles;

      setStats({
        totalCenters: centersData.length,
        totalVehicles,
        availableVehicles,
        bookedVehicles,
        pendingBookings,
        monthlyIncome,
        totalCustomers: uniqueCustomers.size,
      });
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  const loadAllBookings = async (centersList) => {
    setBookingsLoading(true);
    try {
      let allBookings = [];
      
      for (const center of centersList) {
        try {
          const res = await api.get(`/vehicle-bookings/owner/center/${center._id}`);
          const centerBookings = Array.isArray(res.data) ? res.data : [];
          
          const bookingsWithCenter = centerBookings.map(booking => ({
            ...booking,
            centerName: center.centerName,
            centerCity: center.location?.city,
          }));
          
          allBookings = [...allBookings, ...bookingsWithCenter];
        } catch (err) {
          console.log(`No bookings for center: ${center.centerName}`);
        }
      }
      
      allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBookings(allBookings);
    } catch (err) {
      console.error("Error loading bookings:", err);
    } finally {
      setBookingsLoading(false);
    }
  };

  const fetchReportData = async () => {
    setReportLoading(true);
    try {
      const centersList = centers;
      
      if (centersList.length === 0) {
        setReportData({
          currentDate: new Date().toLocaleDateString(),
          todayIncome: 0,
          todayBookingsCount: 0,
          weekIncome: 0,
          weekBookingsCount: 0,
          monthIncome: 0,
          monthBookingsCount: 0,
          totalCompletedBookings: 0,
          centersCount: centersList.length,
          totalVehicles: 0,
          mostBookedVehicle: null,
          bookingsByCenter: {},
        });
        setReportLoading(false);
        return;
      }
      
      let allBookings = [];
      for (const center of centersList) {
        try {
          const bookingsRes = await api.get(`/vehicle-bookings/owner/center/${center._id}`);
          const centerBookings = bookingsRes.data || [];
          
          const bookingsWithCenter = centerBookings.map(booking => ({
            ...booking,
            centerName: center.centerName,
            centerCity: center.location?.city,
          }));
          
          allBookings = [...allBookings, ...bookingsWithCenter];
        } catch (err) {
          console.log(`No bookings for center: ${center.centerName}`);
        }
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
      
      const confirmedBookings = allBookings.filter(b => b.status === "confirmed");
      
      const todayBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= today && bookingDate <= todayEnd;
      });
      const todayIncome = todayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      const weekBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= weekStart;
      });
      const weekIncome = weekBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      const monthBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= monthStart;
      });
      const monthIncome = monthBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      
      const vehicleBookings = {};
      confirmedBookings.forEach(b => {
        const vehicleName = b.vehicleName;
        if (!vehicleBookings[vehicleName]) {
          vehicleBookings[vehicleName] = { name: vehicleName, count: 0 };
        }
        vehicleBookings[vehicleName].count += b.quantity || 1;
      });
      
      let mostBookedVehicle = null;
      let maxCount = 0;
      Object.values(vehicleBookings).forEach(v => {
        if (v.count > maxCount) {
          maxCount = v.count;
          mostBookedVehicle = v;
        }
      });
      
      const bookingsByCenter = {};
      confirmedBookings.forEach(b => {
        const centerName = b.centerName;
        if (!bookingsByCenter[centerName]) {
          bookingsByCenter[centerName] = { count: 0, revenue: 0 };
        }
        bookingsByCenter[centerName].count += b.quantity || 1;
        bookingsByCenter[centerName].revenue += b.totalAmount || 0;
      });
      
      const totalVehicles = centersList.reduce((sum, c) => sum + (c.vehicles?.length || 0), 0);
      
      setReportData({
        currentDate: today.toLocaleDateString(),
        todayIncome,
        todayBookingsCount: todayBookings.length,
        weekIncome,
        weekBookingsCount: weekBookings.length,
        monthIncome,
        monthBookingsCount: monthBookings.length,
        totalCompletedBookings: confirmedBookings.length,
        centersCount: centersList.length,
        totalVehicles,
        mostBookedVehicle,
        bookingsByCenter,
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
      const response = await api.post("/vehicle-centers/generate-report", 
        { reportData },
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `owner_earnings_report_${new Date().toISOString().split("T")[0]}.pdf`);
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

  const deleteCenter = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This will also delete all associated bookings.`)) return;
    try {
      await api.delete(`/vehicle-centers/${id}`);
      loadCenters();
      setSnackbar({ open: true, message: "Center deleted successfully", severity: "success" });
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setDetailsDialogOpen(true);
  };

  const handleConfirmBooking = async () => {
    try {
      await api.put(`/vehicle-bookings/owner/${selectedBooking._id}/confirm`);
      setSnackbar({ open: true, message: "Booking confirmed successfully", severity: "success" });
      setConfirmDialogOpen(false);
      setDetailsDialogOpen(false);
      loadCenters();
    } catch (err) {
      setSnackbar({ open: true, message: err?.response?.data?.message || "Failed to confirm booking", severity: "error" });
    }
  };

  const handleCancelBooking = async () => {
    // ✅ Additional check on frontend before API call
    if (selectedBooking?.status === "confirmed") {
      setSnackbar({ open: true, message: "Confirmed bookings cannot be cancelled!", severity: "error" });
      setCancelDialogOpen(false);
      return;
    }
    
    try {
      await api.put(`/vehicle-bookings/owner/${selectedBooking._id}/cancel`);
      setSnackbar({ open: true, message: "Booking cancelled successfully", severity: "success" });
      setCancelDialogOpen(false);
      setDetailsDialogOpen(false);
      loadCenters();
    } catch (err) {
      setSnackbar({ open: true, message: err?.response?.data?.message || "Failed to cancel booking", severity: "error" });
    }
  };

  const handleDeleteBooking = async () => {
    try {
      await api.delete(`/vehicle-bookings/owner/${selectedBooking._id}`);
      setSnackbar({ open: true, message: "Booking deleted successfully", severity: "success" });
      setDeleteDialogOpen(false);
      setDetailsDialogOpen(false);
      loadCenters();
    } catch (err) {
      setSnackbar({ open: true, message: err?.response?.data?.message || "Failed to delete booking", severity: "error" });
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setAuthToken(null);
    nav("/");
  };

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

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
      case "confirmed": return <CheckCircleIcon sx={{ fontSize: 14 }} />;
      case "pending": return <PendingIcon sx={{ fontSize: 14 }} />;
      case "cancelled": return <CancelIcon sx={{ fontSize: 14 }} />;
      case "completed": return <CheckCircleIcon sx={{ fontSize: 14 }} />;
      default: return <BookOnlineIcon sx={{ fontSize: 14 }} />;
    }
  };

  const filteredBookings = bookingTab === "all" 
    ? bookings 
    : bookings.filter(b => b.status === bookingTab);

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, view: "centers" },
    { text: "My Centers", icon: <DirectionsCarIcon />, view: "centers" },
    { text: "My Bookings", icon: <BookOnlineIcon />, view: "bookings" },
    { text: "Add New Center", icon: <AddIcon />, path: "/vehicle/new" },
    { text: "Generate Report", icon: <PictureAsPdfIcon />, action: handleOpenReportDialog },
    { text: "Home", icon: <HomeIcon />, path: "/" },
    { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
  ];

  const drawer = (
    <Box sx={{ bgcolor: "#1a1a2e", height: "100%", color: "white" }}>
      <Toolbar sx={{ justifyContent: "center", py: 1.5 }}>
        <Avatar sx={{ bgcolor: COLORS.primary, mr: 0.5, width: 32, height: 32 }}>
          <DirectionsCarIcon sx={{ fontSize: 18 }} />
        </Avatar>
        <Typography variant="subtitle1" fontWeight={900} sx={{ color: "#fff", fontSize: "0.85rem" }}>
          VEHICLE OWNER
        </Typography>
      </Toolbar>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />
      <List sx={{ px: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => {
                if (item.view) setActiveView(item.view);
                else if (item.path) nav(item.path);
                else if (item.action) item.action();
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                "&:hover": { bgcolor: "rgba(13,71,161,0.2)" },
                py: 1,
                borderRadius: 1,
                mb: 0.3,
                bgcolor: activeView === item.view ? "rgba(13,71,161,0.3)" : "transparent",
              }}
            >
              <ListItemIcon sx={{ color: "#90caf9", minWidth: 36 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ 
                  fontWeight: activeView === item.view ? 700 : 500,
                  fontSize: "0.8rem",
                  color: "white"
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
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: COLORS.light }}>
      {/* App Bar for mobile */}
      <AppBar
        position="fixed"
        sx={{
          display: { md: "none" },
          bgcolor: "#1a1a2e",
          boxShadow: "none",
          borderBottom: `1px solid ${COLORS.border}`
        }}
      >
        <Toolbar sx={{ minHeight: 56 }}>
          <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 1 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontSize: "1rem", fontWeight: 900 }}>
            Vehicle Dashboard
          </Typography>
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
              {activeView === "centers" ? "Vehicle Dashboard" : "All Bookings"}
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.muted }}>
              {activeView === "centers" 
                ? "Manage your vehicle rental centers"
                : "View and manage all bookings across your centers"}
            </Typography>
          </Box>
          
          <Box sx={{ display: "flex", gap: 1 }}>
            <Tooltip title="Refresh">
              <IconButton
                onClick={loadCenters}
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
              onClick={() => nav("/vehicle/new")}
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
              Add Center
            </Button>
          </Box>
        </Box>

        {/* Dashboard Stats Cards */}
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          <Grid item xs={6} sm={4} md={3}>
            <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
              <StorefrontIcon sx={{ color: COLORS.dark, fontSize: 28, mb: 0.5 }} />
              <Typography variant="h6" fontWeight={900}>{stats.totalCenters}</Typography>
              <Typography variant="caption" color="text.secondary">Total Centers</Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={6} sm={4} md={3}>
            <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
              <DirectionsCarIcon sx={{ color: COLORS.dark, fontSize: 28, mb: 0.5 }} />
              <Typography variant="h6" fontWeight={900}>{stats.totalVehicles}</Typography>
              <Typography variant="caption" color="text.secondary">Total Vehicles</Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={6} sm={4} md={3}>
            <Paper sx={{ p: 1.5, textAlign: "center", borderRadius: 1 }}>
              <EventAvailableIcon sx={{ color: "#4caf50", fontSize: 28, mb: 0.5 }} />
              <Typography variant="h6" fontWeight={900}>{stats.availableVehicles}</Typography>
              <Typography variant="caption" color="text.secondary">Available Vehicles</Typography>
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

        {/* Error Message */}
        {err && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1 }} onClose={() => setErr("")}>
            {err}
          </Alert>
        )}

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert severity={snackbar.severity} sx={{ borderRadius: 1 }}>
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* CENTERS VIEW */}
        {activeView === "centers" && (
          <>
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <CircularProgress size={40} thickness={4} sx={{ color: COLORS.dark }} />
              </Box>
            ) : centers.length === 0 ? (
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
                <StorefrontIcon sx={{ fontSize: 48, color: COLORS.dark, mb: 1 }} />
                <Typography variant="h6" fontWeight={900} gutterBottom>
                  No Vehicle Centers Yet
                </Typography>
                <Typography variant="caption" sx={{ color: COLORS.muted, display: "block", mb: 2 }}>
                  Start by adding your first vehicle rental center
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => nav("/vehicle/new")}
                  sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.75rem", bgcolor: COLORS.dark }}
                >
                  Add Your First Center
                </Button>
              </Paper>
            ) : (
              <AnimatePresence>
                <Grid container spacing={1.5}>
                  {centers.map((center, index) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={center._id}>
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04 }}
                      >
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
                              center.profilePicUrl
                                ? `${API_BASE}${center.profilePicUrl}`
                                : "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=600&q=60"
                            }
                            alt={center.centerName}
                            sx={{ objectFit: "cover" }}
                          />

                          <CardContent sx={{ p: 1.2 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                              <Chip
                                label={center.centerCode || "CENTER"}
                                size="small"
                                sx={{ bgcolor: COLORS.dark, color: "white", fontWeight: 800, fontSize: "0.6rem", height: 20 }}
                              />
                              <Chip
                                label={center.centerType}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: "0.6rem", height: 20 }}
                              />
                            </Box>

                            <Typography variant="body2" fontWeight={900} gutterBottom sx={{ color: COLORS.text, fontSize: "0.85rem" }}>
                              {center.centerName}
                            </Typography>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                              <LocationOnIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                                {center.location?.city || "N/A"}
                              </Typography>
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                              <PhoneIcon sx={{ fontSize: 12, color: COLORS.primary }} />
                              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                                {center.contactNumber || "-"}
                              </Typography>
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
                              <Badge
                                badgeContent={
                                  center.vehicles?.reduce((acc, v) => acc + (v.availableCount || 0), 0) || 0
                                }
                                color="primary"
                                sx={{ "& .MuiBadge-badge": { fontSize: "0.6rem", height: 16, minWidth: 16 } }}
                              >
                                <DirectionsCarIcon sx={{ fontSize: 14, color: COLORS.primary }} />
                              </Badge>
                              <Typography variant="caption" sx={{ color: COLORS.muted }}>
                                {center.vehicles?.length || 0} Vehicles
                              </Typography>
                            </Box>

                            <Divider sx={{ my: 1 }} />

                            <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                                onClick={() => nav(`/vehicle/${center._id}`)}
                                sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.65rem", py: 0.4, px: 1, bgcolor: COLORS.dark }}
                              >
                                View
                              </Button>

                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                                onClick={() => nav(`/vehicle/${center._id}/edit`)}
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
                                startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                                onClick={() => { setSelectedCenter(center); setOpenAddVehicle(true); }}
                                sx={{ borderRadius: 1, fontWeight: 900, fontSize: "0.65rem", py: 0.4, px: 1, bgcolor: "#4caf50" }}
                              >
                                Add Vehicle
                              </Button>

                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<DeleteIcon sx={{ fontSize: 14 }} />}
                                onClick={() => deleteCenter(center._id, center.centerName)}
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
          </>
        )}

        {/* BOOKINGS VIEW */}
        {activeView === "bookings" && (
          <>
            {/* Status Tabs */}
            <Paper sx={{ mb: 2, borderRadius: 1, border: `1px solid ${COLORS.border}` }}>
              <Tabs 
                value={bookingTab} 
                onChange={(e, v) => setBookingTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  "& .MuiTab-root": { fontWeight: 900, fontSize: "0.7rem", minHeight: 40 },
                  "& .MuiTabs-indicator": { bgcolor: COLORS.dark, height: 2 },
                }}
              >
                <Tab label="All" value="all" />
                <Tab label="Pending" value="pending" />
                <Tab label="Confirmed" value="confirmed" />
                <Tab label="Completed" value="completed" />
                <Tab label="Cancelled" value="cancelled" />
              </Tabs>
            </Paper>

            {/* Results count */}
            <Typography variant="caption" sx={{ mb: 1, display: "block", color: COLORS.muted }}>
              Found {filteredBookings.length} bookings
            </Typography>

            {/* Bookings List */}
            {bookingsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <CircularProgress size={40} />
              </Box>
            ) : filteredBookings.length === 0 ? (
              <Paper sx={{ p: 3, textAlign: "center", borderRadius: 1 }}>
                <BookOnlineIcon sx={{ fontSize: 48, color: COLORS.muted, mb: 1 }} />
                <Typography variant="body1" fontWeight={900}>No Bookings Found</Typography>
                <Typography variant="caption" color="text.secondary">
                  {bookingTab === "all" ? "You don't have any bookings yet" : `No ${bookingTab} bookings`}
                </Typography>
              </Paper>
            ) : (
              <Grid container spacing={1.5}>
                {filteredBookings.map((booking) => (
                  <Grid item xs={12} key={booking._id}>
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <Card sx={{ borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: COLORS.shadow }}>
                        <CardContent sx={{ p: 1.2 }}>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={12} sm={4}>
                              <Typography variant="body2" fontWeight={900}>
                                {booking.vehicleName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {booking.centerName}
                              </Typography>
                              <Typography variant="caption" display="block" color="text.secondary">
                                Code: {booking.bookingCode}
                              </Typography>
                            </Grid>
                            
                            <Grid item xs={12} sm={3}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                                <CalendarTodayIcon sx={{ fontSize: 12 }} />
                                <Typography variant="caption">
                                  {new Date(booking.pickupDate).toLocaleDateString()} - {new Date(booking.returnDate).toLocaleDateString()}
                                </Typography>
                              </Box>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <PeopleIcon sx={{ fontSize: 12 }} />
                                <Typography variant="caption">
                                  {booking.touristName} • {booking.quantity} vehicle(s)
                                </Typography>
                              </Box>
                            </Grid>
                            
                            <Grid item xs={12} sm={2}>
                              <Chip 
                                icon={getStatusIcon(booking.status)}
                                label={booking.status.toUpperCase()}
                                color={getStatusColor(booking.status)}
                                size="small"
                                sx={{ fontWeight: 900, height: 24, fontSize: "0.65rem" }}
                              />
                              <Typography variant="body2" sx={{ color: COLORS.dark, fontWeight: 900, mt: 0.5, fontSize: "0.85rem" }}>
                                Rs. {booking.totalAmount?.toLocaleString()}
                              </Typography>
                            </Grid>
                            
                            <Grid item xs={12} sm={3}>
                              <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                                <Tooltip title="View Details">
                                  <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                                    onClick={() => handleViewBooking(booking)}
                                    sx={{ borderRadius: 1, fontSize: "0.65rem", py: 0.3, px: 1 }}
                                  >
                                    Details
                                  </Button>
                                </Tooltip>
                                
                                {/* ✅ Show Confirm button only for pending bookings */}
                                {booking.status === "pending" && (
                                  <Tooltip title="Confirm">
                                    <Button
                                      variant="contained"
                                      size="small"
                                      color="success"
                                      onClick={() => { setSelectedBooking(booking); setConfirmDialogOpen(true); }}
                                      sx={{ borderRadius: 1, fontSize: "0.65rem", py: 0.3, px: 1 }}
                                    >
                                      Confirm
                                    </Button>
                                  </Tooltip>
                                )}
                                
                                {/* ✅ Show Cancel button ONLY for pending bookings (NOT for confirmed) */}
                                {booking.status === "pending" && (
                                  <Tooltip title="Cancel">
                                    <Button
                                      variant="contained"
                                      size="small"
                                      color="error"
                                      onClick={() => { setSelectedBooking(booking); setCancelDialogOpen(true); }}
                                      sx={{ borderRadius: 1, fontSize: "0.65rem", py: 0.3, px: 1 }}
                                    >
                                      Cancel
                                    </Button>
                                  </Tooltip>
                                )}
                                
                                {/* ✅ Delete button - available for all */}
                                <Tooltip title="Delete">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => { setSelectedBooking(booking); setDeleteDialogOpen(true); }}
                                    sx={{ borderRadius: 1, p: 0.4 }}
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
          </>
        )}
      </Box>

      {/* Report Dialog */}
      <Dialog open={reportDialogOpen} onClose={() => setReportDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.light, py: 1.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PictureAsPdfIcon sx={{ color: COLORS.dark }} />
            <Typography variant="h6" fontWeight={900} sx={{ color: COLORS.dark }}>
              Vehicle Earnings Report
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
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">Today's Income</Typography>
                  <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                    Rs. {reportData.todayIncome.toLocaleString()}
                  </Typography>
                  <Typography variant="caption">{reportData.todayBookingsCount} bookings</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">This Week's Income</Typography>
                  <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                    Rs. {reportData.weekIncome.toLocaleString()}
                  </Typography>
                  <Typography variant="caption">{reportData.weekBookingsCount} bookings</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 1.5, textAlign: "center", bgcolor: COLORS.light, borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">This Month's Income</Typography>
                  <Typography variant="h5" fontWeight={900} sx={{ color: COLORS.dark }}>
                    Rs. {reportData.monthIncome.toLocaleString()}
                  </Typography>
                  <Typography variant="caption">{reportData.monthBookingsCount} bookings</Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" fontWeight={900} sx={{ mb: 1 }}>
                  Performance Statistics
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Total Completed Bookings</Typography>
                    <Typography variant="body1" fontWeight={900}>{reportData.totalCompletedBookings}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Total Centers</Typography>
                    <Typography variant="body1" fontWeight={900}>{reportData.centersCount}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Total Vehicles</Typography>
                    <Typography variant="body1" fontWeight={900}>{reportData.totalVehicles}</Typography>
                  </Grid>
                </Grid>
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" fontWeight={900} sx={{ mb: 1 }}>
                  Most Booked Vehicle
                </Typography>
                {reportData.mostBookedVehicle ? (
                  <Paper sx={{ p: 1, bgcolor: COLORS.light, borderRadius: 1 }}>
                    <Typography variant="body2" fontWeight={900}>
                      {reportData.mostBookedVehicle.name}
                    </Typography>
                    <Typography variant="caption">
                      {reportData.mostBookedVehicle.count} bookings
                    </Typography>
                  </Paper>
                ) : (
                  <Typography variant="caption" color="text.secondary">No bookings yet</Typography>
                )}
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" fontWeight={900} sx={{ mb: 1 }}>
                  Performance by Center
                </Typography>
                {Object.keys(reportData.bookingsByCenter).length > 0 ? (
                  <Stack spacing={1}>
                    {Object.entries(reportData.bookingsByCenter).map(([name, data]) => (
                      <Paper key={name} sx={{ p: 1, bgcolor: COLORS.light, borderRadius: 1 }}>
                        <Typography variant="body2" fontWeight={900}>{name}</Typography>
                        <Typography variant="caption">
                          {data.count} bookings • Rs. {data.revenue.toLocaleString()} revenue
                        </Typography>
                      </Paper>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="caption" color="text.secondary">No center data available</Typography>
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

      {/* Booking Details Dialog */}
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
                <Typography variant="subtitle1" fontWeight={900}>
                  {selectedBooking.vehicleName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {selectedBooking.centerName}
                </Typography>
                <Chip 
                  icon={getStatusIcon(selectedBooking.status)}
                  label={selectedBooking.status.toUpperCase()}
                  color={getStatusColor(selectedBooking.status)}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Booking Code</Typography>
                <Typography variant="body2">{selectedBooking.bookingCode}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Tourist</Typography>
                <Typography variant="body2">{selectedBooking.touristName}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Pickup Date</Typography>
                <Typography variant="body2">{new Date(selectedBooking.pickupDate).toLocaleDateString()}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Return Date</Typography>
                <Typography variant="body2">{new Date(selectedBooking.returnDate).toLocaleDateString()}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Quantity</Typography>
                <Typography variant="body2">{selectedBooking.quantity}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Total Days</Typography>
                <Typography variant="body2">{selectedBooking.totalDays}</Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">Pickup Location</Typography>
                <Typography variant="body2">{selectedBooking.pickupLocation}</Typography>
              </Grid>

              {selectedBooking.specialRequests && (
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">Special Requests</Typography>
                  <Paper sx={{ p: 1, bgcolor: COLORS.light, borderRadius: 1 }}>
                    <Typography variant="body2">{selectedBooking.specialRequests}</Typography>
                  </Paper>
                </Grid>
              )}

              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Price per day</Typography>
                <Typography variant="body2">Rs. {selectedBooking.pricePerDay?.toLocaleString()}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Total Amount</Typography>
                <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.dark }}>
                  Rs. {selectedBooking.totalAmount?.toLocaleString()}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: COLORS.light, py: 1 }}>
          {/* ✅ Show Confirm button only for pending bookings */}
          {selectedBooking?.status === "pending" && (
            <Button 
              onClick={() => { setDetailsDialogOpen(false); setConfirmDialogOpen(true); }} 
              variant="contained" 
              color="success"
              size="small" 
              sx={{ borderRadius: 1 }}
            >
              Confirm
            </Button>
          )}
          
          {/* ✅ Show Cancel button ONLY for pending bookings (NOT for confirmed) */}
          {selectedBooking?.status === "pending" && (
            <Button 
              onClick={() => { setDetailsDialogOpen(false); setCancelDialogOpen(true); }} 
              variant="outlined" 
              color="error" 
              size="small" 
              sx={{ borderRadius: 1 }}
            >
              Cancel
            </Button>
          )}
          
          {/* ✅ Show message for confirmed bookings */}
          {selectedBooking?.status === "confirmed" && (
            <Typography variant="caption" sx={{ color: "#f44336", px: 1 }}>
              ⚠️ Confirmed bookings cannot be cancelled
            </Typography>
          )}
          
          <Button onClick={() => setDetailsDialogOpen(false)} size="small">Close</Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle sx={{ fontSize: "1rem", py: 1.5, fontWeight: 900, color: COLORS.dark }}>
          Confirm Booking?
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ borderRadius: 1 }}>
            Are you sure you want to confirm this booking?
            <Typography variant="caption" display="block" sx={{ mt: 1, color: "#f44336" }}>
              ⚠️ Once confirmed, this booking cannot be cancelled!
            </Typography>
          </Alert>
        </DialogContent>
        <DialogActions sx={{ py: 1 }}>
          <Button onClick={() => setConfirmDialogOpen(false)} size="small">Cancel</Button>
          <Button onClick={handleConfirmBooking} color="success" variant="contained" size="small">Confirm</Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Dialog - with status check */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle sx={{ fontSize: "1rem", py: 1.5, fontWeight: 900, color: COLORS.dark }}>
          Cancel Booking?
        </DialogTitle>
        <DialogContent>
          {selectedBooking?.status === "confirmed" ? (
            <Alert severity="error" sx={{ borderRadius: 1 }}>
              ⚠️ This booking has been confirmed and cannot be cancelled.
              <br />
              Please contact customer support if you need assistance.
            </Alert>
          ) : (
            <Alert severity="warning" sx={{ borderRadius: 1 }}>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ py: 1 }}>
          <Button onClick={() => setCancelDialogOpen(false)} size="small">Close</Button>
          {selectedBooking?.status !== "confirmed" && (
            <Button onClick={handleCancelBooking} color="error" variant="contained" size="small">
              Yes, Cancel
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle sx={{ fontSize: "1rem", py: 1.5, fontWeight: 900, color: COLORS.dark }}>
          Delete Booking?
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ borderRadius: 1 }}>
            This action cannot be undone.
            {selectedBooking?.status === "confirmed" && (
              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                ⚠️ This booking is confirmed. Deleting it will remove all records.
              </Typography>
            )}
          </Alert>
        </DialogContent>
        <DialogActions sx={{ py: 1 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} size="small">Cancel</Button>
          <Button onClick={handleDeleteBooking} color="error" variant="contained" size="small">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Add Vehicle Dialog */}
      <AddVehicleDialog
        open={openAddVehicle}
        center={selectedCenter}
        onClose={() => setOpenAddVehicle(false)}
        onSuccess={loadCenters}
      />

      {/* FAB for mobile */}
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
        onClick={() => nav("/vehicle/new")}
      >
        <AddIcon sx={{ color: "white" }} />
      </Fab>
    </Box>
  );
}