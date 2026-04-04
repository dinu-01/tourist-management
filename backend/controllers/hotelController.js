const Hotel = require("../models/Hotel");

function makeHotelCode() {
  // random code
  return "HTL-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

async function generateUniqueHotelCode() {
  let code = makeHotelCode();
  while (await Hotel.exists({ hotelCode: code })) {
    code = makeHotelCode();
  }
  return code;
}

// ============================================
// ✅ PUBLIC ROUTES - No authentication required
// ============================================

// ✅ GET /api/hotels/all - Public endpoint for all hotels (no auth required)
exports.getAllHotels = async (req, res, next) => {
  try {
    console.log("🔍 Fetching all public hotels");
    const hotels = await Hotel.find({})
      .select('-ownerId') // Don't send owner info
      .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${hotels.length} hotels`);
    res.json(hotels);
  } catch (e) {
    console.error("❌ Error in getAllHotels:", e);
    next(e);
  }
};

// ✅ GET /api/hotels/public/:id - Public endpoint for viewing hotel details
exports.getPublicHotelById = async (req, res, next) => {
  try {
    console.log(`🔍 Fetching public hotel details for ID: ${req.params.id}`);
    
    const hotel = await Hotel.findById(req.params.id)
      .select('-ownerId') // Don't send owner info
      .lean(); // Convert to plain JavaScript object
    
    if (!hotel) {
      console.log(`❌ Hotel not found with ID: ${req.params.id}`);
      return res.status(404).json({ message: "Hotel not found" });
    }

    // Format the response to ensure all fields are included
    const formattedHotel = {
      _id: hotel._id,
      hotelCode: hotel.hotelCode,
      hotelName: hotel.hotelName,
      shortDescription: hotel.shortDescription,
      hotelType: hotel.hotelType,
      starRating: hotel.starRating,
      contactNumber: hotel.contactNumber,
      emailAddress: hotel.emailAddress,
      profilePicUrl: hotel.profilePicUrl,
      location: hotel.location || {
        country: "Sri Lanka",
        city: "",
        fullAddress: "",
        nearbyPlaces: []
      },
      rooms: hotel.rooms || [],
      createdAt: hotel.createdAt,
      updatedAt: hotel.updatedAt
    };

    console.log(`✅ Hotel details found: ${formattedHotel.hotelName}`);
    console.log(`📊 Rooms count: ${formattedHotel.rooms.length}`);
    
    res.json(formattedHotel);
  } catch (e) {
    console.error("❌ Error in getPublicHotelById:", e);
    res.status(500).json({ message: "Server error", error: e.message });
  }
};

// ============================================
// ✅ PROTECTED ROUTES - Require authentication
// ============================================

// ✅ GET /api/hotels/my  (list my hotels)
exports.getMyHotels = async (req, res, next) => {
  try {
    console.log(`🔍 Fetching hotels for owner: ${req.user.id}`);
    const hotels = await Hotel.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    console.log(`✅ Found ${hotels.length} hotels for owner`);
    res.json(hotels);
  } catch (e) {
    console.error("❌ Error in getMyHotels:", e);
    next(e);
  }
};

// ✅ GET /api/hotels/:id (owner access only)
exports.getHotelById = async (req, res, next) => {
  try {
    console.log(`🔍 Fetching hotel ${req.params.id} for owner: ${req.user.id}`);
    const hotel = await Hotel.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!hotel) {
      console.log(`❌ Hotel not found for owner`);
      return res.status(404).json({ message: "Hotel not found" });
    }
    console.log(`✅ Hotel found: ${hotel.hotelName}`);
    res.json(hotel);
  } catch (e) {
    console.error("❌ Error in getHotelById:", e);
    next(e);
  }
};

// ✅ POST /api/hotels  (create)
exports.createHotel = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    console.log(`🔍 Creating hotel for owner: ${ownerId}`);

    // Parse latitude and longitude - make them optional
    let lat = null;
    let lng = null;
    
    // Check if latitude exists and is not empty
    if (req.body.latitude && req.body.latitude !== "" && req.body.latitude !== "undefined") {
      lat = Number(req.body.latitude);
      if (isNaN(lat)) lat = null;
    }
    
    // Check if longitude exists and is not empty
    if (req.body.longitude && req.body.longitude !== "" && req.body.longitude !== "undefined") {
      lng = Number(req.body.longitude);
      if (isNaN(lng)) lng = null;
    }

    const starRating = Number(req.body.starRating);

    if (!Number.isFinite(starRating)) {
      return res.status(400).json({ message: "Star Rating required (1-5)" });
    }

    let nearbyPlaces = [];
    try {
      if (req.body.nearbyPlaces) nearbyPlaces = JSON.parse(req.body.nearbyPlaces);
    } catch {
      nearbyPlaces = [];
    }

    const profilePicUrl = req.file ? `/uploads/hotels/${req.file.filename}` : "";

    const hotelCode = await generateUniqueHotelCode();

    // Create location object - only add lat/lng if they are valid
    const location = {
      country: req.body.country || "Sri Lanka",
      city: req.body.city || "",
      fullAddress: req.body.fullAddress || "",
      nearbyPlaces,
    };
    
    // Only add latitude and longitude if they are valid numbers
    if (lat !== null && !isNaN(lat)) {
      location.latitude = lat;
    }
    if (lng !== null && !isNaN(lng)) {
      location.longitude = lng;
    }

    const hotel = await Hotel.create({
      ownerId,
      hotelCode,
      hotelName: req.body.hotelName,
      shortDescription: req.body.shortDescription,
      hotelType: req.body.hotelType,
      starRating,
      contactNumber: req.body.contactNumber,
      emailAddress: req.body.emailAddress,
      profilePicUrl,
      location,
      rooms: [],
    });

    console.log(`✅ Hotel created: ${hotel.hotelName} (${hotel.hotelCode})`);
    res.status(201).json(hotel);
  } catch (e) {
    console.error("❌ Error in createHotel:", e);
    next(e);
  }
};

// ✅ PUT /api/hotels/:id  (update)
exports.updateHotel = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    console.log(`🔍 Updating hotel ${req.params.id} for owner: ${ownerId}`);

    const starRating = Number(req.body.starRating);

    if (!Number.isFinite(starRating)) {
      return res.status(400).json({ message: "Star Rating required (1-5)" });
    }

    let nearbyPlaces = [];
    try {
      if (req.body.nearbyPlaces) nearbyPlaces = JSON.parse(req.body.nearbyPlaces);
    } catch {
      nearbyPlaces = [];
    }

    const profilePicUrl = req.file ? `/uploads/hotels/${req.file.filename}` : req.body.profilePicUrl || "";

    const payload = {
      hotelName: req.body.hotelName,
      shortDescription: req.body.shortDescription,
      hotelType: req.body.hotelType,
      starRating,
      contactNumber: req.body.contactNumber,
      emailAddress: req.body.emailAddress,
      profilePicUrl,
      location: {
        country: req.body.country || "Sri Lanka",
        city: req.body.city,
        fullAddress: req.body.fullAddress,
        nearbyPlaces,
      },
    };

    const hotel = await Hotel.findOneAndUpdate(
      { _id: req.params.id, ownerId },
      payload,
      { returnDocument: "after", runValidators: true }
    );

    if (!hotel) {
      console.log(`❌ Hotel not found for update`);
      return res.status(404).json({ message: "Hotel not found" });
    }

    console.log(`✅ Hotel updated: ${hotel.hotelName}`);
    res.json(hotel);
  } catch (e) {
    console.error("❌ Error in updateHotel:", e);
    next(e);
  }
};

// ✅ DELETE /api/hotels/:id
exports.deleteHotel = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    console.log(`🔍 Deleting hotel ${req.params.id} for owner: ${ownerId}`);

    const hotel = await Hotel.findOneAndDelete({ _id: req.params.id, ownerId });
    if (!hotel) {
      console.log(`❌ Hotel not found for delete`);
      return res.status(404).json({ message: "Hotel not found" });
    }

    console.log(`✅ Hotel deleted: ${hotel.hotelName}`);
    res.json({ message: "Hotel deleted" });
  } catch (e) {
    console.error("❌ Error in deleteHotel:", e);
    next(e);
  }
};

// ✅ POST /api/hotels/:id/rooms (add room + images)
exports.addRoom = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    console.log(`🔍 Adding room to hotel ${req.params.id}`);

    const hotel = await Hotel.findOne({ _id: req.params.id, ownerId });
    if (!hotel) {
      console.log(`❌ Hotel not found for adding room`);
      return res.status(404).json({ message: "Hotel not found" });
    }

    // ✅ multer files
    const images = (req.files || []).slice(0, 3).map((f) => `/uploads/rooms/${f.filename}`);

    // ✅ facilities can come as JSON string OR comma string
    let facilities = [];
    try {
      if (req.body.facilities) {
        // if JSON string
        const parsed = JSON.parse(req.body.facilities);
        if (Array.isArray(parsed)) facilities = parsed;
        else facilities = String(req.body.facilities).split(",").map(x => x.trim()).filter(Boolean);
      }
    } catch {
      facilities = String(req.body.facilities || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    }

    hotel.rooms.push({
      roomType: req.body.roomType,
      acType: req.body.acType,
      pricePerNight: Number(req.body.pricePerNight),
      maxGuests: Number(req.body.maxGuests),
      availableRoomCount: Number(req.body.availableRoomCount),
      facilities,
      images,
    });

    await hotel.save();
    console.log(`✅ Room added to hotel: ${hotel.hotelName}`);
    res.json(hotel);
  } catch (e) {
    console.log("❌ ADD ROOM ERROR:", e);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ DELETE /api/hotels/:id/rooms/:roomId
exports.deleteRoom = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    console.log(`🔍 Deleting room ${req.params.roomId} from hotel ${req.params.id}`);

    const hotel = await Hotel.findOne({ _id: req.params.id, ownerId });
    if (!hotel) {
      console.log(`❌ Hotel not found for deleting room`);
      return res.status(404).json({ message: "Hotel not found" });
    }

    hotel.rooms = hotel.rooms.filter((r) => String(r._id) !== String(req.params.roomId));
    await hotel.save();

    console.log(`✅ Room deleted from hotel: ${hotel.hotelName}`);
    res.json(hotel);
  } catch (e) {
    console.error("❌ Error in deleteRoom:", e);
    next(e);
  }
};