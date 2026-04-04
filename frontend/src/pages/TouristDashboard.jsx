// frontend/src/pages/TouristDashboard.jsx - Complete updated version with proper feedback rules
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Button,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  InputAdornment,
  Rating,
  Tab,
  Tabs,
  Snackbar,
  Tooltip,
} from "@mui/material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LogoutIcon from "@mui/icons-material/Logout";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LanguageIcon from "@mui/icons-material/Language";
import HotelIcon from "@mui/icons-material/Hotel";
import TourIcon from "@mui/icons-material/Tour";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import PersonIcon from "@mui/icons-material/Person";
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import StarIcon from "@mui/icons-material/Star";
import RateReviewIcon from "@mui/icons-material/RateReview";
import FeedbackIcon from "@mui/icons-material/Feedback";
import WarningIcon from "@mui/icons-material/Warning";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const API_BASE = "http://localhost:5000";

export default function TouristDashboard() {
  const navigate = useNavigate();

  const COLORS = {
    dark: "#0D47A1",
    dark2: "#0b3a86",
    primary: "#1976D2",
    light: "#E3F2FD",
    border: "rgba(13,71,161,0.18)",
    shadow: "0 4px 12px rgba(0,0,0,0.08)",
    text: "#0f172a",
    muted: "rgba(15,23,42,0.72)",
    glass: "#ffffff",
    soft: "#fafafa",
    success: "#4caf50",
    warning: "#ff9800",
    error: "#f44336",
    info: "#2196f3",
  };

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sectionLoading, setSectionLoading] = useState(true);
  const [error, setError] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const [hotels, setHotels] = useState([]);
  const [vehicleCenters, setVehicleCenters] = useState([]);
  const [guides, setGuides] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [myFeedback, setMyFeedback] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [feedbackTab, setFeedbackTab] = useState(0);

  // Feedback Dialog
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackTitle, setFeedbackTitle] = useState("");
  const [feedbackComment, setFeedbackComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // ✅ Edit Feedback Dialog
  const [editFeedbackDialogOpen, setEditFeedbackDialogOpen] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState(null);
  const [editRating, setEditRating] = useState(0);
  const [editTitle, setEditTitle] = useState("");
  const [editComment, setEditComment] = useState("");
  const [updatingFeedback, setUpdatingFeedback] = useState(false);
  const [editError, setEditError] = useState("");

  // Delete Feedback Dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingFeedback, setDeletingFeedback] = useState(null);

  // Filter states for each section
  const [hotelSearch, setHotelSearch] = useState("");
  const [hotelLocation, setHotelLocation] = useState("");
  const [hotelType, setHotelType] = useState("");
  const [hotelRating, setHotelRating] = useState("");
  
  const [centerSearch, setCenterSearch] = useState("");
  const [centerLocation, setCenterLocation] = useState("");
  const [centerType, setCenterType] = useState("");
  
  const [guideSearch, setGuideSearch] = useState("");
  const [guideCity, setGuideCity] = useState("");
  const [guideLanguage, setGuideLanguage] = useState("");
  const [guideExperience, setGuideExperience] = useState("");
  
  const [roomSearch, setRoomSearch] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("");
  const [roomHotelFilter, setRoomHotelFilter] = useState("");
  const [roomPriceRange, setRoomPriceRange] = useState([0, 50000]);
  const [roomACFilter, setRoomACFilter] = useState("");
  
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState("");
  const [vehicleTransmissionFilter, setVehicleTransmissionFilter] = useState("");
  const [vehiclePriceRange, setVehiclePriceRange] = useState([0, 50000]);
  const [vehicleFuelFilter, setVehicleFuelFilter] = useState("");

  // Unique filter options
  const [hotelLocations, setHotelLocations] = useState([]);
  const [hotelTypes, setHotelTypes] = useState([]);
  const [hotelRatings, setHotelRatings] = useState([1, 2, 3, 4, 5]);
  
  const [centerLocations, setCenterLocations] = useState([]);
  const [centerTypes, setCenterTypes] = useState([]);
  
  const [guideCities, setGuideCities] = useState([]);
  const [guideLanguages, setGuideLanguages] = useState([]);
  const [guideExperienceLevels, setGuideExperienceLevels] = useState(["0-2", "3-5", "6-10", "10+"]);
  
  const [roomTypes, setRoomTypes] = useState([]);
  const [roomHotels, setRoomHotels] = useState([]);
  const [roomACOptions, setRoomACOptions] = useState(["AC", "Non-AC"]);
  
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [vehicleTransmissions, setVehicleTransmissions] = useState([]);
  const [vehicleFuels, setVehicleFuels] = useState([]);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [editForm, setEditForm] = useState({
    displayName: "",
    phoneNumber: "",
    address: "",
    city: "",
    country: "",
    preferredLanguage: "",
    currency: "",
    bio: "",
    facebook: "",
    instagram: "",
    twitter: "",
  });

  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setAuthToken(token);
    loadProfile();
    loadHomeSections();
    loadMyFeedback();
    loadAllBookings();
  }, []);

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const loadProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/tourist/profile");
      setProfile(res.data);

      setEditForm({
        displayName: res.data.displayName || "",
        phoneNumber: res.data.phoneNumber || "",
        address: res.data.address || "",
        city: res.data.city || "",
        country: res.data.country || "Sri Lanka",
        preferredLanguage: res.data.preferredLanguage || "English",
        currency: res.data.currency || "LKR",
        bio: res.data.bio || "",
        facebook: res.data.socialLinks?.facebook || "",
        instagram: res.data.socialLinks?.instagram || "",
        twitter: res.data.socialLinks?.twitter || "",
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const loadHomeSections = async () => {
    setSectionLoading(true);

    try {
      const [hotelRes, centerRes, guideRes] = await Promise.all([
        api.get("/hotels/all"),
        api.get("/vehicle-centers/all"),
        api.get("/guides/all"),
      ]);

      const hotelList = Array.isArray(hotelRes.data)
        ? hotelRes.data
        : hotelRes.data?.data || hotelRes.data?.hotels || [];

      const centerList = Array.isArray(centerRes.data)
        ? centerRes.data
        : centerRes.data?.data || centerRes.data?.centers || [];

      const guideList = Array.isArray(guideRes.data)
        ? guideRes.data
        : guideRes.data?.data || guideRes.data?.guides || [];

      setHotels(hotelList);
      setVehicleCenters(centerList);
      setGuides(guideList);

      const uniqueHotelLocations = [...new Set(hotelList.map(h => getLocationText(h.location)).filter(l => l !== "No location"))];
      const uniqueHotelTypes = [...new Set(hotelList.map(h => h.hotelType).filter(Boolean))];
      setHotelLocations(uniqueHotelLocations.sort());
      setHotelTypes(uniqueHotelTypes.sort());

      const uniqueCenterLocations = [...new Set(centerList.map(c => getLocationText(c.location)).filter(l => l !== "No location"))];
      const uniqueCenterTypes = [...new Set(centerList.map(c => c.centerType).filter(Boolean))];
      setCenterLocations(uniqueCenterLocations.sort());
      setCenterTypes(uniqueCenterTypes.sort());

      const uniqueGuideCities = [...new Set(guideList.map(g => g.city).filter(Boolean))];
      const uniqueGuideLanguages = [...new Set(guideList.flatMap(g => getLanguagesArray(g.languages)).filter(Boolean))];
      setGuideCities(uniqueGuideCities.sort());
      setGuideLanguages(uniqueGuideLanguages.sort());

      const roomList = hotelList.flatMap((hotel) =>
        Array.isArray(hotel.rooms)
          ? hotel.rooms.map((room) => ({
              ...room,
              hotelId: hotel._id,
              hotelName: hotel.hotelName || "Hotel",
              hotelProfilePicUrl: hotel.profilePicUrl || "",
            }))
          : []
      );

      const uniqueRoomTypes = [...new Set(roomList.map(r => r.roomType).filter(Boolean))];
      const uniqueRoomHotels = [...new Set(roomList.map(r => r.hotelName).filter(Boolean))];
      setRoomTypes(uniqueRoomTypes.sort());
      setRoomHotels(uniqueRoomHotels.sort());

      const vehicleList = centerList.flatMap((center) =>
        Array.isArray(center.vehicles)
          ? center.vehicles.map((vehicle) => ({
              ...vehicle,
              centerId: center._id,
              centerName: center.centerName || "Vehicle Center",
              centerProfilePicUrl: center.profilePicUrl || "",
            }))
          : []
      );

      const uniqueVehicleTypes = [...new Set(vehicleList.map(v => v.vehicleType).filter(Boolean))];
      const uniqueTransmissions = [...new Set(vehicleList.map(v => v.transmission).filter(Boolean))];
      const uniqueFuels = [...new Set(vehicleList.map(v => v.fuelType).filter(Boolean))];
      setVehicleTypes(uniqueVehicleTypes.sort());
      setVehicleTransmissions(uniqueTransmissions.sort());
      setVehicleFuels(uniqueFuels.sort());

      setRooms(roomList);
      setVehicles(vehicleList);
    } catch (err) {
      console.error("Failed to load dashboard sections", err);
    } finally {
      setSectionLoading(false);
    }
  };

  const loadMyFeedback = async () => {
    try {
      const res = await api.get("/feedback/my-feedback");
      setMyFeedback(res.data || []);
    } catch (err) {
      console.error("Failed to load feedback", err);
    }
  };

  const loadAllBookings = async () => {
    try {
      const [hotelBookings, vehicleBookings, guideBookings] = await Promise.all([
        api.get("/bookings/my-bookings").catch(() => ({ data: [] })),
        api.get("/vehicle-bookings/my-bookings").catch(() => ({ data: [] })),
        api.get("/guide-bookings/my-bookings").catch(() => ({ data: [] })),
      ]);

      const all = [
        ...(hotelBookings.data || []).map(b => ({ ...b, type: "hotel" })),
        ...(vehicleBookings.data || []).map(b => ({ ...b, type: "vehicle" })),
        ...(guideBookings.data || []).map(b => ({ ...b, type: "guide" })),
      ];
      
      all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAllBookings(all);
    } catch (err) {
      console.error("Failed to load bookings", err);
    }
  };

  const openFeedbackDialog = (booking, provider) => {
    setSelectedBooking(booking);
    setSelectedProvider(provider);
    setFeedbackRating(0);
    setFeedbackTitle("");
    setFeedbackComment("");
    setFeedbackDialogOpen(true);
  };

  const handleSubmitFeedback = async () => {
    if (feedbackRating === 0) {
      setError("Please select a rating");
      return;
    }
    if (!feedbackTitle.trim()) {
      setError("Please enter a title");
      return;
    }
    if (!feedbackComment.trim()) {
      setError("Please enter your feedback");
      return;
    }

    setSubmittingFeedback(true);
    setError("");

    try {
      await api.post("/feedback", {
        bookingId: selectedBooking._id,
        bookingType: selectedBooking.type,
        rating: feedbackRating,
        title: feedbackTitle.trim(),
        comment: feedbackComment.trim(),
        providerId: selectedProvider._id,
        providerType: selectedBooking.type === "hotel" ? "hotel" : selectedBooking.type === "vehicle" ? "vehicleCenter" : "guide",
        providerName: selectedProvider.name || selectedProvider.hotelName || selectedProvider.displayName || selectedProvider.centerName,
      });

      setFeedbackDialogOpen(false);
      loadMyFeedback();
      showSnackbar("Feedback submitted successfully! Thank you for your review.", "success");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback");
      showSnackbar(err.response?.data?.message || "Failed to submit feedback", "error");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // ✅ Handle Edit Feedback - Check if feedback is verified
  const handleEditFeedback = (feedback) => {
    // Check if feedback is verified by admin
    if (feedback.isVerified) {
      showSnackbar("This feedback has been verified by admin and cannot be edited anymore. You can only delete it.", "warning");
      return;
    }
    
    // Check if feedback is older than 7 days
    const daysOld = (Date.now() - new Date(feedback.createdAt)) / (1000 * 60 * 60 * 24);
    if (daysOld > 7) {
      showSnackbar("Feedback older than 7 days cannot be edited.", "warning");
      return;
    }
    
    setEditingFeedback(feedback);
    setEditRating(feedback.rating);
    setEditTitle(feedback.title);
    setEditComment(feedback.comment);
    setEditError("");
    setEditFeedbackDialogOpen(true);
  };

  // ✅ Handle Update Feedback
  const handleUpdateFeedback = async () => {
    if (editRating === 0) {
      setEditError("Please select a rating");
      return;
    }
    if (!editTitle.trim()) {
      setEditError("Please enter a title");
      return;
    }
    if (!editComment.trim()) {
      setEditError("Please enter your feedback");
      return;
    }

    setUpdatingFeedback(true);
    setEditError("");

    try {
      await api.put(`/feedback/${editingFeedback._id}`, {
        rating: editRating,
        title: editTitle.trim(),
        comment: editComment.trim(),
      });

      setEditFeedbackDialogOpen(false);
      await loadMyFeedback(); // Refresh feedback list
      showSnackbar("Feedback updated successfully! It will need admin verification again.", "success");
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Failed to update feedback";
      setEditError(errorMsg);
      showSnackbar(errorMsg, "error");
    } finally {
      setUpdatingFeedback(false);
    }
  };

  // ✅ Handle Delete Feedback - Always allowed
  const handleDeleteClick = (feedback) => {
    setDeletingFeedback(feedback);
    setDeleteDialogOpen(true);
  };

  const handleDeleteFeedback = async () => {
    if (!deletingFeedback) return;
    
    try {
      await api.delete(`/feedback/${deletingFeedback._id}`);
      setDeleteDialogOpen(false);
      await loadMyFeedback();
      showSnackbar("Feedback deleted successfully", "success");
    } catch (err) {
      showSnackbar(err.response?.data?.message || "Failed to delete feedback", "error");
    } finally {
      setDeletingFeedback(null);
    }
  };

  // Filter functions
  const filteredHotels = hotels.filter(hotel => {
    const nameMatch = hotel.hotelName?.toLowerCase().includes(hotelSearch.toLowerCase()) || false;
    const locationMatch = !hotelLocation || getLocationText(hotel.location) === hotelLocation;
    const typeMatch = !hotelType || hotel.hotelType === hotelType;
    const ratingMatch = !hotelRating || (hotel.starRating && hotel.starRating >= parseInt(hotelRating));
    return nameMatch && locationMatch && typeMatch && ratingMatch;
  });

  const filteredCenters = vehicleCenters.filter(center => {
    const nameMatch = center.centerName?.toLowerCase().includes(centerSearch.toLowerCase()) || false;
    const locationMatch = !centerLocation || getLocationText(center.location) === centerLocation;
    const typeMatch = !centerType || center.centerType === centerType;
    return nameMatch && locationMatch && typeMatch;
  });

  const filteredGuides = guides.filter(guide => {
    const nameMatch = guide.displayName?.toLowerCase().includes(guideSearch.toLowerCase()) || false;
    const cityMatch = !guideCity || guide.city === guideCity;
    const languageMatch = !guideLanguage || getLanguagesArray(guide.languages).includes(guideLanguage);
    
    let experienceMatch = true;
    if (guideExperience) {
      const exp = guide.experienceYears || 0;
      if (guideExperience === "0-2") experienceMatch = exp >= 0 && exp <= 2;
      else if (guideExperience === "3-5") experienceMatch = exp >= 3 && exp <= 5;
      else if (guideExperience === "6-10") experienceMatch = exp >= 6 && exp <= 10;
      else if (guideExperience === "10+") experienceMatch = exp >= 10;
    }
    
    return nameMatch && cityMatch && languageMatch && experienceMatch;
  });

  const filteredRooms = rooms.filter(room => {
    const nameMatch = room.roomType?.toLowerCase().includes(roomSearch.toLowerCase()) || false;
    const typeMatch = !roomTypeFilter || room.roomType === roomTypeFilter;
    const hotelMatch = !roomHotelFilter || room.hotelName === roomHotelFilter;
    const priceMatch = room.pricePerNight >= roomPriceRange[0] && room.pricePerNight <= roomPriceRange[1];
    const acMatch = !roomACFilter || room.acType === roomACFilter;
    return nameMatch && typeMatch && hotelMatch && priceMatch && acMatch;
  });

  const filteredVehicles = vehicles.filter(vehicle => {
    const nameMatch = vehicle.vehicleName?.toLowerCase().includes(vehicleSearch.toLowerCase()) || false;
    const typeMatch = !vehicleTypeFilter || vehicle.vehicleType === vehicleTypeFilter;
    const transMatch = !vehicleTransmissionFilter || vehicle.transmission === vehicleTransmissionFilter;
    const fuelMatch = !vehicleFuelFilter || vehicle.fuelType === vehicleFuelFilter;
    const priceMatch = vehicle.pricePerDay >= vehiclePriceRange[0] && vehicle.pricePerDay <= vehiclePriceRange[1];
    return nameMatch && typeMatch && transMatch && fuelMatch && priceMatch;
  });

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setAuthToken(null);
    navigate("/");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfilePicture(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async () => {
    setUpdating(true);
    setError("");

    try {
      const formData = new FormData();

      Object.keys(editForm).forEach((key) => {
        formData.append(key, editForm[key] ?? "");
      });

      if (profilePicture) {
        formData.append("profilePicture", profilePicture);
      }

      const res = await api.put("/tourist/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setProfile(res.data.profile);
      setEditDialogOpen(false);
      setProfilePicture(null);
      setPreview("");
      showSnackbar("Profile updated successfully!", "success");
    } catch (err) {
      setError(err?.response?.data?.message || "Update failed");
      showSnackbar(err?.response?.data?.message || "Update failed", "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteProfile = async () => {
    try {
      await api.delete("/tourist/profile");
      localStorage.clear();
      sessionStorage.clear();
      setAuthToken(null);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Delete failed");
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const getImageUrl = (path, type) => {
    if (typeof path === "string" && path.trim() !== "") {
      return path.startsWith("http") ? path : `${API_BASE}${path}`;
    }
    if (type === "guide") return "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80";
    if (type === "center") return "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80";
    if (type === "vehicle") return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
    return "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";
  };

  const getRoomImageUrl = (room) => {
    if (Array.isArray(room?.images) && room.images.length > 0) {
      const first = room.images[0];
      return typeof first === "string" && first.startsWith("http") ? first : `${API_BASE}${first}`;
    }
    if (room?.hotelProfilePicUrl) {
      return room.hotelProfilePicUrl.startsWith("http") ? room.hotelProfilePicUrl : `${API_BASE}${room.hotelProfilePicUrl}`;
    }
    return "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80";
  };

  const getVehicleImageUrl = (vehicle) => {
    if (Array.isArray(vehicle?.images) && vehicle.images.length > 0) {
      const first = vehicle.images[0];
      return typeof first === "string" && first.startsWith("http") ? first : `${API_BASE}${first}`;
    }
    if (vehicle?.centerProfilePicUrl) {
      return vehicle.centerProfilePicUrl.startsWith("http") ? vehicle.centerProfilePicUrl : `${API_BASE}${vehicle.centerProfilePicUrl}`;
    }
    return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
  };

  const getLocationText = (location) => {
    if (!location) return "No location";
    if (typeof location === "string") return location;
    if (typeof location === "object") {
      return location.fullAddress || location.city || location.country || "No location";
    }
    return "No location";
  };

  const safeText = (value, fallback = "Not available") => {
    if (value === null || value === undefined || value === "") return fallback;
    if (typeof value === "object") return fallback;
    return value;
  };

  const getLanguagesText = (languages) => {
    if (Array.isArray(languages)) return languages.join(", ");
    if (typeof languages === "string") return languages;
    return "English / Sinhala";
  };

  const getLanguagesArray = (languages) => {
    if (!languages) return [];
    if (Array.isArray(languages)) return languages;
    if (typeof languages === "string") return languages.split(",").map(l => l.trim());
    return [];
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", bgcolor: "#f5f5f5" }}>
        <CircularProgress size={48} thickness={4} sx={{ color: COLORS.dark }} />
      </Box>
    );
  }

  if (!profile) {
    return (
      <Box sx={{ p: 3, bgcolor: "#f5f5f5", minHeight: "100vh" }}>
        <Paper sx={{ p: 3, maxWidth: 450, mx: "auto", borderRadius: 1, textAlign: "center" }}>
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 1, fontSize: "13px" }}>
            Profile not found. Please create your profile first.
          </Alert>
          <Button variant="contained" onClick={() => navigate("/create-tourist-profile")} sx={{ borderRadius: 1, fontSize: "13px", py: 0.8, px: 3, bgcolor: COLORS.dark }}>
            Create Profile
          </Button>
        </Paper>
      </Box>
    );
  }

  const memberYear = new Date(profile.memberSince || profile.createdAt || Date.now()).getFullYear();
  const profileImage = profile.profilePicture
    ? `${API_BASE}${profile.profilePicture}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.displayName || "Tourist")}&background=0D47A1&color=fff&size=200`;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5" }}>
      {/* Header */}
      <Box sx={{ bgcolor: "#ffffff", borderBottom: `1px solid ${COLORS.border}`, position: "sticky", top: 0, zIndex: 1000 }}>
        <Box sx={{ maxWidth: "1280px", mx: "auto", px: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap", py: 2 }}>
            <Typography sx={{ fontSize: "28px", fontWeight: 700, color: COLORS.dark }}>Booking.Sudern</Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
              <Button onClick={() => scrollToSection("home")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>Home</Button>
              <Button onClick={() => scrollToSection("hotels")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>Hotels</Button>
              <Button onClick={() => scrollToSection("vehicle-centers")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>Vehicle Centers</Button>
              <Button onClick={() => scrollToSection("guides")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>Guides</Button>
              <Button onClick={() => scrollToSection("feedback-section")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>Feedback</Button>
              <Button onClick={() => scrollToSection("about")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>About</Button>
              <Button onClick={() => scrollToSection("contact")} sx={{ fontSize: "14px", color: "#1f2937", fontWeight: 600, textTransform: "none" }}>Contact</Button>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, border: `1px solid ${COLORS.border}`, borderRadius: 1, px: 1.5, py: 0.8 }}>
              <Avatar src={profileImage} sx={{ width: 36, height: 36 }} />
              <Typography sx={{ fontSize: "14px", fontWeight: 600, color: COLORS.dark }}>{profile.displayName || "Tourist"}</Typography>
              <IconButton onClick={handleLogout} size="small" sx={{ color: COLORS.dark }}><LogoutIcon fontSize="small" /></IconButton>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", py: 1.2, borderTop: `1px solid ${COLORS.border}` }}>
            <Button size="small" onClick={() => scrollToSection("profile-details")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>My Profile</Button>
            <Button size="small" onClick={() => scrollToSection("hotels")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>Hotels</Button>
            <Button size="small" onClick={() => scrollToSection("vehicle-centers")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>Vehicle Centers</Button>
            <Button size="small" onClick={() => scrollToSection("guides")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>Guides</Button>
            <Button size="small" onClick={() => scrollToSection("rooms")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>Rooms</Button>
            <Button size="small" onClick={() => scrollToSection("vehicles")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>Vehicles</Button>
            
            <Button size="small" onClick={() => navigate("/my-vehicle-bookings")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>My Vehicle Bookings</Button>
            <Button size="small" onClick={() => navigate("/my-guide-bookings")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>My Guide Bookings</Button>
            <Button size="small" onClick={() => navigate("/my-bookings")} sx={{ fontSize: "13px", color: COLORS.dark, fontWeight: 600, textTransform: "none" }}>My Room Bookings</Button>
          </Box>
        </Box>
      </Box>

      {/* Hero Section */}
      <Box id="home" sx={{ bgcolor: COLORS.dark, py: 4 }}>
        <Box sx={{ maxWidth: "1280px", mx: "auto", px: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography sx={{ fontSize: "12px", letterSpacing: "1.5px", color: "#fff", opacity: 0.8, mb: 1 }}>WELCOME BACK</Typography>
              <Typography sx={{ fontSize: "38px", fontWeight: 700, color: "#fff", mb: 1.5 }}>Hello, {profile.displayName || "Traveler"} 👋</Typography>
              <Typography sx={{ fontSize: "15px", color: "#fff", opacity: 0.9, mb: 2.5, lineHeight: 1.6 }}>
                Explore hotels, rent vehicles, book guides and manage all your bookings from one clean dashboard.
              </Typography>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button variant="contained" onClick={() => navigate("/hotels")} sx={{ borderRadius: 1, bgcolor: "#fff", color: COLORS.dark, fontWeight: 600, fontSize: "13px", py: 1, px: 3 }}>Explore Hotels</Button>
                <Button variant="outlined" onClick={() => scrollToSection("profile-details")} sx={{ borderRadius: 1, borderColor: "#fff", color: "#fff", fontWeight: 600, fontSize: "13px", py: 1, px: 3 }}>My Profile</Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" alt="Travel" style={{ width: "100%", height: "280px", objectFit: "cover", borderRadius: "8px" }} />
            </Grid>
          </Grid>
        </Box>
      </Box>

      <Box sx={{ maxWidth: "1280px", mx: "auto", px: 3, py: 3 }}>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }} onClose={() => setError("")}>{error}</Alert>}

        {/* Quick Action Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none" }}>
              <HotelIcon sx={{ fontSize: 40, color: COLORS.dark, mb: 1 }} />
              <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>Hotels</Typography>
              <Typography sx={{ fontSize: "11px", color: COLORS.muted, mb: 1.5 }}>Browse and book rooms</Typography>
              <Button fullWidth size="medium" variant="contained" sx={{ borderRadius: 1, fontSize: "11px", py: 0.6, bgcolor: COLORS.dark }} onClick={() => navigate("/hotels")}>View Hotels</Button>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none" }}>
              <TourIcon sx={{ fontSize: 40, color: COLORS.dark, mb: 1 }} />
              <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>Guides</Typography>
              <Typography sx={{ fontSize: "11px", color: COLORS.muted, mb: 1.5 }}>Find trusted guides</Typography>
              <Button fullWidth size="medium" variant="contained" sx={{ borderRadius: 1, fontSize: "11px", py: 0.6, bgcolor: COLORS.dark }} onClick={() => navigate("/guides")}>Find Guides</Button>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none" }}>
              <DirectionsCarIcon sx={{ fontSize: 40, color: COLORS.dark, mb: 1 }} />
              <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>Vehicles</Typography>
              <Typography sx={{ fontSize: "11px", color: COLORS.muted, mb: 1.5 }}>Rent cars and vans</Typography>
              <Button fullWidth size="medium" variant="contained" sx={{ borderRadius: 1, fontSize: "11px", py: 0.6, bgcolor: COLORS.dark }} onClick={() => navigate("/vehicle-centers")}>Rent Vehicles</Button>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper sx={{ p: 2, textAlign: "center", borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none" }}>
              <RateReviewIcon sx={{ fontSize: 40, color: COLORS.dark, mb: 1 }} />
              <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>Feedback</Typography>
              <Typography sx={{ fontSize: "11px", color: COLORS.muted, mb: 1.5 }}>Rate your experiences</Typography>
              <Button fullWidth size="medium" variant="outlined" sx={{ borderRadius: 1, fontSize: "11px", py: 0.6, borderColor: COLORS.dark, color: COLORS.dark }} onClick={() => scrollToSection("feedback-section")}>Give Feedback</Button>
            </Paper>
          </Grid>
        </Grid>

        {/* Profile Section */}
        <section id="profile-details">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Paper sx={{ p: 2.5, borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none", mb: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
                <Typography sx={{ fontSize: "20px", fontWeight: 700, color: COLORS.dark }}>My Profile Details</Typography>
                <Box sx={{ display: "flex", gap: 1.5 }}>
                  <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setEditDialogOpen(true)} sx={{ borderRadius: 1, fontSize: "12px", py: 0.5 }}>Edit Profile</Button>
                  <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => setDeleteDialogOpen(true)} sx={{ borderRadius: 1, fontSize: "12px", py: 0.5 }}>Delete Account</Button>
                </Box>
              </Box>
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: "center", p: 2, border: `1px solid ${COLORS.border}`, borderRadius: 1, bgcolor: COLORS.soft }}>
                    <Avatar src={profileImage} sx={{ width: 120, height: 120, mx: "auto", mb: 1.5, border: `3px solid ${COLORS.dark}` }} />
                    <Typography sx={{ fontSize: "16px", fontWeight: 700 }}>{profile.displayName}</Typography>
                    <Typography sx={{ fontSize: "12px", color: COLORS.muted }}>{profile.fullName || ""}</Typography>
                    <Chip label={`Member since ${memberYear}`} size="small" sx={{ mt: 1, height: 24, fontSize: "11px" }} />
                  </Box>
                </Grid>
                <Grid item xs={12} md={8}>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}><InfoBox icon={<EmailIcon sx={{ fontSize: 16 }} />} label="Email" value={profile.userId?.email || "N/A"} /></Grid>
                    <Grid item xs={12} sm={6}><InfoBox icon={<PhoneIcon sx={{ fontSize: 16 }} />} label="Phone" value={profile.phoneNumber || "N/A"} /></Grid>
                    <Grid item xs={12} sm={6}><InfoBox icon={<LocationOnIcon sx={{ fontSize: 16 }} />} label="Location" value={`${profile.city || "N/A"}, ${profile.country || "Sri Lanka"}`} /></Grid>
                    <Grid item xs={12} sm={6}><InfoBox icon={<LanguageIcon sx={{ fontSize: 16 }} />} label="Language" value={profile.preferredLanguage || "N/A"} /></Grid>
                  </Grid>
                  {profile.bio && (
                    <Paper sx={{ mt: 1.5, p: 1.5, borderRadius: 1, bgcolor: COLORS.soft, border: `1px solid ${COLORS.border}` }}>
                      <Typography sx={{ fontSize: "12px", fontWeight: 600, mb: 0.5 }}>Bio</Typography>
                      <Typography sx={{ fontSize: "11px", color: COLORS.muted }}>{profile.bio}</Typography>
                    </Paper>
                  )}
                </Grid>
              </Grid>
            </Paper>
          </motion.div>
        </section>

        {/* Hotels Section */}
        <FilteredDataSection
          id="hotels"
          title="Hotels"
          items={filteredHotels}
          loading={sectionLoading}
          searchPlaceholder="Search hotels..."
          searchValue={hotelSearch}
          onSearchChange={setHotelSearch}
          filters={[
            { label: "Location", value: hotelLocation, onChange: setHotelLocation, options: hotelLocations },
            { label: "Hotel Type", value: hotelType, onChange: setHotelType, options: hotelTypes },
            { label: "Min Rating", value: hotelRating, onChange: setHotelRating, options: hotelRatings, isRating: true }
          ]}
          onClearFilters={() => {
            setHotelSearch("");
            setHotelLocation("");
            setHotelType("");
            setHotelRating("");
          }}
          renderCard={(hotel) => (
            <TourCard
              image={getImageUrl(hotel.profilePicUrl, "hotel")}
              title={hotel.hotelName || "Hotel"}
              lines={[`📍 ${getLocationText(hotel.location)}`, `🏨 ${safeText(hotel.hotelType, "Hotel")}`, `⭐ ${safeText(hotel.starRating, "N/A")} Stars`]}
              buttonText="View Hotel"
              buttonHref={`/hotel-tourist/${hotel._id}`}
            />
          )}
        />

        {/* Vehicle Centers Section */}
        <FilteredDataSection
          id="vehicle-centers"
          title="Vehicle Rental Centers"
          items={filteredCenters}
          loading={sectionLoading}
          searchPlaceholder="Search centers..."
          searchValue={centerSearch}
          onSearchChange={setCenterSearch}
          filters={[
            { label: "Location", value: centerLocation, onChange: setCenterLocation, options: centerLocations },
            { label: "Center Type", value: centerType, onChange: setCenterType, options: centerTypes }
          ]}
          onClearFilters={() => {
            setCenterSearch("");
            setCenterLocation("");
            setCenterType("");
          }}
          renderCard={(center) => (
            <TourCard
              image={getImageUrl(center.profilePicUrl, "center")}
              title={center.centerName || "Vehicle Center"}
              lines={[`📍 ${getLocationText(center.location)}`, `🚗 ${safeText(center.centerType, "Center")}`, `📞 ${safeText(center.contactNumber, "N/A")}`]}
              buttonText="View Center"
              buttonHref={`/vehicle-center/${center._id}`}
            />
          )}
        />

        {/* Guides Section */}
        <FilteredDataSection
          id="guides"
          title="Guides"
          items={filteredGuides}
          loading={sectionLoading}
          searchPlaceholder="Search guides..."
          searchValue={guideSearch}
          onSearchChange={setGuideSearch}
          filters={[
            { label: "City", value: guideCity, onChange: setGuideCity, options: guideCities },
            { label: "Language", value: guideLanguage, onChange: setGuideLanguage, options: guideLanguages },
            { label: "Experience", value: guideExperience, onChange: setGuideExperience, options: guideExperienceLevels }
          ]}
          onClearFilters={() => {
            setGuideSearch("");
            setGuideCity("");
            setGuideLanguage("");
            setGuideExperience("");
          }}
          renderCard={(guide) => (
            <TourCard
              image={getImageUrl(guide.profilePicUrl, "guide")}
              title={guide.displayName || "Guide"}
              lines={[`📍 ${safeText(guide.city, "N/A")}`, `🗣️ ${getLanguagesText(guide.languages)}`, `📅 ${safeText(guide.experienceYears, 0)} years exp`]}
              buttonText="Book Guide"
              buttonHref={`/book-guide/${guide._id}`}
            />
          )}
        />

        {/* Rooms Section */}
        <FilteredDataSection
          id="rooms"
          title="Hotel Rooms"
          items={filteredRooms}
          loading={sectionLoading}
          searchPlaceholder="Search rooms..."
          searchValue={roomSearch}
          onSearchChange={setRoomSearch}
          filters={[
            { label: "Room Type", value: roomTypeFilter, onChange: setRoomTypeFilter, options: roomTypes },
            { label: "Hotel", value: roomHotelFilter, onChange: setRoomHotelFilter, options: roomHotels },
            { label: "AC Type", value: roomACFilter, onChange: setRoomACFilter, options: roomACOptions }
          ]}
          priceRange={roomPriceRange}
          onPriceRangeChange={setRoomPriceRange}
          maxPrice={50000}
          onClearFilters={() => {
            setRoomSearch("");
            setRoomTypeFilter("");
            setRoomHotelFilter("");
            setRoomPriceRange([0, 50000]);
            setRoomACFilter("");
          }}
          renderCard={(room) => (
            <TourCard
              image={getRoomImageUrl(room)}
              title={room.roomType || "Room"}
              lines={[`🏨 ${safeText(room.hotelName, "Hotel")}`, `❄️ ${safeText(room.acType, "N/A")}`, `💰 Rs. ${safeText(room.pricePerNight, 0)}`, `👥 Max ${safeText(room.maxGuests, 0)} guests`]}
              buttonText="Book Room"
              buttonHref={`/booking/${room.hotelId}?room=${room._id}`}
            />
          )}
        />

        {/* Vehicles Section */}
        <FilteredDataSection
          id="vehicles"
          title="Vehicles"
          items={filteredVehicles}
          loading={sectionLoading}
          searchPlaceholder="Search vehicles..."
          searchValue={vehicleSearch}
          onSearchChange={setVehicleSearch}
          filters={[
            { label: "Vehicle Type", value: vehicleTypeFilter, onChange: setVehicleTypeFilter, options: vehicleTypes },
            { label: "Transmission", value: vehicleTransmissionFilter, onChange: setVehicleTransmissionFilter, options: vehicleTransmissions },
            { label: "Fuel Type", value: vehicleFuelFilter, onChange: setVehicleFuelFilter, options: vehicleFuels }
          ]}
          priceRange={vehiclePriceRange}
          onPriceRangeChange={setVehiclePriceRange}
          maxPrice={50000}
          onClearFilters={() => {
            setVehicleSearch("");
            setVehicleTypeFilter("");
            setVehicleTransmissionFilter("");
            setVehiclePriceRange([0, 50000]);
            setVehicleFuelFilter("");
          }}
          renderCard={(vehicle) => (
            <TourCard
              image={getVehicleImageUrl(vehicle)}
              title={vehicle.vehicleName || "Vehicle"}
              lines={[`🏢 ${safeText(vehicle.centerName, "Center")}`, `🚙 ${safeText(vehicle.vehicleType, "Vehicle")}`, `⚙️ ${safeText(vehicle.transmission, "N/A")}`, `💰 Rs. ${safeText(vehicle.pricePerDay, 0)}/day`]}
              buttonText="Book Vehicle"
              buttonHref={`/vehicle-booking/${vehicle.centerId}/${vehicle._id}`}
            />
          )}
        />

        {/* Feedback Section - COMPLETELY UPDATED */}
        <section id="feedback-section">
          <Paper sx={{ p: 2.5, borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none", mt: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <FeedbackIcon sx={{ color: COLORS.dark, fontSize: 28 }} />
              <Typography sx={{ fontSize: "20px", fontWeight: 700, color: COLORS.dark }}>My Feedback & Reviews</Typography>
            </Box>

            <Tabs value={feedbackTab} onChange={(e, v) => setFeedbackTab(v)} sx={{ mb: 2, borderBottom: `1px solid ${COLORS.border}` }}>
              <Tab label="My Reviews" icon={<RateReviewIcon />} iconPosition="start" />
              <Tab label="Rate Your Bookings" icon={<StarIcon />} iconPosition="start" />
            </Tabs>

            {feedbackTab === 0 && (
              myFeedback.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 1 }}>You haven't written any reviews yet. Rate your bookings to share your experience!</Alert>
              ) : (
                <Grid container spacing={2}>
                  {myFeedback.map((fb) => {
                    // Check if feedback can be edited (not verified AND less than 7 days old)
                    const daysOld = (Date.now() - new Date(fb.createdAt)) / (1000 * 60 * 60 * 24);
                    const canEdit = !fb.isVerified && daysOld <= 7;
                    const canDelete = true; // Always can delete
                    const isVerified = fb.isVerified;
                    const isVisible = fb.isVisible;
                    
                    return (
                      <Grid item xs={12} md={6} key={fb._id}>
                        <Paper sx={{ 
                          p: 2, 
                          border: `1px solid ${COLORS.border}`, 
                          borderRadius: 1,
                          bgcolor: isVerified ? COLORS.soft : "white",
                          position: "relative"
                        }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                            <Box>
                              <Typography variant="body2" fontWeight={700}>{fb.providerName}</Typography>
                              <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}>
                                <Chip 
                                  label={fb.providerType} 
                                  size="small" 
                                  sx={{ height: 20, fontSize: "10px" }}
                                />
                                {isVerified ? (
                                  <Chip 
                                    icon={<CheckCircleIcon sx={{ fontSize: 12 }} />}
                                    label="Verified & Public" 
                                    size="small" 
                                    sx={{ height: 20, fontSize: "10px", bgcolor: COLORS.success, color: "white" }}
                                  />
                                ) : (
                                  <Chip 
                                    icon={<WarningIcon sx={{ fontSize: 12 }} />}
                                    label="Pending Verification" 
                                    size="small" 
                                    sx={{ height: 20, fontSize: "10px", bgcolor: COLORS.warning, color: "white" }}
                                  />
                                )}
                                {fb.isEdited && (
                                  <Chip 
                                    label="Edited" 
                                    size="small" 
                                    sx={{ height: 20, fontSize: "10px", bgcolor: COLORS.info, color: "white" }}
                                  />
                                )}
                              </Box>
                            </Box>
                            <Rating value={fb.rating} readOnly size="small" />
                          </Box>
                          
                          <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 1 }}>{fb.title}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{fb.comment}</Typography>
                          
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              Submitted: {new Date(fb.createdAt).toLocaleDateString()}
                              {fb.lastEditedAt && ` | Edited: ${new Date(fb.lastEditedAt).toLocaleDateString()}`}
                            </Typography>
                            <Box>
                              {canEdit && (
                                <Tooltip title="Edit your review (only available before admin verification)">
                                  <Button 
                                    size="small" 
                                    startIcon={<EditIcon />} 
                                    onClick={() => handleEditFeedback(fb)} 
                                    sx={{ mr: 1, fontSize: "11px" }}
                                  >
                                    Edit
                                  </Button>
                                </Tooltip>
                              )}
                              {!canEdit && fb.isVerified && (
                                <Tooltip title="This review has been verified by admin and cannot be edited">
                                  <Button 
                                    size="small" 
                                    disabled
                                    sx={{ mr: 1, fontSize: "11px", opacity: 0.5 }}
                                  >
                                    Edit (Locked)
                                  </Button>
                                </Tooltip>
                              )}
                              <Button 
                                size="small" 
                                color="error" 
                                onClick={() => handleDeleteClick(fb)} 
                                sx={{ fontSize: "11px" }}
                              >
                                Delete
                              </Button>
                            </Box>
                          </Box>
                          
                          {fb.adminResponse && (
                            <Paper sx={{ mt: 1.5, p: 1.5, bgcolor: COLORS.light, borderRadius: 1 }}>
                              <Typography variant="caption" fontWeight={600} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <PersonIcon sx={{ fontSize: 14 }} /> Admin Response:
                              </Typography>
                              <Typography variant="caption" sx={{ display: "block", mt: 0.5 }}>
                                {fb.adminResponse}
                              </Typography>
                            </Paper>
                          )}
                          
                          {!isVerified && (
                            <Alert severity="info" sx={{ mt: 1.5, py: 0, fontSize: "11px" }}>
                              This review is pending admin verification. Once verified, it will appear publicly and you won't be able to edit it.
                            </Alert>
                          )}
                          
                          {isVerified && (
                            <Alert severity="success" sx={{ mt: 1.5, py: 0, fontSize: "11px" }}>
                              ✓ This review is verified and visible on the provider's page. You cannot edit it, but you can delete it if needed.
                            </Alert>
                          )}
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              )
            )}

            {feedbackTab === 1 && (
              allBookings.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 1 }}>
                  You don't have any bookings yet. Make a booking to leave a review!
                </Alert>
              ) : (
                <Grid container spacing={2}>
                  {allBookings.map((booking) => {
                    const existingFeedback = myFeedback.find(fb => fb.bookingId === booking._id);
                    const alreadyReviewed = !!existingFeedback;
                    
                    return (
                      <Grid item xs={12} md={6} key={booking._id}>
                        <Paper sx={{ p: 2, border: `1px solid ${COLORS.border}`, borderRadius: 1 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {booking.type === "hotel" ? booking.hotelName : 
                                 booking.type === "vehicle" ? booking.vehicleName : 
                                 booking.guideName || booking.displayName || "Service"}
                              </Typography>
                              <Chip 
                                label={booking.status?.toUpperCase()} 
                                size="small" 
                                sx={{ 
                                  height: 20, 
                                  fontSize: "10px", 
                                  mt: 0.5,
                                  bgcolor: booking.status === "confirmed" ? COLORS.success : 
                                           booking.status === "pending" ? COLORS.warning : 
                                           booking.status === "cancelled" ? COLORS.error : "#9e9e9e",
                                  color: "white"
                                }} 
                              />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(booking.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {booking.type === "hotel" ? `Room: ${booking.roomType || "N/A"}` :
                             booking.type === "vehicle" ? `Vehicle: ${booking.vehicleName || "N/A"}` :
                             `Guide Service`}
                          </Typography>
                          
                          {alreadyReviewed ? (
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label="✓ Already Reviewed" 
                                size="small" 
                                sx={{ bgcolor: COLORS.success, color: "white", fontSize: "11px", mr: 1 }}
                              />
                              {existingFeedback.isVerified ? (
                                <Chip 
                                  label="Verified & Public" 
                                  size="small" 
                                  sx={{ bgcolor: COLORS.info, color: "white", fontSize: "11px" }}
                                />
                              ) : (
                                <Chip 
                                  label="Pending Verification" 
                                  size="small" 
                                  sx={{ bgcolor: COLORS.warning, color: "white", fontSize: "11px" }}
                                />
                              )}
                            </Box>
                          ) : (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<StarIcon />}
                              onClick={() => {
                                let provider = {};
                                if (booking.type === "hotel") {
                                  provider = { _id: booking.hotelId, name: booking.hotelName };
                                } else if (booking.type === "vehicle") {
                                  provider = { _id: booking.centerId, name: booking.vehicleName };
                                } else {
                                  provider = { _id: booking.guideId, name: booking.guideName || booking.displayName };
                                }
                                openFeedbackDialog(booking, provider);
                              }}
                              sx={{ mt: 1, bgcolor: COLORS.dark, fontSize: "11px" }}
                            >
                              Write a Review
                            </Button>
                          )}
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              )
            )}
          </Paper>
        </section>

        {/* About & Contact */}
        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <section id="about">
              <Paper sx={{ p: 2, borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none" }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 700, color: COLORS.dark, mb: 1 }}>About Us</Typography>
                <Typography sx={{ fontSize: "13px", color: COLORS.muted, lineHeight: 1.6 }}>Booking.Sudern helps travelers book hotels, guides and vehicles using one simple tourism platform.</Typography>
              </Paper>
            </section>
          </Grid>
          <Grid item xs={12} md={6}>
            <section id="contact">
              <Paper sx={{ p: 2, borderRadius: 1, border: `1px solid ${COLORS.border}`, boxShadow: "none" }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 700, color: COLORS.dark, mb: 1 }}>Contact</Typography>
                <Typography sx={{ fontSize: "13px", color: COLORS.muted }}>Phone: +94 77 123 4567</Typography>
                <Typography sx={{ fontSize: "13px", color: COLORS.muted }}>Email: info@bookingsudern.com</Typography>
              </Paper>
            </section>
          </Grid>
        </Grid>

        {/* Edit Profile Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, fontWeight: 700, color: COLORS.dark, fontSize: "18px", py: 2 }}>Edit Profile</DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12} sx={{ textAlign: "center" }}>
                <Box sx={{ position: "relative", display: "inline-block" }}>
                  <Avatar src={preview || profileImage} sx={{ width: 100, height: 100, mx: "auto", mb: 1, border: `2px solid ${COLORS.dark}` }} />
                  <IconButton sx={{ position: "absolute", bottom: 0, right: 0, bgcolor: COLORS.dark, color: "white", p: 0.5 }} component="label">
                    <input hidden type="file" accept="image/*" onChange={handleImageChange} />
                    <PhotoCameraIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}><TextField fullWidth size="medium" label="Display Name" name="displayName" value={editForm.displayName} onChange={handleEditChange} /></Grid>
              <Grid item xs={12} md={6}><TextField fullWidth size="medium" label="Phone Number" name="phoneNumber" value={editForm.phoneNumber} onChange={handleEditChange} /></Grid>
              <Grid item xs={12}><TextField fullWidth size="medium" label="Address" name="address" value={editForm.address} onChange={handleEditChange} /></Grid>
              <Grid item xs={12} md={6}><TextField fullWidth size="medium" label="City" name="city" value={editForm.city} onChange={handleEditChange} /></Grid>
              <Grid item xs={12} md={6}><TextField fullWidth size="medium" label="Country" name="country" value={editForm.country} onChange={handleEditChange} /></Grid>
              <Grid item xs={12} md={6}>
                <TextField select fullWidth size="medium" label="Language" name="preferredLanguage" value={editForm.preferredLanguage} onChange={handleEditChange}>
                  <MenuItem value="English">English</MenuItem><MenuItem value="Sinhala">Sinhala</MenuItem><MenuItem value="Tamil">Tamil</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField select fullWidth size="medium" label="Currency" name="currency" value={editForm.currency} onChange={handleEditChange}>
                  <MenuItem value="LKR">LKR</MenuItem><MenuItem value="USD">USD</MenuItem><MenuItem value="EUR">EUR</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}><TextField fullWidth size="medium" label="Bio" name="bio" value={editForm.bio} onChange={handleEditChange} multiline rows={3} /></Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Button onClick={() => setEditDialogOpen(false)} sx={{ fontSize: "13px" }}>Cancel</Button>
            <Button onClick={handleUpdateProfile} variant="contained" disabled={updating} sx={{ borderRadius: 1, fontSize: "13px", bgcolor: COLORS.dark }}>{updating ? "Saving..." : "Save Changes"}</Button>
          </DialogActions>
        </Dialog>

        {/* Delete Account Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle sx={{ bgcolor: COLORS.light, fontWeight: 700, fontSize: "18px" }}>Delete Account?</DialogTitle>
          <DialogContent><Alert severity="warning" sx={{ borderRadius: 1 }}>This action cannot be undone. All your data will be permanently deleted.</Alert></DialogContent>
          <DialogActions sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} sx={{ fontSize: "13px" }}>Cancel</Button>
            <Button onClick={handleDeleteProfile} color="error" variant="contained" sx={{ borderRadius: 1, fontSize: "13px" }}>Delete Permanently</Button>
          </DialogActions>
        </Dialog>

        {/* Create Feedback Dialog */}
        <Dialog open={feedbackDialogOpen} onClose={() => setFeedbackDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, fontWeight: 700, color: COLORS.dark }}>
            Rate Your Experience
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={{ textAlign: "center", py: 1 }}>
              <Typography variant="h6" gutterBottom>
                How was your experience with {selectedProvider?.name || "this provider"}?
              </Typography>
              <Rating
                value={feedbackRating}
                onChange={(e, newValue) => setFeedbackRating(newValue)}
                size="large"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Title"
                value={feedbackTitle}
                onChange={(e) => setFeedbackTitle(e.target.value)}
                placeholder="Summarize your experience"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Your Feedback"
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                placeholder="Share your experience in detail..."
              />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                Note: Your review will be reviewed by admin before becoming public.
              </Typography>
            </Box>
          </DialogContent>
          <DialogActions sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Button onClick={() => setFeedbackDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitFeedback} variant="contained" disabled={submittingFeedback} sx={{ bgcolor: COLORS.dark }}>
              {submittingFeedback ? <CircularProgress size={24} /> : "Submit Feedback"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ✅ Edit Feedback Dialog */}
        <Dialog open={editFeedbackDialogOpen} onClose={() => setEditFeedbackDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: COLORS.light, fontWeight: 700, color: COLORS.dark }}>
            Edit Your Review
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={{ textAlign: "center", py: 1 }}>
              <Typography variant="h6" gutterBottom>
                Update your rating for {editingFeedback?.providerName}
              </Typography>
              {editError && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>{editError}</Alert>
              )}
              <Rating
                value={editRating}
                onChange={(e, newValue) => setEditRating(newValue)}
                size="large"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Summarize your experience"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Your Feedback"
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                placeholder="Share your experience in detail..."
              />
              <Alert severity="warning" sx={{ mt: 2, borderRadius: 1 }}>
                <Typography variant="caption">
                  ⚠️ After editing, your review will need admin verification again and will be hidden from public view until approved.
                </Typography>
              </Alert>
            </Box>
          </DialogContent>
          <DialogActions sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Button onClick={() => setEditFeedbackDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateFeedback} variant="contained" disabled={updatingFeedback} sx={{ bgcolor: COLORS.dark }}>
              {updatingFeedback ? <CircularProgress size={24} /> : "Save Changes"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Feedback Confirmation Dialog */}
        <Dialog open={deleteDialogOpen && !!deletingFeedback} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle sx={{ bgcolor: COLORS.light, fontWeight: 700, fontSize: "18px" }}>
            Delete Review?
          </DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ borderRadius: 1 }}>
              Are you sure you want to delete your review for "{deletingFeedback?.providerName}"?
              This action cannot be undone.
            </Alert>
          </DialogContent>
          <DialogActions sx={{ bgcolor: COLORS.light, py: 1.5 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} sx={{ fontSize: "13px" }}>Cancel</Button>
            <Button onClick={handleDeleteFeedback} color="error" variant="contained" sx={{ borderRadius: 1, fontSize: "13px" }}>
              Delete Review
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: "100%" }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
}

function InfoBox({ icon, label, value }) {
  const COLORS = { dark: "#0D47A1", border: "rgba(13,71,161,0.18)", muted: "rgba(15,23,42,0.72)", text: "#0f172a" };
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, p: 1.2, bgcolor: "#fafafa", borderRadius: 1, border: `1px solid ${COLORS.border}` }}>
      {icon}
      <Box><Typography sx={{ fontSize: "10px", color: COLORS.muted }}>{label}</Typography><Typography sx={{ fontSize: "12px", fontWeight: 500, color: COLORS.text }}>{value}</Typography></Box>
    </Box>
  );
}

function FilteredDataSection({ 
  id, title, items, loading, renderCard,
  searchPlaceholder, searchValue, onSearchChange,
  filters = [], priceRange, onPriceRangeChange, maxPrice = 50000,
  onClearFilters 
}) {
  const [showFilters, setShowFilters] = useState(false);

  if (loading) return null;
  if (!items || items.length === 0) return null;

  return (
    <section id={id} style={{ marginTop: "32px" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, flexWrap: "wrap", gap: 1 }}>
        <Typography sx={{ fontSize: "22px", fontWeight: 700, color: "#0D47A1" }}>{title}</Typography>
        <Button size="small" startIcon={<FilterListIcon />} onClick={() => setShowFilters(!showFilters)} sx={{ fontSize: "12px" }}>
          {showFilters ? "Hide Filters" : "Show Filters"}
        </Button>
      </Box>

      {showFilters && (
        <Paper sx={{ p: 2, mb: 2, borderRadius: 1, border: "1px solid rgba(13,71,161,0.18)" }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth size="small"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} /></InputAdornment> }}
              />
            </Grid>
            {filters.map((filter, idx) => (
              <Grid item xs={12} md={2} key={idx}>
                <TextField 
                  select 
                  fullWidth 
                  size="small" 
                  label={filter.label} 
                  value={filter.value} 
                  onChange={(e) => filter.onChange(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {filter.options.map(opt => (
                    <MenuItem key={opt} value={opt}>
                      {filter.isRating ? `${opt} Star${opt > 1 ? 's' : ''} & Up` : opt}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            ))}
            {priceRange !== undefined && (
              <Grid item xs={12} md={2}>
                <TextField
                  select fullWidth size="small"
                  label="Max Price (Rs.)"
                  value={priceRange[1]}
                  onChange={(e) => onPriceRangeChange([0, parseInt(e.target.value)])}
                >
                  <MenuItem value={maxPrice}>Any Price</MenuItem>
                  <MenuItem value={1000}>Up to Rs. 1,000</MenuItem>
                  <MenuItem value={5000}>Up to Rs. 5,000</MenuItem>
                  <MenuItem value={10000}>Up to Rs. 10,000</MenuItem>
                  <MenuItem value={20000}>Up to Rs. 20,000</MenuItem>
                  <MenuItem value={maxPrice}>Up to Rs. {maxPrice.toLocaleString()}</MenuItem>
                </TextField>
              </Grid>
            )}
            <Grid item xs={12} md={priceRange ? 1 : 2}>
              <Button size="small" variant="outlined" onClick={onClearFilters} sx={{ fontSize: "11px", whiteSpace: "nowrap" }}>Clear Filters</Button>
            </Grid>
          </Grid>
          <Typography variant="caption" sx={{ display: "block", mt: 1, color: "#666" }}>
            Showing {items.length} results
          </Typography>
        </Paper>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "16px" }}>
        {items.slice(0, 10).map((item, index) => (<div key={item._id || index}>{renderCard(item)}</div>))}
      </div>
    </section>
  );
}

function TourCard({ image, title, lines, buttonText, buttonHref }) {
  const [hover, setHover] = useState(false);

  return (
    <div style={{ backgroundColor: "#fff", border: "1px solid rgba(13,71,161,0.18)", borderRadius: "8px", overflow: "hidden", boxShadow: "none", height: "100%" }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <img src={image} alt={title} style={{ width: "100%", height: "150px", objectFit: "cover", transition: "transform 0.2s ease", transform: hover ? "scale(1.05)" : "scale(1)" }} />
      <div style={{ padding: "12px" }}>
        <h3 style={{ color: "#0D47A1", fontSize: "14px", margin: "0 0 6px 0", fontWeight: "700" }}>{title}</h3>
        {lines.map((line, index) => (<p key={index} style={{ color: "#475569", fontSize: "11px", lineHeight: 1.4, margin: "0 0 4px 0" }}>{line}</p>))}
        <a href={buttonHref} style={{ display: "block", marginTop: "10px", textAlign: "center", textDecoration: "none", backgroundColor: "#0D47A1", color: "#fff", padding: "8px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: "600" }}>{buttonText}</a>
      </div>
    </div>
  );
}