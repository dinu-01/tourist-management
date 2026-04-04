// frontend/src/pages/AdminDashboard.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Collapse,
  Divider,
  Chip,
  Stack,
  TextField,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Grid,
  Card,
  CardContent,
  Rating,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Tab,
  Tabs,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { api, setAuthToken } from "../services/api";
import { useNavigate } from "react-router-dom";

import LogoutIcon from "@mui/icons-material/Logout";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import GroupIcon from "@mui/icons-material/Group";
import HotelIcon from "@mui/icons-material/Hotel";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import ExploreIcon from "@mui/icons-material/Explore";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";
import PeopleIcon from "@mui/icons-material/People";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import VerifiedIcon from "@mui/icons-material/Verified";
import StarIcon from "@mui/icons-material/Star";
import RateReviewIcon from "@mui/icons-material/RateReview";
import FeedbackIcon from "@mui/icons-material/Feedback";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import HistoryIcon from "@mui/icons-material/History";
import RestoreIcon from "@mui/icons-material/Restore";
import BarChartIcon from "@mui/icons-material/BarChart";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [section, setSection] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [openId, setOpenId] = useState(null);
  const [search, setSearch] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [hotels, setHotels] = useState([]);
  const [vehicleCenters, setVehicleCenters] = useState([]);
  const [guides, setGuides] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [tourists, setTourists] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [feedbackStats, setFeedbackStats] = useState(null);
  const [feedbackFilter, setFeedbackFilter] = useState("all");
  const [usersPage, setUsersPage] = useState(0);
  const [usersRowsPerPage, setUsersRowsPerPage] = useState(10);

  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteUserDialogOpen, setDeleteUserDialogOpen] = useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [fullDetailsOpen, setFullDetailsOpen] = useState(false);
  const [fullDetailsData, setFullDetailsData] = useState(null);
  const [fullDetailsType, setFullDetailsType] = useState("");
  const [detailsTab, setDetailsTab] = useState(0);
  const [selectedType, setSelectedType] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  // Feedback Dialog states
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [viewFeedbackOpen, setViewFeedbackOpen] = useState(false);
  const [adminResponse, setAdminResponse] = useState("");
  const [verifyingFeedback, setVerifyingFeedback] = useState(false);
  
  // Edit History Dialog
  const [editHistoryOpen, setEditHistoryOpen] = useState(false);
  const [editHistory, setEditHistory] = useState(null);
  const [editHistoryLoading, setEditHistoryLoading] = useState(false);
  
  // Reports Dialog
  const [reportsOpen, setReportsOpen] = useState(false);
  const [reportsData, setReportsData] = useState(null);
  const [reportType, setReportType] = useState("daily");
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportMonth, setReportMonth] = useState(new Date().getMonth() + 1);
  const [reportYear, setReportYear] = useState(new Date().getFullYear());
  const [reportLoading, setReportLoading] = useState(false);
  
  // Bulk Operations
  const [selectedFeedbackIds, setSelectedFeedbackIds] = useState([]);
  const [bulkVerifyOpen, setBulkVerifyOpen] = useState(false);
  const [bulkHideOpen, setBulkHideOpen] = useState(false);

  // PDF download states
  const [downloadingBookingsPdf, setDownloadingBookingsPdf] = useState(false);
  const [downloadingUsersPdf, setDownloadingUsersPdf] = useState(false);
  const [downloadingUserPdf, setDownloadingUserPdf] = useState(null);

  const COLORS = useMemo(
    () => ({
      dark: "#0D47A1",
      darkHover: "#08306b",
      bg: "#eef5ff",
      border: "rgba(13,71,161,0.14)",
      soft: "rgba(13,71,161,0.05)",
      shadow: "0 12px 28px rgba(13,71,161,0.08)",
      white: "#ffffff",
      success: "#2e7d32",
      error: "#d32f2f",
      warning: "#ed6c02",
      info: "#0288d1",
    }),
    []
  );

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    else navigate("/login");
  }, [navigate]);

  useEffect(() => {
    if (section === "dashboard") fetchStats();
    if (section === "approvals") fetchByStatus(status);
    if (section === "hotels") fetchHotels();
    if (section === "vehicle-centers") fetchVehicleCenters();
    if (section === "guides") fetchGuides();
    if (section === "users") fetchAllUsers();
    if (section === "tourists") fetchTourists();
    if (section === "feedback") fetchAllFeedback();
  }, [section, status, feedbackFilter]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
      // Also fetch feedback stats for dashboard
      const feedbackRes = await api.get("/feedback/admin/stats");
      setFeedbackStats(feedbackRes.data);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load stats" });
    } finally {
      setLoading(false);
    }
  };

  const fetchByStatus = async (st) => {
    setLoading(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await api.get(`/admin/providers?status=${st}`);
      setItems(res.data || []);
      setOpenId(null);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load providers list" });
    } finally {
      setLoading(false);
    }
  };

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/hotels");
      setHotels(res.data || []);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load hotels" });
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicleCenters = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/vehicle-centers");
      setVehicleCenters(res.data || []);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load vehicle centers" });
    } finally {
      setLoading(false);
    }
  };

  const fetchGuides = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/guides");
      setGuides(res.data || []);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load guides" });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/users");
      setAllUsers(res.data || []);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load users" });
    } finally {
      setLoading(false);
    }
  };

  const fetchTourists = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/tourists");
      setTourists(res.data || []);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load tourists" });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllFeedback = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/feedback/admin/all?status=${feedbackFilter}`);
      setFeedback(res.data.feedback || []);
      setFeedbackStats(res.data.stats);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to load feedback" });
    } finally {
      setLoading(false);
    }
  };

  const refreshCurrentSection = () => {
    if (section === "dashboard") fetchStats();
    if (section === "approvals") fetchByStatus(status);
    if (section === "hotels") fetchHotels();
    if (section === "vehicle-centers") fetchVehicleCenters();
    if (section === "guides") fetchGuides();
    if (section === "users") fetchAllUsers();
    if (section === "tourists") fetchTourists();
    if (section === "feedback") fetchAllFeedback();
  };

  const approveUser = async (id) => {
    setMsg({ type: "", text: "" });
    setActionLoadingId(id);
    try {
      await api.put(`/admin/approve/${id}`);
      setMsg({ type: "success", text: "Provider approved successfully" });
      fetchByStatus(status);
      fetchStats();
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Approve failed" });
    } finally {
      setActionLoadingId(null);
    }
  };

  const rejectUser = async (id) => {
    setMsg({ type: "", text: "" });
    setActionLoadingId(id);
    try {
      await api.put(`/admin/reject/${id}`);
      setMsg({ type: "success", text: "Provider rejected successfully" });
      fetchByStatus(status);
      fetchStats();
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Reject failed" });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      await api.delete(`/admin/users/${selectedUser._id}`);
      setMsg({ type: "success", text: `User ${selectedUser.email} deleted successfully` });
      fetchAllUsers();
      fetchStats();
      setDeleteUserDialogOpen(false);
      setSelectedUser(null);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Delete failed" });
    }
  };

  const handleBulkDeleteUsers = async () => {
    if (selectedUsers.length === 0) return;
    try {
      await api.post("/admin/users/bulk-delete", { userIds: selectedUsers });
      setMsg({ type: "success", text: `${selectedUsers.length} users deleted successfully` });
      setSelectedUsers([]);
      fetchAllUsers();
      fetchStats();
      setBulkDeleteDialogOpen(false);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Bulk delete failed" });
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
  };

  const handleSelectAllUsers = () => {
    if (selectedUsers.length === paginatedUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(paginatedUsers.map(u => u._id));
    }
  };

  // ✅ Feedback Management Functions
  const handleVerifyFeedback = async (id) => {
    setVerifyingFeedback(true);
    try {
      await api.put(`/feedback/admin/${id}/verify`, { adminResponse });
      setMsg({ type: "success", text: "Feedback verified successfully and now visible on homepage" });
      fetchAllFeedback();
      fetchStats();
      setViewFeedbackOpen(false);
      setAdminResponse("");
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Verification failed" });
    } finally {
      setVerifyingFeedback(false);
    }
  };

  const handleToggleFeedbackVisibility = async (id) => {
    try {
      await api.put(`/feedback/admin/${id}/toggle-visibility`);
      setMsg({ type: "success", text: "Feedback visibility toggled" });
      fetchAllFeedback();
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Failed to toggle visibility" });
    }
  };

  const handleDeleteFeedback = async (id) => {
    if (window.confirm("Are you sure you want to delete this feedback?")) {
      try {
        await api.delete(`/feedback/admin/${id}`);
        setMsg({ type: "success", text: "Feedback deleted successfully" });
        fetchAllFeedback();
        fetchStats();
      } catch (e) {
        setMsg({ type: "error", text: e?.response?.data?.message || "Delete failed" });
      }
    }
  };

  // ✅ View Edit History
  const handleViewEditHistory = async (feedbackId) => {
    setEditHistoryLoading(true);
    setEditHistoryOpen(true);
    try {
      const res = await api.get(`/feedback/admin/${feedbackId}/edit-history`);
      setEditHistory(res.data);
    } catch (e) {
      setMsg({ type: "error", text: "Failed to load edit history" });
    } finally {
      setEditHistoryLoading(false);
    }
  };

  // ✅ Revert Feedback
  const handleRevertFeedback = async (feedbackId) => {
    if (window.confirm("Are you sure you want to revert this feedback to the previous version?")) {
      try {
        await api.post(`/feedback/admin/${feedbackId}/revert`);
        setMsg({ type: "success", text: "Feedback reverted successfully" });
        fetchAllFeedback();
        setEditHistoryOpen(false);
      } catch (e) {
        setMsg({ type: "error", text: e?.response?.data?.message || "Failed to revert feedback" });
      }
    }
  };

  // ✅ Bulk Verify Feedback
  const handleBulkVerifyFeedback = async () => {
    if (selectedFeedbackIds.length === 0) return;
    try {
      await api.post("/feedback/admin/bulk-verify", { feedbackIds: selectedFeedbackIds });
      setMsg({ type: "success", text: `${selectedFeedbackIds.length} feedback entries verified and now visible on homepage` });
      setSelectedFeedbackIds([]);
      fetchAllFeedback();
      fetchStats();
      setBulkVerifyOpen(false);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Bulk verify failed" });
    }
  };

  // ✅ Bulk Hide Feedback
  const handleBulkHideFeedback = async () => {
    if (selectedFeedbackIds.length === 0) return;
    try {
      await api.post("/feedback/admin/bulk-hide", { feedbackIds: selectedFeedbackIds });
      setMsg({ type: "success", text: `${selectedFeedbackIds.length} feedback entries hidden from homepage` });
      setSelectedFeedbackIds([]);
      fetchAllFeedback();
      setBulkHideOpen(false);
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Bulk hide failed" });
    }
  };

  // ✅ Fetch Reports
  const fetchReports = async () => {
    setReportLoading(true);
    try {
      let url = "";
      if (reportType === "daily") {
        url = `/feedback/admin/reports/daily?date=${reportDate}`;
      } else if (reportType === "monthly") {
        url = `/feedback/admin/reports/monthly?year=${reportYear}&month=${reportMonth}`;
      }
      const res = await api.get(url);
      setReportsData(res.data);
    } catch (e) {
      setMsg({ type: "error", text: "Failed to load reports" });
    } finally {
      setReportLoading(false);
    }
  };

  const handleSelectFeedback = (feedbackId) => {
    setSelectedFeedbackIds(prev => 
      prev.includes(feedbackId) 
        ? prev.filter(id => id !== feedbackId) 
        : [...prev, feedbackId]
    );
  };

  const handleSelectAllFeedback = () => {
    if (selectedFeedbackIds.length === filteredFeedback.length) {
      setSelectedFeedbackIds([]);
    } else {
      setSelectedFeedbackIds(filteredFeedback.map(f => f._id));
    }
  };

  const viewFullDetails = async (type, id) => {
    setLoading(true);
    try {
      let response;
      if (type === "hotel") {
        response = await api.get(`/admin/hotels/${id}`);
      } else if (type === "guide") {
        response = await api.get(`/admin/guides/${id}`);
      } else if (type === "vehicle-center") {
        response = await api.get(`/admin/vehicle-centers/${id}`);
      } else if (type === "tourist") {
        response = await api.get(`/admin/tourists/${id}`);
      } else if (type === "user") {
        response = await api.get(`/admin/users/${id}`);
      }
      setFullDetailsData(response.data);
      setFullDetailsType(type);
      setFullDetailsOpen(true);
      setDetailsTab(0);
    } catch (error) {
      setMsg({ type: "error", text: "Failed to load details" });
    } finally {
      setLoading(false);
    }
  };

  const downloadAllBookingsPDF = async () => {
    setDownloadingBookingsPdf(true);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) { navigate("/login"); return; }
      const response = await fetch(`http://localhost:5000/api/admin/pdf/download-all-bookings`, {
        method: 'GET', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to download PDF');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `all_bookings_report_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setMsg({ type: "success", text: "All bookings report downloaded successfully!" });
    } catch (error) {
      setMsg({ type: "error", text: error.message || "Failed to download report" });
    } finally {
      setDownloadingBookingsPdf(false);
    }
  };

  const downloadAllUsersPDF = async () => {
    setDownloadingUsersPdf(true);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) { navigate("/login"); return; }
      const response = await fetch(`http://localhost:5000/api/admin/pdf/download-all-users`, {
        method: 'GET', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to download PDF');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `all_users_report_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setMsg({ type: "success", text: "All users report downloaded successfully!" });
    } catch (error) {
      setMsg({ type: "error", text: error.message || "Failed to download users report" });
    } finally {
      setDownloadingUsersPdf(false);
    }
  };

  const downloadUserDetailsPDF = async (userId, userName) => {
    setDownloadingUserPdf(userId);
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) { navigate("/login"); return; }
      const response = await fetch(`http://localhost:5000/api/admin/pdf/download-user/${userId}`, {
        method: 'GET', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to download PDF');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `user_${userName || userId}_details.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setMsg({ type: "success", text: "User details downloaded successfully!" });
    } catch (error) {
      setMsg({ type: "error", text: error.message || "Failed to download user details" });
    } finally {
      setDownloadingUserPdf(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setAuthToken(null);
    navigate("/login");
  };

  const openEditDialog = (type, item) => {
    setSelectedType(type);
    setSelectedItem(item);
    if (type === "hotel") {
      setEditForm({
        hotelName: item.hotelName || "",
        hotelType: item.hotelType || "",
        shortDescription: item.shortDescription || "",
        starRating: item.starRating || "",
      });
    }
    if (type === "vehicle-center") {
      setEditForm({
        centerName: item.centerName || "",
        centerType: item.centerType || "",
        shortDescription: item.shortDescription || "",
        contactNumber: item.contactNumber || "",
      });
    }
    if (type === "guide") {
      setEditForm({
        displayName: item.displayName || "",
        city: item.city || "",
        shortDescription: item.shortDescription || "",
        experienceYears: item.experienceYears || "",
      });
    }
    setEditOpen(true);
  };

  const handleEditChange = (e) => {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    if (!selectedItem || !selectedType) return;
    setSaving(true);
    try {
      if (selectedType === "hotel") {
        await api.put(`/admin/hotels/${selectedItem._id}`, editForm);
      }
      if (selectedType === "vehicle-center") {
        await api.put(`/admin/vehicle-centers/${selectedItem._id}`, editForm);
      }
      if (selectedType === "guide") {
        await api.put(`/admin/guides/${selectedItem._id}`, editForm);
      }
      setEditOpen(false);
      setMsg({ type: "success", text: "Updated successfully" });
      refreshCurrentSection();
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Update failed" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type, item) => {
    const ok = window.confirm("Are you sure you want to delete this item?");
    if (!ok) return;
    try {
      if (type === "hotel") await api.delete(`/admin/hotels/${item._id}`);
      if (type === "vehicle-center") await api.delete(`/admin/vehicle-centers/${item._id}`);
      if (type === "guide") await api.delete(`/admin/guides/${item._id}`);
      setMsg({ type: "success", text: "Deleted successfully" });
      refreshCurrentSection();
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Delete failed" });
    }
  };

  const toggleDetails = (id) => setOpenId((prev) => (prev === id ? null : id));

  const getRatingColor = (rating) => {
    if (rating >= 4) return "success";
    if (rating >= 3) return "info";
    if (rating >= 2) return "warning";
    return "error";
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (section === "approvals") {
      if (!q) return items;
      return items.filter((u) => {
        const userStr = `${u.name || ""} ${u.email || ""} ${u.role || ""}`.toLowerCase();
        const profileStr = `${u.profile?.fullName || ""} ${u.profile?.nic || ""} ${u.profile?.location || ""}`.toLowerCase();
        return userStr.includes(q) || profileStr.includes(q);
      });
    }
    if (section === "hotels") {
      if (!q) return hotels;
      return hotels.filter((h) => `${h.hotelName || ""} ${h.hotelType || ""} ${h.shortDescription || ""}`.toLowerCase().includes(q));
    }
    if (section === "vehicle-centers") {
      if (!q) return vehicleCenters;
      return vehicleCenters.filter((v) => `${v.centerName || ""} ${v.centerType || ""} ${v.shortDescription || ""}`.toLowerCase().includes(q));
    }
    if (section === "guides") {
      if (!q) return guides;
      return guides.filter((g) => `${g.displayName || ""} ${g.city || ""} ${g.shortDescription || ""}`.toLowerCase().includes(q));
    }
    if (section === "users") {
      if (!q) return allUsers;
      return allUsers.filter((u) => `${u.email || ""} ${u.name || ""} ${u.role || ""}`.toLowerCase().includes(q));
    }
    if (section === "tourists") {
      if (!q) return tourists;
      return tourists.filter((t) => `${t.email || ""} ${t.name || ""}`.toLowerCase().includes(q));
    }
    if (section === "feedback") {
      if (!q) return feedback;
      return feedback.filter((f) => 
        f.providerName?.toLowerCase().includes(q) || 
        f.touristName?.toLowerCase().includes(q) ||
        f.title?.toLowerCase().includes(q) ||
        f.comment?.toLowerCase().includes(q)
      );
    }
    return [];
  }, [section, search, items, hotels, vehicleCenters, guides, allUsers, tourists, feedback]);

  const filteredFeedback = useMemo(() => {
    if (feedbackFilter === "all") return filteredItems;
    if (feedbackFilter === "pending") return filteredItems.filter(f => !f.isVerified);
    if (feedbackFilter === "verified") return filteredItems.filter(f => f.isVerified);
    if (feedbackFilter === "hidden") return filteredItems.filter(f => !f.isVisible);
    if (feedbackFilter === "edited") return filteredItems.filter(f => f.isEdited);
    return filteredItems;
  }, [filteredItems, feedbackFilter]);

  const paginatedUsers = useMemo(() => {
    const start = usersPage * usersRowsPerPage;
    return filteredItems.slice(start, start + usersRowsPerPage);
  }, [filteredItems, usersPage, usersRowsPerPage]);

  const getImageUrl = (path) => {
    if (typeof path === "string" && path.trim() !== "") {
      return path.startsWith("http") ? path : `http://localhost:5000${path}`;
    }
    return "https://via.placeholder.com/300x180?text=No+Image";
  };

  const getStatusChip = (st) => {
    switch (st) {
      case "approved": return { color: "success", label: "Approved" };
      case "rejected": return { color: "error", label: "Rejected" };
      default: return { color: "warning", label: "Pending" };
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin": return "#f44336";
      case "hotelOwner": return "#2196f3";
      case "guide": return "#4caf50";
      case "vehicleOwner": return "#ff9800";
      case "tourist": return "#9c27b0";
      default: return "#757575";
    }
  };

  const renderHeaderTitle = () => {
    if (section === "dashboard") return "Dashboard";
    if (section === "approvals") return "Users Approval";
    if (section === "hotels") return "Hotels";
    if (section === "vehicle-centers") return "Vehicle Rental Centers";
    if (section === "guides") return "Guides";
    if (section === "tourists") return "Tourists";
    if (section === "feedback") return "Feedback Management";
    return "All Users";
  };

  const menuItemStyle = (active) => ({
    justifyContent: "flex-start",
    textTransform: "none",
    fontWeight: 800,
    borderRadius: "12px",
    padding: "10px 14px",
    color: active ? "#fff" : COLORS.dark,
    backgroundColor: active ? COLORS.dark : "#fff",
    border: `1px solid ${COLORS.border}`,
    "&:hover": { backgroundColor: active ? COLORS.darkHover : COLORS.soft },
  });

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <Card sx={{ cursor: onClick ? "pointer" : "default", transition: "transform 0.2s", "&:hover": onClick ? { transform: "translateY(-4px)", boxShadow: COLORS.shadow } : {}, borderRadius: "16px", border: `1px solid ${COLORS.border}` }} onClick={onClick}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography color="text.secondary" variant="caption" fontWeight={600}>{title}</Typography>
            <Typography variant="h4" fontWeight={900} sx={{ color: color || COLORS.dark }}>{value}</Typography>
          </Box>
          <Avatar sx={{ bgcolor: color || COLORS.dark, width: 48, height: 48 }}>{icon}</Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const FullDetailsDialog = () => (
    <Dialog open={fullDetailsOpen} onClose={() => setFullDetailsOpen(false)} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: COLORS.dark, color: "white" }}>Full Details - {fullDetailsType?.toUpperCase()}</DialogTitle>
      <DialogContent dividers>
        {fullDetailsData && (
          <Stack spacing={2}>
            <Paper sx={{ p: 2, bgcolor: COLORS.soft }}>
              <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }} gutterBottom>Basic Information</Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Name:</Typography><Typography variant="body2" fontWeight={600}>{fullDetailsData.hotelName || fullDetailsData.displayName || fullDetailsData.centerName || fullDetailsData.name}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Email:</Typography><Typography variant="body2">{fullDetailsData.emailAddress || fullDetailsData.email}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Contact:</Typography><Typography variant="body2">{fullDetailsData.contactNumber || "-"}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Location:</Typography><Typography variant="body2">{fullDetailsData.city || fullDetailsData.location?.city || "-"}</Typography></Grid>
                {fullDetailsData.starRating && <Grid item xs={6}><Typography variant="caption" color="text.secondary">Rating:</Typography><Rating value={fullDetailsData.starRating} readOnly size="small" /></Grid>}
              </Grid>
            </Paper>
            {fullDetailsType === "hotel" && fullDetailsData.rooms && (
              <Paper sx={{ p: 2, bgcolor: COLORS.soft }}>
                <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }} gutterBottom>Rooms ({fullDetailsData.rooms.length})</Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small"><TableHead><TableRow><TableCell>Room Type</TableCell><TableCell>AC Type</TableCell><TableCell>Price/Night</TableCell><TableCell>Max Guests</TableCell><TableCell>Available</TableCell></TableRow></TableHead>
                  <TableBody>{fullDetailsData.rooms.map((room, idx) => (<TableRow key={idx}><TableCell>{room.roomType}</TableCell><TableCell>{room.acType}</TableCell><TableCell>Rs. {room.pricePerNight?.toLocaleString()}</TableCell><TableCell>{room.maxGuests}</TableCell><TableCell>{room.availableRoomCount}</TableCell></TableRow>))}</TableBody></Table>
                </TableContainer>
              </Paper>
            )}
            {fullDetailsType === "guide" && fullDetailsData.timeSlots && (
              <Paper sx={{ p: 2, bgcolor: COLORS.soft }}>
                <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }} gutterBottom>Time Slots & Pricing</Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 200 }}>
                  <Table size="small"><TableHead><TableRow><TableCell>Slot Name</TableCell><TableCell>Time</TableCell><TableCell>Price</TableCell></TableRow></TableHead>
                  <TableBody>{fullDetailsData.timeSlots?.map((slot, idx) => (<TableRow key={idx}><TableCell>{slot.slotName}</TableCell><TableCell>{slot.startTime} - {slot.endTime}</TableCell><TableCell>Rs. {slot.price?.toLocaleString()}</TableCell></TableRow>))}</TableBody></Table>
                </TableContainer>
              </Paper>
            )}
            {fullDetailsType === "vehicle-center" && fullDetailsData.vehicles && (
              <Paper sx={{ p: 2, bgcolor: COLORS.soft }}>
                <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }} gutterBottom>Vehicles ({fullDetailsData.vehicles.length})</Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small"><TableHead><TableRow><TableCell>Vehicle Name</TableCell><TableCell>Type</TableCell><TableCell>Price/Day</TableCell><TableCell>Seats</TableCell><TableCell>Available</TableCell></TableRow></TableHead>
                  <TableBody>{fullDetailsData.vehicles?.map((vehicle, idx) => (<TableRow key={idx}><TableCell>{vehicle.vehicleName}</TableCell><TableCell>{vehicle.vehicleType}</TableCell><TableCell>Rs. {vehicle.pricePerDay?.toLocaleString()}</TableCell><TableCell>{vehicle.seatCapacity}</TableCell><TableCell>{vehicle.availableCount}</TableCell></TableRow>))}</TableBody></Table>
                </TableContainer>
              </Paper>
            )}
            {fullDetailsData.stats && (
              <Paper sx={{ p: 2, bgcolor: COLORS.soft }}>
                <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }} gutterBottom>Statistics</Typography>
                <Grid container spacing={1}><Grid item xs={4}><Typography variant="caption" color="text.secondary">Total Bookings:</Typography><Typography variant="body2" fontWeight={600}>{fullDetailsData.stats.totalBookings || 0}</Typography></Grid>
                <Grid item xs={4}><Typography variant="caption" color="text.secondary">Total Revenue:</Typography><Typography variant="body2" fontWeight={600}>Rs. {(fullDetailsData.stats.totalRevenue || 0).toLocaleString()}</Typography></Grid>
                <Grid item xs={4}><Typography variant="caption" color="text.secondary">Total Spent:</Typography><Typography variant="body2" fontWeight={600}>Rs. {(fullDetailsData.stats.totalSpent || 0).toLocaleString()}</Typography></Grid></Grid>
              </Paper>
            )}
            {(fullDetailsData.shortDescription || fullDetailsData.description) && (
              <Paper sx={{ p: 2, bgcolor: COLORS.soft }}>
                <Typography variant="h6" fontWeight={700} sx={{ color: COLORS.dark }} gutterBottom>Description</Typography>
                <Typography variant="body2">{fullDetailsData.shortDescription || fullDetailsData.description}</Typography>
              </Paper>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions><Button onClick={() => setFullDetailsOpen(false)}>Close</Button></DialogActions>
    </Dialog>
  );

  const miniBtn = { minWidth: "unset", px: 1, py: 0.4, borderRadius: "8px", textTransform: "none", fontSize: "10px", fontWeight: 700, color: "#0D47A1", border: "1px solid rgba(13,71,161,0.18)", backgroundColor: "#f8fbff" };
  const dangerMiniBtn = { minWidth: "unset", px: 1, py: 0.4, borderRadius: "8px", textTransform: "none", fontSize: "10px", fontWeight: 700, color: "#b71c1c", border: "1px solid rgba(183,28,28,0.18)", backgroundColor: "#fff7f7" };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: COLORS.bg, p: 2 }}>
      <Paper sx={{ minHeight: "calc(100vh - 16px)", borderRadius: "24px", overflow: "hidden", border: `1px solid ${COLORS.border}`, boxShadow: COLORS.shadow, backgroundColor: COLORS.white }}>
        <Box sx={{ display: "flex", minHeight: "calc(100vh - 16px)" }}>
          {/* Sidebar */}
          <Box sx={{ width: { xs: 90, md: 250 }, background: "linear-gradient(180deg, #ffffff 0%, #f7fbff 100%)", borderRight: `1px solid ${COLORS.border}`, p: { xs: 1.2, md: 2 } }}>
            <Typography sx={{ color: COLORS.dark, fontSize: { xs: "16px", md: "26px" }, fontWeight: 900, mb: 0.5, textAlign: { xs: "center", md: "left" } }}>{typeof window !== "undefined" && window.innerWidth < 900 ? "BS" : "Booking.Sudern"}</Typography>
            <Typography sx={{ color: COLORS.textSoft, fontSize: "12px", mb: 2.5, display: { xs: "none", md: "block" } }}>Admin Panel</Typography>
            <Stack spacing={1.2}>
              <Button onClick={() => setSection("dashboard")} sx={menuItemStyle(section === "dashboard")}><DashboardIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Dashboard</Box></Button>
              <Button onClick={() => setSection("approvals")} sx={menuItemStyle(section === "approvals")}><PendingActionsIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Approvals</Box></Button>
              <Button onClick={() => setSection("users")} sx={menuItemStyle(section === "users")}><PeopleIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>All Users</Box></Button>
              <Button onClick={() => setSection("tourists")} sx={menuItemStyle(section === "tourists")}><PersonIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Tourists</Box></Button>
              <Button onClick={() => setSection("hotels")} sx={menuItemStyle(section === "hotels")}><HotelIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Hotels</Box></Button>
              <Button onClick={() => setSection("vehicle-centers")} sx={menuItemStyle(section === "vehicle-centers")}><DirectionsCarIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Vehicle Centers</Box></Button>
              <Button onClick={() => setSection("guides")} sx={menuItemStyle(section === "guides")}><ExploreIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Guides</Box></Button>
              <Button onClick={() => setSection("feedback")} sx={menuItemStyle(section === "feedback")}><FeedbackIcon sx={{ mr: { xs: 0, md: 1 } }} /><Box sx={{ display: { xs: "none", md: "block" } }}>Feedback</Box></Button>
            </Stack>
            <Button startIcon={<LogoutIcon />} onClick={logout} sx={{ mt: 3, width: "100%", borderRadius: "12px", textTransform: "none", fontWeight: 800, backgroundColor: COLORS.dark, color: "#fff", "&:hover": { backgroundColor: COLORS.darkHover } }}><Box sx={{ display: { xs: "none", md: "block" } }}>Logout</Box></Button>
          </Box>

          {/* Main Content */}
          <Box sx={{ flex: 1, p: { xs: 1.5, md: 2.5 } }}>
            <Paper sx={{ p: 2, borderRadius: "18px", border: `1px solid ${COLORS.border}`, mb: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: { xs: "stretch", md: "center" }, flexDirection: { xs: "column", md: "row" }, gap: 1.5 }}>
                <Box><Typography sx={{ color: COLORS.dark, fontSize: "26px", fontWeight: 900 }}>{renderHeaderTitle()}</Typography><Typography sx={{ color: COLORS.textSoft, fontSize: "13px" }}>Manage system data</Typography></Box>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {section === "feedback" && (
                    <>
                      <Tooltip title="View Reports">
                        <Button variant="outlined" size="small" onClick={() => { setReportsOpen(true); fetchReports(); }} startIcon={<BarChartIcon />} sx={{ borderColor: COLORS.dark, color: COLORS.dark, fontWeight: 600 }}>Reports</Button>
                      </Tooltip>
                      <Tooltip title="Bulk Verify">
                        <Button variant="outlined" size="small" onClick={() => setBulkVerifyOpen(true)} disabled={selectedFeedbackIds.length === 0} startIcon={<VerifiedIcon />} sx={{ borderColor: COLORS.success, color: COLORS.success, fontWeight: 600 }}>Verify ({selectedFeedbackIds.length})</Button>
                      </Tooltip>
                      <Tooltip title="Bulk Hide">
                        <Button variant="outlined" size="small" onClick={() => setBulkHideOpen(true)} disabled={selectedFeedbackIds.length === 0} startIcon={<VisibilityOffIcon />} sx={{ borderColor: COLORS.warning, color: COLORS.warning, fontWeight: 600 }}>Hide ({selectedFeedbackIds.length})</Button>
                      </Tooltip>
                    </>
                  )}
                  <Tooltip title="Download All Users Report"><Button variant="outlined" size="small" onClick={downloadAllUsersPDF} disabled={downloadingUsersPdf} startIcon={downloadingUsersPdf ? <CircularProgress size={16} /> : <GroupIcon />} sx={{ borderColor: COLORS.dark, color: COLORS.dark, fontWeight: 600 }}>{downloadingUsersPdf ? "Downloading..." : "All Users"}</Button></Tooltip>
                  <Tooltip title="Download All Bookings Report"><Button variant="outlined" size="small" onClick={downloadAllBookingsPDF} disabled={downloadingBookingsPdf} startIcon={downloadingBookingsPdf ? <CircularProgress size={16} /> : <DownloadIcon />} sx={{ borderColor: COLORS.dark, color: COLORS.dark, fontWeight: 600 }}>{downloadingBookingsPdf ? "Downloading..." : "All Bookings"}</Button></Tooltip>
                  {section !== "dashboard" && <TextField size="small" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: { xs: "100%", md: 280 } }} />}
                  <IconButton onClick={refreshCurrentSection} sx={{ border: `1px solid ${COLORS.border}`, borderRadius: "12px" }}><RefreshIcon /></IconButton>
                </Box>
              </Box>
              {section === "approvals" && (<><Divider sx={{ my: 2 }} /><Stack direction="row" spacing={1}><Chip clickable label="Pending" onClick={() => setStatus("pending")} color={status === "pending" ? "primary" : "default"} /><Chip clickable label="Approved" onClick={() => setStatus("approved")} color={status === "approved" ? "primary" : "default"} /><Chip clickable label="Rejected" onClick={() => setStatus("rejected")} color={status === "rejected" ? "primary" : "default"} /></Stack></>)}
              {section === "users" && selectedUsers.length > 0 && (<Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}><Button variant="contained" color="error" size="small" startIcon={<DeleteSweepIcon />} onClick={() => setBulkDeleteDialogOpen(true)}>Delete Selected ({selectedUsers.length})</Button></Box>)}
              {section === "feedback" && (
                <Box sx={{ mt: 2, display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Chip label={`Total: ${feedbackStats?.total || 0}`} variant="outlined" />
                    <Chip label={`Pending: ${feedbackStats?.pending || 0}`} color="warning" onClick={() => setFeedbackFilter("pending")} clickable />
                    <Chip label={`Verified: ${feedbackStats?.verified || 0}`} color="success" onClick={() => setFeedbackFilter("verified")} clickable />
                    <Chip label={`Edited: ${feedbackStats?.edited || 0}`} color="info" onClick={() => setFeedbackFilter("edited")} clickable />
                    <Chip label={`Avg Rating: ${feedbackStats?.averageRating?.toFixed(1) || 0}⭐`} />
                  </Box>
                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <Select value={feedbackFilter} onChange={(e) => setFeedbackFilter(e.target.value)}>
                      <MenuItem value="all">All Feedback</MenuItem>
                      <MenuItem value="pending">Pending Verification</MenuItem>
                      <MenuItem value="verified">Verified</MenuItem>
                      <MenuItem value="hidden">Hidden</MenuItem>
                      <MenuItem value="edited">Edited</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              )}
            </Paper>

            {msg.text && <Alert severity={msg.type} sx={{ mb: 2 }} onClose={() => setMsg({ type: "", text: "" })}>{msg.text}</Alert>}

            {loading ? <Box sx={{ display: "flex", justifyContent: "center", py: 7 }}><CircularProgress /></Box> : section === "dashboard" ? (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Total Users" value={stats?.totalUsers || 0} icon={<PeopleIcon sx={{ fontSize: 28, color: "white" }} />} color="#2196f3" onClick={() => setSection("users")} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Tourists" value={stats?.tourists || 0} icon={<PersonIcon sx={{ fontSize: 28, color: "white" }} />} color="#4caf50" onClick={() => setSection("tourists")} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Hotel Owners" value={stats?.hotelOwners || 0} icon={<HotelIcon sx={{ fontSize: 28, color: "white" }} />} color="#ff9800" onClick={() => setSection("hotels")} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Guides" value={stats?.guides || 0} icon={<ExploreIcon sx={{ fontSize: 28, color: "white" }} />} color="#9c27b0" onClick={() => setSection("guides")} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Vehicle Owners" value={stats?.vehicleOwners || 0} icon={<DirectionsCarIcon sx={{ fontSize: 28, color: "white" }} />} color="#f44336" onClick={() => setSection("vehicle-centers")} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Pending Approvals" value={stats?.pendingApprovals || 0} icon={<PendingActionsIcon sx={{ fontSize: 28, color: "white" }} />} color="#ed6c02" onClick={() => { setSection("approvals"); setStatus("pending"); }} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Total Feedback" value={feedbackStats?.total || 0} icon={<RateReviewIcon sx={{ fontSize: 28, color: "white" }} />} color="#9c27b0" onClick={() => setSection("feedback")} /></Grid>
                <Grid item xs={12} sm={6} md={4}><StatCard title="Pending Feedback" value={feedbackStats?.pending || 0} icon={<PendingActionsIcon sx={{ fontSize: 28, color: "white" }} />} color="#ed6c02" onClick={() => { setSection("feedback"); setFeedbackFilter("pending"); }} /></Grid>
              </Grid>
            ) : section === "approvals" ? (
              filteredItems.length === 0 ? <Paper sx={{ p: 4, textAlign: "center" }}><Typography>No providers found</Typography></Paper> : (
                <AnimatePresence>{filteredItems.map((user) => { const isOpen = openId === user._id; const profile = user.profile; const st = getStatusChip(user.approvalStatus);
                  return (<Paper key={user._id} component={motion.div} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} sx={{ mb: 1.5, borderRadius: "16px", overflow: "hidden", border: `1px solid ${COLORS.border}` }}>
                    <Box sx={{ p: 1.8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}><Avatar sx={{ bgcolor: COLORS.soft, color: COLORS.dark }}><PersonIcon /></Avatar><Box><Typography sx={{ fontWeight: 800 }}>{user.name}</Typography><Typography sx={{ fontSize: "12px", color: COLORS.textSoft }}>{user.email}</Typography></Box></Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><Chip label={st.label} color={st.color} size="small" /><Chip label={user.role} size="small" variant="outlined" /><IconButton onClick={() => toggleDetails(user._id)}>{isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}</IconButton></Box>
                    </Box>
                    <Collapse in={isOpen}><Divider /><Box sx={{ p: 1.8, backgroundColor: "#fafcff" }}>
                      {!profile ? <Alert severity="warning">Provider profile not submitted yet</Alert> : <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 1.5, mb: 2 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><PersonIcon fontSize="small" /><Typography sx={{ fontSize: "13px" }}><strong>Full Name:</strong> {profile.fullName || "-"}</Typography></Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><EmailIcon fontSize="small" /><Typography sx={{ fontSize: "13px" }}><strong>Email:</strong> {profile.personalEmail || "-"}</Typography></Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><PhoneIcon fontSize="small" /><Typography sx={{ fontSize: "13px" }}><strong>Phone:</strong> {(profile.phoneNumbers || []).join(", ") || "-"}</Typography></Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><LocationOnIcon fontSize="small" /><Typography sx={{ fontSize: "13px" }}><strong>Location:</strong> {profile.location || "-"}</Typography></Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><BadgeIcon fontSize="small" /><Typography sx={{ fontSize: "13px" }}><strong>NIC:</strong> {profile.nic || "-"}</Typography></Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><CalendarTodayIcon fontSize="small" /><Typography sx={{ fontSize: "13px" }}><strong>Age:</strong> {profile.age || "-"}</Typography></Box>
                      </Box>}
                      {user.approvalStatus === "pending" && (<Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
                        <Button variant="contained" startIcon={<CheckCircleIcon />} onClick={() => approveUser(user._id)} disabled={actionLoadingId === user._id} sx={{ borderRadius: "10px", backgroundColor: "#1B5E20" }}>{actionLoadingId === user._id ? <CircularProgress size={18} /> : "Approve"}</Button>
                        <Button variant="contained" startIcon={<CancelIcon />} onClick={() => rejectUser(user._id)} disabled={actionLoadingId === user._id} sx={{ borderRadius: "10px", backgroundColor: "#B71C1C" }}>{actionLoadingId === user._id ? <CircularProgress size={18} /> : "Reject"}</Button>
                        <Button variant="outlined" startIcon={downloadingUserPdf === user._id ? <CircularProgress size={16} /> : <PictureAsPdfIcon />} onClick={() => downloadUserDetailsPDF(user._id, user.name)} disabled={downloadingUserPdf === user._id} sx={{ borderRadius: "10px", borderColor: "#d32f2f", color: "#d32f2f" }}>{downloadingUserPdf === user._id ? "Downloading..." : "PDF"}</Button>
                      </Box>)}
                    </Box></Collapse>
                  </Paper>);
                })}</AnimatePresence>
              )
            ) : section === "users" ? (
              filteredItems.length === 0 ? <Paper sx={{ p: 4, textAlign: "center" }}><Typography>No users found</Typography></Paper> : (
                <>
                  <TableContainer component={Paper} sx={{ borderRadius: "16px", overflow: "auto" }}>
                    <Table size="small"><TableHead sx={{ bgcolor: COLORS.soft }}><TableRow><TableCell padding="checkbox"><input type="checkbox" checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0} onChange={handleSelectAllUsers} /></TableCell><TableCell><strong>Email</strong></TableCell><TableCell><strong>Name</strong></TableCell><TableCell><strong>Role</strong></TableCell><TableCell><strong>Status</strong></TableCell><TableCell><strong>Joined</strong></TableCell><TableCell align="center"><strong>Actions</strong></TableCell></TableRow></TableHead>
                      <TableBody>{paginatedUsers.map((user) => (<TableRow key={user._id} hover><TableCell padding="checkbox"><input type="checkbox" checked={selectedUsers.includes(user._id)} onChange={() => handleSelectUser(user._id)} /></TableCell><TableCell>{user.email}</TableCell><TableCell>{user.name || "-"}</TableCell><TableCell><Chip label={user.role} size="small" sx={{ bgcolor: getRoleColor(user.role), color: "white" }} /></TableCell><TableCell><Chip label={user.approvalStatus || "N/A"} size="small" sx={{ bgcolor: user.approvalStatus === "approved" ? COLORS.success : user.approvalStatus === "rejected" ? COLORS.error : COLORS.warning, color: "white" }} /></TableCell><TableCell>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}</TableCell>
                        <TableCell align="center"><Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}><Tooltip title="View Details"><IconButton size="small" onClick={() => viewFullDetails("user", user._id)}><VisibilityIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => { setSelectedUser(user); setDeleteUserDialogOpen(true); }}><DeleteIcon fontSize="small" /></IconButton></Tooltip></Box></TableCell></TableRow>))}</TableBody>
                    </Table>
                  </TableContainer>
                  <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filteredItems.length} rowsPerPage={usersRowsPerPage} page={usersPage} onPageChange={(e, newPage) => setUsersPage(newPage)} onRowsPerPageChange={(e) => { setUsersRowsPerPage(parseInt(e.target.value, 10)); setUsersPage(0); }} />
                </>
              )
            ) : section === "tourists" ? (
              filteredItems.length === 0 ? <Paper sx={{ p: 4, textAlign: "center" }}><Typography>No tourists found</Typography></Paper> : (
                <TableContainer component={Paper} sx={{ borderRadius: "16px", overflow: "auto" }}>
                  <Table size="small"><TableHead sx={{ bgcolor: COLORS.soft }}><TableRow><TableCell><strong>Email</strong></TableCell><TableCell><strong>Name</strong></TableCell><TableCell><strong>Total Bookings</strong></TableCell><TableCell><strong>Total Spent</strong></TableCell><TableCell><strong>Joined</strong></TableCell><TableCell align="center"><strong>Actions</strong></TableCell></TableRow></TableHead>
                    <TableBody>{filteredItems.map((tourist) => (<TableRow key={tourist._id} hover><TableCell>{tourist.email}</TableCell><TableCell>{tourist.name || "-"}</TableCell><TableCell>{tourist.stats?.totalBookings || 0}</TableCell><TableCell>Rs. {(tourist.stats?.totalSpent || 0).toLocaleString()}</TableCell><TableCell>{tourist.createdAt ? new Date(tourist.createdAt).toLocaleDateString() : "-"}</TableCell>
                      <TableCell align="center"><Tooltip title="View Details"><IconButton size="small" onClick={() => viewFullDetails("tourist", tourist._id)}><VisibilityIcon fontSize="small" /></IconButton></Tooltip></TableCell></TableRow>))}</TableBody>
                  </Table>
                </TableContainer>
              )
            ) : section === "feedback" ? (
              filteredFeedback.length === 0 ? <Paper sx={{ p: 4, textAlign: "center" }}><Typography>No feedback found</Typography></Paper> : (
                <TableContainer component={Paper} sx={{ borderRadius: "16px", overflow: "auto" }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: COLORS.soft }}>
                      <TableRow>
                        <TableCell padding="checkbox">
                          <input 
                            type="checkbox" 
                            checked={selectedFeedbackIds.length === filteredFeedback.length && filteredFeedback.length > 0} 
                            onChange={handleSelectAllFeedback} 
                          />
                        </TableCell>
                        <TableCell><strong>Provider</strong></TableCell>
                        <TableCell><strong>Tourist</strong></TableCell>
                        <TableCell><strong>Rating</strong></TableCell>
                        <TableCell><strong>Title</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                        <TableCell align="center"><strong>Actions</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredFeedback.map((item) => (
                        <TableRow key={item._id} hover>
                          <TableCell padding="checkbox">
                            <input 
                              type="checkbox" 
                              checked={selectedFeedbackIds.includes(item._id)} 
                              onChange={() => handleSelectFeedback(item._id)} 
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>{item.providerName}</Typography>
                            <Typography variant="caption" color="text.secondary">{item.providerType}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{item.touristName}</Typography>
                            <Typography variant="caption" color="text.secondary">{item.touristEmail}</Typography>
                          </TableCell>
                          <TableCell>
                            <Rating value={item.rating} readOnly size="small" />
                            <Chip label={`${item.rating}/5`} size="small" color={getRatingColor(item.rating)} sx={{ ml: 1 }} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>{item.title}</Typography>
                            {item.isEdited && <Chip label="Edited" size="small" sx={{ ml: 1, height: 18, fontSize: "10px", bgcolor: COLORS.info, color: "white" }} />}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5}>
                              {item.isVerified ? (
                                <Chip label="Verified" size="small" color="success" />
                              ) : (
                                <Chip label="Pending" size="small" color="warning" />
                              )}
                              {!item.isVisible && <Chip label="Hidden" size="small" color="error" />}
                            </Stack>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center", flexWrap: "wrap" }}>
                              <Tooltip title="View Details">
                                <IconButton size="small" onClick={() => { setSelectedFeedback(item); setViewFeedbackOpen(true); }}>
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              {item.isEdited && (
                                <Tooltip title="View Edit History">
                                  <IconButton size="small" onClick={() => handleViewEditHistory(item._id)}>
                                    <HistoryIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                              <Tooltip title="Toggle Visibility">
                                <IconButton size="small" onClick={() => handleToggleFeedbackVisibility(item._id)}>
                                  {item.isVisible ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton size="small" color="error" onClick={() => handleDeleteFeedback(item._id)}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )
            ) : (
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(3,1fr)", lg: "repeat(4,1fr)", xl: "repeat(5,1fr)" }, gap: 1.5 }}>
                {filteredItems.map((item) => (
                  <Paper key={item._id} sx={{ borderRadius: "14px", overflow: "hidden", border: `1px solid ${COLORS.border}` }}>
                    <Box component="img" src={getImageUrl(item.profilePicUrl)} alt="cover" sx={{ width: "100%", height: 105, objectFit: "cover" }} />
                    <Box sx={{ p: 1 }}>
                      {section === "hotels" && (<><Typography sx={{ fontSize: "13px", fontWeight: 800, color: COLORS.dark }}>{item.hotelName || "Hotel"}</Typography><Typography sx={{ fontSize: "10px", color: COLORS.textSoft }}>{item.shortDescription?.substring(0, 50)}</Typography><Chip label={item.hotelType} size="small" sx={{ height: 20, fontSize: "10px", my: 0.5 }} /><Typography sx={{ fontSize: "10px" }}>⭐ {item.starRating} Stars</Typography><Typography sx={{ fontSize: "10px", color: "success.main" }}>📊 {item.stats?.totalBookings || 0} bookings</Typography>
                      <Stack direction="row" spacing={0.5} sx={{ mt: 1 }}><Button size="small" startIcon={<VisibilityIcon />} sx={miniBtn} onClick={() => viewFullDetails("hotel", item._id)}>Details</Button><Button size="small" startIcon={<EditIcon />} sx={miniBtn} onClick={() => openEditDialog("hotel", item)}>Edit</Button><Button size="small" startIcon={<DeleteIcon />} sx={dangerMiniBtn} onClick={() => handleDelete("hotel", item)}>Del</Button></Stack></>)}
                      {section === "guides" && (<><Typography sx={{ fontSize: "13px", fontWeight: 800, color: COLORS.dark }}>{item.displayName}</Typography><Typography sx={{ fontSize: "10px", color: COLORS.textSoft }}>{item.shortDescription?.substring(0, 50)}</Typography><Typography sx={{ fontSize: "10px" }}>📍 {item.city}</Typography><Typography sx={{ fontSize: "10px" }}>🎓 {item.experienceYears} years</Typography>
                      <Stack direction="row" spacing={0.5} sx={{ mt: 1 }}><Button size="small" startIcon={<VisibilityIcon />} sx={miniBtn} onClick={() => viewFullDetails("guide", item._id)}>Details</Button><Button size="small" startIcon={<EditIcon />} sx={miniBtn} onClick={() => openEditDialog("guide", item)}>Edit</Button><Button size="small" startIcon={<DeleteIcon />} sx={dangerMiniBtn} onClick={() => handleDelete("guide", item)}>Del</Button></Stack></>)}
                      {section === "vehicle-centers" && (<><Typography sx={{ fontSize: "13px", fontWeight: 800, color: COLORS.dark }}>{item.centerName}</Typography><Typography sx={{ fontSize: "10px", color: COLORS.textSoft }}>{item.shortDescription?.substring(0, 50)}</Typography><Typography sx={{ fontSize: "10px" }}>📞 {item.contactNumber}</Typography><Typography sx={{ fontSize: "10px", color: "success.main" }}>🚗 {item.stats?.vehicleCount || 0} vehicles</Typography>
                      <Stack direction="row" spacing={0.5} sx={{ mt: 1 }}><Button size="small" startIcon={<VisibilityIcon />} sx={miniBtn} onClick={() => viewFullDetails("vehicle-center", item._id)}>Details</Button><Button size="small" startIcon={<EditIcon />} sx={miniBtn} onClick={() => openEditDialog("vehicle-center", item)}>Edit</Button><Button size="small" startIcon={<DeleteIcon />} sx={dangerMiniBtn} onClick={() => handleDelete("vehicle-center", item)}>Del</Button></Stack></>)}
                    </Box>
                  </Paper>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Dialogs */}
      <FullDetailsDialog />
      
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm"><DialogTitle>Update Item</DialogTitle><DialogContent dividers>
        {selectedType === "hotel" && (<Stack spacing={2}><TextField label="Hotel Name" name="hotelName" value={editForm.hotelName} onChange={handleEditChange} fullWidth /><TextField label="Hotel Type" name="hotelType" value={editForm.hotelType} onChange={handleEditChange} fullWidth /><TextField label="Description" name="shortDescription" value={editForm.shortDescription} onChange={handleEditChange} multiline rows={3} fullWidth /><TextField label="Star Rating" name="starRating" value={editForm.starRating} onChange={handleEditChange} fullWidth /></Stack>)}
        {selectedType === "guide" && (<Stack spacing={2}><TextField label="Display Name" name="displayName" value={editForm.displayName} onChange={handleEditChange} fullWidth /><TextField label="City" name="city" value={editForm.city} onChange={handleEditChange} fullWidth /><TextField label="Description" name="shortDescription" value={editForm.shortDescription} onChange={handleEditChange} multiline rows={3} fullWidth /><TextField label="Experience Years" name="experienceYears" value={editForm.experienceYears} onChange={handleEditChange} fullWidth /></Stack>)}
        {selectedType === "vehicle-center" && (<Stack spacing={2}><TextField label="Center Name" name="centerName" value={editForm.centerName} onChange={handleEditChange} fullWidth /><TextField label="Center Type" name="centerType" value={editForm.centerType} onChange={handleEditChange} fullWidth /><TextField label="Description" name="shortDescription" value={editForm.shortDescription} onChange={handleEditChange} multiline rows={3} fullWidth /><TextField label="Contact Number" name="contactNumber" value={editForm.contactNumber} onChange={handleEditChange} fullWidth /></Stack>)}
      </DialogContent><DialogActions><Button onClick={() => setEditOpen(false)}>Cancel</Button><Button variant="contained" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button></DialogActions></Dialog>

      <Dialog open={deleteUserDialogOpen} onClose={() => setDeleteUserDialogOpen(false)}><DialogTitle>Confirm Delete</DialogTitle><DialogContent><DialogContentText>Are you sure you want to delete user <strong>{selectedUser?.email}</strong>? This action cannot be undone.</DialogContentText></DialogContent><DialogActions><Button onClick={() => setDeleteUserDialogOpen(false)}>Cancel</Button><Button onClick={handleDeleteUser} color="error" variant="contained">Delete</Button></DialogActions></Dialog>

      <Dialog open={bulkDeleteDialogOpen} onClose={() => setBulkDeleteDialogOpen(false)}><DialogTitle>Confirm Bulk Delete</DialogTitle><DialogContent><DialogContentText>Are you sure you want to delete <strong>{selectedUsers.length}</strong> users? This action cannot be undone.</DialogContentText></DialogContent><DialogActions><Button onClick={() => setBulkDeleteDialogOpen(false)}>Cancel</Button><Button onClick={handleBulkDeleteUsers} color="error" variant="contained">Delete All</Button></DialogActions></Dialog>

      {/* Feedback View/Verify Dialog */}
      <Dialog open={viewFeedbackOpen} onClose={() => { setViewFeedbackOpen(false); setAdminResponse(""); }} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.dark, color: "white" }}>Feedback Details</DialogTitle>
        <DialogContent dividers>
          {selectedFeedback && (
            <Box>
              <Typography variant="h6">{selectedFeedback.title}</Typography>
              <Rating value={selectedFeedback.rating} readOnly sx={{ my: 1 }} />
              <Typography variant="body1" sx={{ my: 2 }}>{selectedFeedback.comment}</Typography>
              
              <Typography variant="caption" color="text.secondary">
                From: {selectedFeedback.touristName} ({selectedFeedback.touristEmail})
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Provider: {selectedFeedback.providerName} ({selectedFeedback.providerType})
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Date: {new Date(selectedFeedback.createdAt).toLocaleString()}
              </Typography>
              
              {selectedFeedback.isEdited && (
                <Typography variant="caption" color="text.secondary" display="block">
                  Last Edited: {new Date(selectedFeedback.lastEditedAt).toLocaleString()}
                </Typography>
              )}
              
              {!selectedFeedback.isVerified ? (
                <>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Admin Response (Optional)"
                    value={adminResponse}
                    onChange={(e) => setAdminResponse(e.target.value)}
                    sx={{ mt: 2 }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => handleVerifyFeedback(selectedFeedback._id)}
                    disabled={verifyingFeedback}
                    sx={{ mt: 2, bgcolor: COLORS.success }}
                  >
                    {verifyingFeedback ? <CircularProgress size={24} /> : "Verify & Publish"}
                  </Button>
                </>
              ) : (
                <Alert severity="success" sx={{ mt: 2 }}>
                  ✅ This feedback has been verified and is visible on the homepage.
                </Alert>
              )}
              
              {selectedFeedback.adminResponse && (
                <Paper sx={{ p: 2, mt: 2, bgcolor: COLORS.soft }}>
                  <Typography variant="subtitle2" fontWeight={700}>Admin Response:</Typography>
                  <Typography variant="body2">{selectedFeedback.adminResponse}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Responded on: {new Date(selectedFeedback.respondedAt).toLocaleString()}
                  </Typography>
                </Paper>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setViewFeedbackOpen(false); setAdminResponse(""); }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Edit History Dialog */}
      <Dialog open={editHistoryOpen} onClose={() => setEditHistoryOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.dark, color: "white" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <HistoryIcon /> Edit History
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {editHistoryLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress /></Box>
          ) : editHistory && editHistory.editHistory?.length > 0 ? (
            <Stack spacing={2}>
              <Alert severity="info">
                This feedback has been edited {editHistory.editHistory.length} time(s)
              </Alert>
              {editHistory.editHistory.map((edit, index) => (
                <Paper key={index} sx={{ p: 2, bgcolor: COLORS.soft }}>
                  <Typography variant="subtitle2" fontWeight={700} color={COLORS.dark}>
                    Edit #{editHistory.editHistory.length - index} - {new Date(edit.editedAt).toLocaleString()}
                  </Typography>
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="caption" color="text.secondary">Previous Rating:</Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Rating value={edit.oldRating} readOnly size="small" />
                        <Typography variant="body2">{edit.oldRating}/5</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="caption" color="text.secondary">Previous Title:</Typography>
                      <Typography variant="body2">{edit.oldTitle}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">Previous Comment:</Typography>
                      <Typography variant="body2">{edit.oldComment}</Typography>
                    </Grid>
                  </Grid>
                </Paper>
              ))}
              {editHistory.isEdited && (
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<RestoreIcon />}
                  onClick={() => handleRevertFeedback(selectedFeedback?._id)}
                  sx={{ mt: 2 }}
                >
                  Revert to Previous Version
                </Button>
              )}
            </Stack>
          ) : (
            <Typography>No edit history available for this feedback.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditHistoryOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Reports Dialog */}
      <Dialog open={reportsOpen} onClose={() => setReportsOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ bgcolor: COLORS.dark, color: "white" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <BarChartIcon /> Feedback Reports
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 3, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <MenuItem value="daily">Daily Report</MenuItem>
                <MenuItem value="monthly">Monthly Report</MenuItem>
              </Select>
            </FormControl>
            
            {reportType === "daily" && (
              <TextField
                type="date"
                size="small"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                sx={{ minWidth: 150 }}
              />
            )}
            
            {reportType === "monthly" && (
              <>
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <Select value={reportMonth} onChange={(e) => setReportMonth(e.target.value)}>
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                      <MenuItem key={m} value={m}>{new Date(2000, m-1, 1).toLocaleString('default', { month: 'long' })}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  type="number"
                  size="small"
                  value={reportYear}
                  onChange={(e) => setReportYear(e.target.value)}
                  sx={{ minWidth: 100 }}
                  placeholder="Year"
                />
              </>
            )}
            
            <Button variant="contained" onClick={fetchReports} disabled={reportLoading}>
              {reportLoading ? <CircularProgress size={20} /> : "Generate Report"}
            </Button>
          </Box>
          
          {reportsData && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Report Summary - {reportType === "daily" ? reportDate : `${new Date(2000, reportMonth-1, 1).toLocaleString('default', { month: 'long' })} ${reportYear}`}
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6} md={3}>
                  <Paper sx={{ p: 2, textAlign: "center", bgcolor: COLORS.soft }}>
                    <Typography variant="h4" fontWeight={700} color={COLORS.dark}>{reportsData.total || 0}</Typography>
                    <Typography variant="caption">Total Feedback</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Paper sx={{ p: 2, textAlign: "center", bgcolor: COLORS.soft }}>
                    <Typography variant="h4" fontWeight={700} color={COLORS.warning}>{reportsData.averageRating?.toFixed(1) || 0}</Typography>
                    <Typography variant="caption">Average Rating</Typography>
                  </Paper>
                </Grid>
                {reportType === "daily" && reportsData.byProviderType && (
                  <>
                    <Grid item xs={4} md={2}>
                      <Paper sx={{ p: 1, textAlign: "center" }}>
                        <Typography variant="body2" fontWeight={700}>🏨 {reportsData.byProviderType.hotel || 0}</Typography>
                        <Typography variant="caption">Hotels</Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={4} md={2}>
                      <Paper sx={{ p: 1, textAlign: "center" }}>
                        <Typography variant="body2" fontWeight={700}>👨‍🏫 {reportsData.byProviderType.guide || 0}</Typography>
                        <Typography variant="caption">Guides</Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={4} md={2}>
                      <Paper sx={{ p: 1, textAlign: "center" }}>
                        <Typography variant="body2" fontWeight={700}>🚗 {reportsData.byProviderType.vehicleCenter || 0}</Typography>
                        <Typography variant="caption">Vehicles</Typography>
                      </Paper>
                    </Grid>
                  </>
                )}
              </Grid>
              
              {reportType === "monthly" && reportsData.dailyStats && (
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: COLORS.soft }}>
                      <TableRow>
                        <TableCell>Day</TableCell>
                        <TableCell align="right">Feedback Count</TableCell>
                        <TableCell align="right">Average Rating</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportsData.dailyStats.map((stat) => (
                        <TableRow key={stat.day}>
                          <TableCell>Day {stat.day}</TableCell>
                          <TableCell align="right">{stat.count}</TableCell>
                          <TableCell align="right">{stat.averageRating.toFixed(1)} ⭐</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              
              {reportType === "daily" && reportsData.feedback?.length > 0 && (
                <TableContainer component={Paper} sx={{ mt: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: COLORS.soft }}>
                      <TableRow>
                        <TableCell>Tourist</TableCell>
                        <TableCell>Provider</TableCell>
                        <TableCell>Rating</TableCell>
                        <TableCell>Comment</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportsData.feedback.slice(0, 20).map((fb) => (
                        <TableRow key={fb._id}>
                          <TableCell>{fb.touristName}</TableCell>
                          <TableCell>{fb.providerName}</TableCell>
                          <TableCell>{fb.rating}⭐</TableCell>
                          <TableCell>{fb.comment?.substring(0, 100)}...</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Verify Dialog */}
      <Dialog open={bulkVerifyOpen} onClose={() => setBulkVerifyOpen(false)}>
        <DialogTitle>Bulk Verify Feedback</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to verify {selectedFeedbackIds.length} feedback entries?
            Once verified, tourists will not be able to edit them and they will appear publicly on the homepage.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkVerifyOpen(false)}>Cancel</Button>
          <Button onClick={handleBulkVerifyFeedback} variant="contained" color="success">
            Verify All
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Hide Dialog */}
      <Dialog open={bulkHideOpen} onClose={() => setBulkHideOpen(false)}>
        <DialogTitle>Bulk Hide Feedback</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to hide {selectedFeedbackIds.length} feedback entries?
            Hidden feedback will not be visible to the public on the homepage.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkHideOpen(false)}>Cancel</Button>
          <Button onClick={handleBulkHideFeedback} variant="contained" color="warning">
            Hide All
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}