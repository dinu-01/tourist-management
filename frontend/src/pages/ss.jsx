import { useEffect, useMemo, useState } from "react";
import {
  Box, Paper, Typography, Button, Grid, Card, CardContent, CardMedia,
  Stack, Chip, Alert, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Divider
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { api, setAuthToken } from "../services/api";

const API_BASE = "http://localhost:5000";

/* ✅ Add Vehicle Dialog */
function AddVehicleDialog({ open, center, onClose, onSuccess }) {
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState([]);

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

  const pickImages = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    setImages(files);
  };

  const submit = async () => {
    if (!center?._id) return;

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

      images.forEach(f => fd.append("vehicleImages", f)); // ✅ field name match backend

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
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 900 }}>
        Add Vehicle — {center?.centerName || ""}
        <IconButton onClick={onClose} sx={{ position: "absolute", right: 8, top: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField label="Vehicle Name" fullWidth name="vehicleName" value={form.vehicleName} onChange={onChange} required />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField select label="Vehicle Type" fullWidth name="vehicleType" value={form.vehicleType} onChange={onChange}>
              <MenuItem value="Car">Car</MenuItem>
              <MenuItem value="Van">Van</MenuItem>
              <MenuItem value="Bike">Bike</MenuItem>
              <MenuItem value="SUV">SUV</MenuItem>
              <MenuItem value="Bus">Bus</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField select label="Transmission" fullWidth name="transmission" value={form.transmission} onChange={onChange}>
              <MenuItem value="Auto">Auto</MenuItem>
              <MenuItem value="Manual">Manual</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField select label="Fuel Type" fullWidth name="fuelType" value={form.fuelType} onChange={onChange}>
              <MenuItem value="Petrol">Petrol</MenuItem>
              <MenuItem value="Diesel">Diesel</MenuItem>
              <MenuItem value="Hybrid">Hybrid</MenuItem>
              <MenuItem value="Electric">Electric</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField label="Price Per Day" type="number" fullWidth name="pricePerDay" value={form.pricePerDay} onChange={onChange} required />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField label="Available Count" type="number" fullWidth name="availableCount" value={form.availableCount} onChange={onChange} required />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Features (comma separated)"
              fullWidth
              name="features"
              value={form.features}
              onChange={onChange}
              placeholder="AC, GPS, Airbags"
            />
          </Grid>

          <Grid item xs={12}>
            <Button variant="outlined" component="label">
              Upload Vehicle Images (Max 3)
              <input hidden type="file" accept="image/*" multiple onChange={pickImages} />
            </Button>

            {images.length > 0 && (
              <Typography sx={{ mt: 1, fontSize: 13, opacity: 0.8 }}>
                Selected: {images.map(f => f.name).join(", ")}
              </Typography>
            )}
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">Cancel</Button>
        <Button onClick={submit} variant="contained" disabled={saving} sx={{ fontWeight: 900 }}>
          {saving ? "Saving..." : "Add Vehicle"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function VehicleDashboard() {
  const nav = useNavigate();
  const [centers, setCenters] = useState([]);
  const [err, setErr] = useState("");

  const [openAddVehicle, setOpenAddVehicle] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    load();
    // eslint-disable-next-line
  }, []);

  const load = async () => {
    setErr("");
    try {
      const res = await api.get("/vehicle-centers/my");
      setCenters(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load centers");
    }
  };

  const delCenter = async (id) => {
    if (!window.confirm("Delete this center?")) return;
    await api.delete(`/vehicle-centers/${id}`);
    setCenters(prev => prev.filter(x => x._id !== id));
  };

  return (
    <Box sx={{ minHeight: "100vh", p: 3, background: "linear-gradient(120deg,#0ea5e9,#22c55e)" }}>
      <Paper sx={{ p: 3, borderRadius: 3, maxWidth: 1200, mx: "auto" }}>
        <Typography variant="h5" fontWeight={900}>Vehicle Owner Dashboard</Typography>

        <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
          <Button variant="contained" onClick={() => nav("/vehicle/new")} sx={{ fontWeight: 900 }}>
            Add Vehicle Center
          </Button>
          <Button variant="outlined" onClick={load} sx={{ fontWeight: 900 }}>Refresh</Button>
        </Stack>

        {err && <Alert severity="error" sx={{ mt: 2 }}>{err}</Alert>}

        <Grid container spacing={2} sx={{ mt: 1 }}>
          {centers.map((c) => (
            <Grid item xs={12} sm={6} md={3} key={c._id}>
              <Card sx={{ borderRadius: 3, overflow: "hidden" }}>
                <CardMedia
                  component="img"
                  height="140"
                  image={c.profilePicUrl ? `${API_BASE}${c.profilePicUrl}` : "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1200&q=60"}
                  alt={c.centerName}
                />
                <CardContent>
                  <Typography fontWeight={900}>{c.centerName}</Typography>
                  <Typography sx={{ fontSize: 13, opacity: 0.75 }}>
                    {c.location?.city}, {c.location?.country}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                    {c.centerCode && <Chip size="small" label={c.centerCode} />}
                    <Chip size="small" label={c.centerType} />
                    <Chip size="small" label={`Vehicles: ${(c.vehicles || []).length}`} />
                  </Stack>

                  <Divider sx={{ my: 1.5 }} />

                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                    <Button variant="contained" onClick={() => nav(`/vehicle/${c._id}`)} sx={{ fontWeight: 900 }}>
                      View
                    </Button>
                    <Button variant="contained" onClick={() => nav(`/vehicle/${c._id}/edit`)} sx={{ fontWeight: 900 }}>
                      Update
                    </Button>
                    <Button variant="contained" color="error" onClick={() => delCenter(c._id)} sx={{ fontWeight: 900 }}>
                      Delete
                    </Button>

                    {/* ✅ NEW */}
                    <Button
                      variant="contained"
                      onClick={() => { setSelectedCenter(c); setOpenAddVehicle(true); }}
                      sx={{ fontWeight: 900, background: "#7c3aed", "&:hover": { background: "#6d28d9" } }}
                    >
                      Add Vehicle
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* ✅ Add Vehicle Dialog */}
      <AddVehicleDialog
        open={openAddVehicle}
        center={selectedCenter}
        onClose={() => setOpenAddVehicle(false)}
        onSuccess={load}
      />
    </Box>
  );
}