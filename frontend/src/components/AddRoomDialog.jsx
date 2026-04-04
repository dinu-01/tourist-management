// frontend/src/components/AddRoomDialog.jsx

import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  Alert,
  Card,
  CardMedia,
  IconButton,
  Grid,
} from "@mui/material";
import { api } from "../services/api";
import CloseIcon from "@mui/icons-material/Close";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import DeleteIcon from "@mui/icons-material/Delete";

export default function AddRoomDialog({ open, onClose, hotelId, onSuccess }) {
  const [form, setForm] = useState({
    roomType: "Single",
    acType: "AC",
    pricePerNight: "",
    maxGuests: "",
    availableRoomCount: "",
    facilitiesText: "WiFi, TV, Air Conditioning",
  });

  const [roomImages, setRoomImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    setRoomImages(files);

    // Create previews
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
    setRoomImages(roomImages.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setForm({
      roomType: "Single",
      acType: "AC",
      pricePerNight: "",
      maxGuests: "",
      availableRoomCount: "",
      facilitiesText: "WiFi, TV, Air Conditioning",
    });
    setRoomImages([]);
    setPreviews([]);
    setError("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const submit = async () => {
    // Validation
    if (!form.pricePerNight || !form.maxGuests || !form.availableRoomCount) {
      setError("Please fill all required fields");
      return;
    }

    if (Number(form.pricePerNight) <= 0) {
      setError("Price must be greater than 0");
      return;
    }

    if (Number(form.maxGuests) <= 0) {
      setError("Max guests must be greater than 0");
      return;
    }

    if (Number(form.availableRoomCount) <= 0) {
      setError("Available rooms must be greater than 0");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("roomType", form.roomType);
      fd.append("acType", form.acType);
      fd.append("pricePerNight", form.pricePerNight);
      fd.append("maxGuests", form.maxGuests);
      fd.append("availableRoomCount", form.availableRoomCount);

      const facilities = form.facilitiesText.split(",").map((x) => x.trim()).filter(Boolean);
      fd.append("facilities", JSON.stringify(facilities));

      roomImages.forEach((file) => fd.append("roomImages", file));

      await api.post(`/hotels/${hotelId}/rooms`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      resetForm();
      onSuccess?.();
    } catch (err) {
      console.error("Add room error:", err);
      setError(err?.response?.data?.message || "Failed to add room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3 }
      }}
    >
      <DialogTitle sx={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        bgcolor: "#f5f5f5"
      }}>
        <Typography variant="h5" fontWeight={900} sx={{ color: "#667eea" }}>
          Add New Room
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2}>
          {/* Room Type */}
          <Grid item xs={12} sm={6}>
            <TextField
              select
              fullWidth
              label="Room Type"
              name="roomType"
              value={form.roomType}
              onChange={onChange}
              required
            >
              <MenuItem value="Single">Single Room</MenuItem>
              <MenuItem value="Double">Double Room</MenuItem>
              <MenuItem value="Family">Family Room</MenuItem>
              <MenuItem value="Deluxe">Deluxe Suite</MenuItem>
            </TextField>
          </Grid>

          {/* AC Type */}
          <Grid item xs={12} sm={6}>
            <TextField
              select
              fullWidth
              label="AC Type"
              name="acType"
              value={form.acType}
              onChange={onChange}
              required
            >
              <MenuItem value="AC">Air Conditioned</MenuItem>
              <MenuItem value="Non-AC">Non-AC</MenuItem>
            </TextField>
          </Grid>

          {/* Price */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Price per Night (Rs.)"
              name="pricePerNight"
              type="number"
              value={form.pricePerNight}
              onChange={onChange}
              required
              inputProps={{ min: 0 }}
            />
          </Grid>

          {/* Max Guests */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Max Guests"
              name="maxGuests"
              type="number"
              value={form.maxGuests}
              onChange={onChange}
              required
              inputProps={{ min: 1 }}
            />
          </Grid>

          {/* Available Rooms */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Available Rooms"
              name="availableRoomCount"
              type="number"
              value={form.availableRoomCount}
              onChange={onChange}
              required
              inputProps={{ min: 0 }}
            />
          </Grid>

          {/* Facilities */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Facilities"
              name="facilitiesText"
              value={form.facilitiesText}
              onChange={onChange}
              placeholder="WiFi, TV, Air Conditioning, Mini Bar"
              helperText="Separate facilities with commas"
            />
          </Grid>

          {/* Image Upload */}
          <Grid item xs={12}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Room Images (Max 3)
            </Typography>

            <Box
              sx={{
                border: "2px dashed #ccc",
                borderRadius: 2,
                p: 2,
                textAlign: "center",
                bgcolor: "#fafafa",
              }}
            >
              <input
                accept="image/*"
                type="file"
                id="room-images"
                multiple
                hidden
                onChange={handleImageChange}
              />
              <label htmlFor="room-images">
                <Button
                  variant="contained"
                  component="span"
                  startIcon={<AddPhotoAlternateIcon />}
                  sx={{ mb: 2 }}
                >
                  Choose Images
                </Button>
              </label>

              {previews.length > 0 && (
                <Grid container spacing={1} sx={{ mt: 1 }}>
                  {previews.map((preview, index) => (
                    <Grid item xs={4} key={index}>
                      <Box sx={{ position: "relative" }}>
                        <Card sx={{ borderRadius: 2 }}>
                          <CardMedia
                            component="img"
                            height="80"
                            image={preview}
                            alt={`Room ${index + 1}`}
                          />
                        </Card>
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: -8,
                            right: -8,
                            bgcolor: "error.main",
                            color: "white",
                            "&:hover": { bgcolor: "error.dark" },
                          }}
                          onClick={() => removeImage(index)}
                        >
                          <DeleteIcon fontSize="small" />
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

      <DialogActions sx={{ p: 2 }}>
        <Button 
          onClick={handleClose} 
          variant="outlined"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          onClick={submit}
          variant="contained"
          disabled={loading}
          sx={{
            background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
          }}
        >
          {loading ? "Adding..." : "Add Room"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}