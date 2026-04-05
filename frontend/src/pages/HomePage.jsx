import React, { useEffect, useState, useRef } from "react";

export default function HomePage() {
  const [hotels, setHotels] = useState([]);
  const [vehicleCenters, setVehicleCenters] = useState([]);
  const [guides, setGuides] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Favorites state
  const [favorites, setFavorites] = useState({
    hotels: [],
    vehicleCenters: [],
    guides: [],
    rooms: [],
    vehicles: []
  });
  const [showFavorites, setShowFavorites] = useState(true);
  const favoritesRef = useRef(null);
  
  // Weather state
  const [weather, setWeather] = useState({
    temperature: null,
    condition: "",
    humidity: null,
    windSpeed: null,
    location: "Colombo",
    icon: "",
    loading: true
  });
  
  // Current time state
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Currency Converter State
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState("LKR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [convertedAmount, setConvertedAmount] = useState(null);
  const [exchangeRate, setExchangeRate] = useState(null);
  const [converting, setConverting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [showCurrencyConverter, setShowCurrencyConverter] = useState(true);
  const currencyConverterRef = useRef(null);
  
  // Feedback state
  const [publicFeedback, setPublicFeedback] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackStats, setFeedbackStats] = useState({
    total: 0,
    averageRating: 0,
    byProviderType: {
      hotel: 0,
      guide: 0,
      vehicleCenter: 0
    }
  });
  const feedbackSectionRef = useRef(null);
  
  // Popular currencies
  const currencies = [
    { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs." },
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
    { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
    { code: "SAR", name: "Saudi Riyal", symbol: "﷼" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
    { code: "MYR", name: "Malaysian Ringgit", symbol: "RM" },
    { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
    { code: "THB", name: "Thai Baht", symbol: "฿" },
    { code: "KRW", name: "South Korean Won", symbol: "₩" }
  ];
  
  // Filter states for Hotels
  const [hotelSearch, setHotelSearch] = useState("");
  const [hotelLocation, setHotelLocation] = useState("");
  const [hotelType, setHotelType] = useState("");
  const [hotelRating, setHotelRating] = useState("");
  
  // Filter states for Vehicle Centers
  const [centerSearch, setCenterSearch] = useState("");
  const [centerLocation, setCenterLocation] = useState("");
  const [centerType, setCenterType] = useState("");
  
  // Filter states for Guides
  const [guideSearch, setGuideSearch] = useState("");
  const [guideCity, setGuideCity] = useState("");
  const [guideLanguage, setGuideLanguage] = useState("");
  const [guideExperience, setGuideExperience] = useState("");
  
  // Filter states for Rooms
  const [roomSearch, setRoomSearch] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("");
  const [roomHotelFilter, setRoomHotelFilter] = useState("");
  const [roomPriceRange, setRoomPriceRange] = useState(50000);
  const [roomACFilter, setRoomACFilter] = useState("");
  
  // Filter states for Vehicles
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState("");
  const [vehicleTransmissionFilter, setVehicleTransmissionFilter] = useState("");
  const [vehiclePriceRange, setVehiclePriceRange] = useState(50000);
  const [vehicleFuelFilter, setVehicleFuelFilter] = useState("");
  
  // Filter options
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

  // Currency API Key
  const CURRENCY_API_KEY = "0552a369374cf9be4b22c397";

  // Get avatar URL from name
  const getAvatarUrl = (name) => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=0D47A1&color=fff&size=80&rounded=true&bold=true&length=2`;
  };

  // FETCH ONLY ADMIN-VERIFIED FEEDBACK
  const fetchPublicFeedback = async () => {
    try {
      setFeedbackLoading(true);
      const response = await fetch("http://localhost:5000/api/feedback/public/recent?limit=12");
      
      if (!response.ok) throw new Error("Failed to fetch feedback");
      
      const data = await response.json();
      
      let feedbackData = [];
      let stats = {
        total: 0,
        averageRating: 0,
        byProviderType: { hotel: 0, guide: 0, vehicleCenter: 0 }
      };
      
      if (data.success && data.feedback) {
        feedbackData = data.feedback;
        if (data.stats) {
          stats = data.stats;
        }
      } else if (Array.isArray(data)) {
        feedbackData = data;
      } else if (data.feedback && Array.isArray(data.feedback)) {
        feedbackData = data.feedback;
      } else {
        feedbackData = [];
      }
      
      setPublicFeedback(feedbackData);
      setFeedbackStats(stats);
      
      console.log(`Loaded ${feedbackData.length} verified feedback entries`);
    } catch (error) {
      console.error("Error fetching public feedback:", error);
      setPublicFeedback([]);
    } finally {
      setFeedbackLoading(false);
    }
  };

  // Fetch exchange rate
  const fetchExchangeRate = async () => {
    if (fromCurrency === toCurrency) {
      setExchangeRate(1);
      setConvertedAmount(amount);
      setLastUpdated(new Date());
      return;
    }

    setConverting(true);
    try {
      const response = await fetch(
        `https://v6.exchangerate-api.com/v6/${CURRENCY_API_KEY}/pair/${fromCurrency}/${toCurrency}/${amount}`
      );
      
      if (!response.ok) throw new Error("Failed to fetch exchange rate");
      
      const data = await response.json();
      setExchangeRate(data.conversion_rate);
      setConvertedAmount(data.conversion_result);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching exchange rate:", error);
      const mockRates = {
        "LKR-USD": 0.0033,
        "LKR-EUR": 0.0031,
        "LKR-GBP": 0.0027,
        "LKR-INR": 0.28,
        "USD-LKR": 303,
        "EUR-LKR": 326,
        "GBP-LKR": 380,
        "INR-LKR": 3.65
      };
      
      const rateKey = `${fromCurrency}-${toCurrency}`;
      const rate = mockRates[rateKey] || 1;
      setExchangeRate(rate);
      setConvertedAmount(amount * rate);
      setLastUpdated(new Date());
    } finally {
      setConverting(false);
    }
  };

  // Convert on amount or currency change
  useEffect(() => {
    if (fromCurrency && toCurrency && amount > 0) {
      const timer = setTimeout(() => {
        fetchExchangeRate();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [amount, fromCurrency, toCurrency]);

  // NOW call fetchPublicFeedback in useEffect
  useEffect(() => {
    fetchPublicFeedback();
  }, []);

  // Swap currencies
  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  // Format currency
  const formatCurrency = (value, currencyCode) => {
    const currency = currencies.find(c => c.code === currencyCode);
    return `${currency?.symbol || currencyCode} ${value?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Load favorites from localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem("bookingFavorites");
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  // Save favorites to localStorage
  const saveFavorites = (newFavorites) => {
    setFavorites(newFavorites);
    localStorage.setItem("bookingFavorites", JSON.stringify(newFavorites));
  };

  // Toggle favorite function
  const toggleFavorite = (type, item) => {
    const updatedFavorites = { ...favorites };
    const favoriteList = updatedFavorites[type];
    const exists = favoriteList.some(fav => fav._id === item._id);
    
    if (exists) {
      updatedFavorites[type] = favoriteList.filter(fav => fav._id !== item._id);
    } else {
      updatedFavorites[type] = [...favoriteList, item];
    }
    
    saveFavorites(updatedFavorites);
  };

  // Check if item is favorite
  const isFavorite = (type, itemId) => {
    return favorites[type]?.some(fav => fav._id === itemId) || false;
  };

  // Sri Lankan cities for weather
  const sriLankanCities = [
    "Colombo", "Kandy", "Galle", "Jaffna", "Negombo", 
    "Nuwara Eliya", "Batticaloa", "Trincomalee", "Anuradhapura", "Polonnaruwa"
  ];

  // Fetch weather data
  const fetchWeather = async (city = "Colombo") => {
    try {
      setWeather(prev => ({ ...prev, loading: true }));
      const API_KEY = "6aae341a30b37497f594bbe92276bf3b";
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city},LK&units=metric&appid=${API_KEY}`
      );
      
      if (!response.ok) throw new Error("Weather data not available");
      
      const data = await response.json();
      setWeather({
        temperature: Math.round(data.main.temp),
        condition: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6),
        location: city,
        icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
        loading: false
      });
    } catch (error) {
      console.error("Error fetching weather:", error);
      const mockWeatherData = {
        Colombo: { temp: 31, condition: "Partly Cloudy", humidity: 78, wind: 12, icon: "☁️" },
        Kandy: { temp: 28, condition: "Light Rain", humidity: 82, wind: 8, icon: "🌧️" },
        Galle: { temp: 30, condition: "Sunny", humidity: 75, wind: 15, icon: "☀️" },
        Jaffna: { temp: 32, condition: "Clear Sky", humidity: 70, wind: 18, icon: "☀️" },
        "Nuwara Eliya": { temp: 18, condition: "Foggy", humidity: 88, wind: 10, icon: "🌫️" },
        Negombo: { temp: 30, condition: "Partly Cloudy", humidity: 76, wind: 14, icon: "☁️" },
        Batticaloa: { temp: 31, condition: "Sunny", humidity: 72, wind: 16, icon: "☀️" },
        Trincomalee: { temp: 32, condition: "Clear Sky", humidity: 69, wind: 20, icon: "☀️" },
        Anuradhapura: { temp: 33, condition: "Sunny", humidity: 65, wind: 12, icon: "☀️" },
        Polonnaruwa: { temp: 32, condition: "Sunny", humidity: 67, wind: 11, icon: "☀️" }
      };
      
      const mockData = mockWeatherData[city] || mockWeatherData.Colombo;
      setWeather({
        temperature: mockData.temp,
        condition: mockData.condition,
        humidity: mockData.humidity,
        windSpeed: mockData.wind,
        location: city,
        icon: mockData.icon,
        loading: false
      });
    }
  };

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  // Fetch initial weather
  useEffect(() => {
    fetchWeather("Colombo");
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [hotelRes, centerRes, guideRes] = await Promise.all([
          fetch("http://localhost:5000/api/hotels/all"),
          fetch("http://localhost:5000/api/vehicle-centers/all"),
          fetch("http://localhost:5000/api/guides/all"),
        ]);

        if (!hotelRes.ok) throw new Error("Failed to fetch hotels");
        if (!centerRes.ok) throw new Error("Failed to fetch vehicle centers");
        if (!guideRes.ok) throw new Error("Failed to fetch guides");

        const hotelData = await hotelRes.json();
        const centerData = await centerRes.json();
        const guideData = await guideRes.json();

        const hotelList = Array.isArray(hotelData)
          ? hotelData
          : hotelData.data || hotelData.hotels || [];

        const centerList = Array.isArray(centerData)
          ? centerData
          : centerData.data || centerData.centers || [];

        const guideList = Array.isArray(guideData)
          ? guideData
          : guideData.data || guideData.guides || [];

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
      } catch (error) {
        console.error("Home page error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToFeedback = () => {
    if (feedbackSectionRef.current) {
      feedbackSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToFavorites = () => {
    setShowFavorites(true);
    setTimeout(() => {
      if (favoritesRef.current) {
        favoritesRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const scrollToCurrencyConverter = () => {
    setShowCurrencyConverter(true);
    setTimeout(() => {
      if (currencyConverterRef.current) {
        currencyConverterRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const getLanguagesArray = (languages) => {
    if (!languages) return [];
    if (Array.isArray(languages)) return languages;
    if (typeof languages === "string") return languages.split(",").map(l => l.trim());
    return [];
  };

  // Format time
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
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
    const priceMatch = room.pricePerNight <= roomPriceRange;
    const acMatch = !roomACFilter || room.acType === roomACFilter;
    return nameMatch && typeMatch && hotelMatch && priceMatch && acMatch;
  });

  const filteredVehicles = vehicles.filter(vehicle => {
    const nameMatch = vehicle.vehicleName?.toLowerCase().includes(vehicleSearch.toLowerCase()) || false;
    const typeMatch = !vehicleTypeFilter || vehicle.vehicleType === vehicleTypeFilter;
    const transMatch = !vehicleTransmissionFilter || vehicle.transmission === vehicleTransmissionFilter;
    const fuelMatch = !vehicleFuelFilter || vehicle.fuelType === vehicleFuelFilter;
    const priceMatch = vehicle.pricePerDay <= vehiclePriceRange;
    return nameMatch && typeMatch && transMatch && fuelMatch && priceMatch;
  });

  // Get favorite counts
  const getTotalFavorites = () => {
    return favorites.hotels.length + favorites.vehicleCenters.length + 
           favorites.guides.length + favorites.rooms.length + favorites.vehicles.length;
  };

  // Star rating component
  const StarRating = ({ rating }) => {
    return (
      <span style={{ color: "#f59e0b", fontSize: "14px", letterSpacing: "2px" }}>
        {"★".repeat(Math.floor(rating))}
        {rating % 1 !== 0 && "½"}
        {"☆".repeat(5 - Math.ceil(rating))}
      </span>
    );
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.container}>
          <div style={styles.headerTop}>
            <h1 style={styles.logo}>Booking SL</h1>

            <nav style={styles.mainNav}>
              <button style={styles.navBtn} onClick={() => scrollToSection("home")}>Home</button>
              <button style={styles.navBtn} onClick={() => scrollToSection("hotels")}>Hotels</button>
              <button style={styles.navBtn} onClick={() => scrollToSection("vehicle-centers")}>Vehicle Centers</button>
              <button style={styles.navBtn} onClick={() => scrollToSection("guides")}>Guides</button>
              <button style={styles.navBtn} onClick={() => scrollToFeedback()}> Customer Reviews</button>
              <button style={styles.navBtn} onClick={() => scrollToSection("about")}>About</button>
              <button style={styles.navBtn} onClick={() => scrollToSection("contact")}>Contact</button>
              <a href="/login" style={styles.loginBtn}>Login</a>
            </nav>
          </div>

          <div style={styles.subNav}>
            <button style={styles.subNavBtn} onClick={() => scrollToSection("hotel-rooms")}>Hotel Rooms</button>
            <button style={styles.subNavBtn} onClick={() => scrollToSection("vehicles")}>Vehicles</button>
            <button style={styles.subNavBtn} onClick={() => scrollToSection("guides")}>Guides</button>
            <button style={styles.subNavBtn} onClick={() => scrollToSection("basic-info")}>
              Basic Information in Sri Lanka
            </button>
            <button 
              style={{ ...styles.subNavBtn, ...styles.favoritesBtn }} 
              onClick={scrollToFavorites}
            >
               My Favorites ({getTotalFavorites()})
            </button>
            <button 
              style={{ ...styles.subNavBtn, ...styles.currencyBtn }} 
              onClick={scrollToCurrencyConverter}
            >
              Currency Converter
            </button>
          </div>
        </div>
      </header>

      <section id="home" style={styles.hero}>
        <div style={styles.container}>
          <div style={styles.heroGrid}>
            <div>
              <p style={styles.heroMini}>WELCOME TO BOOKING SL</p>
              <h2 style={styles.heroTitle}>
                Discover Hotels, Rooms, Vehicle Centers, Vehicles and Guides
              </h2>
              <p style={styles.heroText}>
                Explore registered hotels, book rooms, view vehicle centers,
                book vehicles and connect with trusted guides.
              </p>
              <div style={styles.heroButtons}>
                <a href="/login" style={styles.primaryBtn}>Get Started</a>
                <button style={styles.secondaryBtn} onClick={() => scrollToSection("hotels")}>Explore Now</button>
              </div>
            </div>

            <div style={styles.rightSideContainer}>
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
                alt="Travel"
                style={styles.heroImage}
              />
              
              <div style={styles.widgetsOverlay}>
                <div style={styles.clockSection}>
                  <div style={styles.timeDisplay}>
                    <span style={styles.timeIcon}>🕐</span>
                    <span style={styles.timeText}>{formatTime(currentTime)}</span>
                  </div>
                  <div style={styles.dateDisplay}>
                    {formatDate(currentTime)}
                  </div>
                  <div style={styles.timezone}>
                    Sri Lanka Time (UTC+5:30)
                  </div>
                </div>

                <div style={styles.weatherSection}>
                  <div style={styles.weatherHeader}>
                    <h3 style={styles.weatherTitle}>Weather in Sri Lanka</h3>
                    <select 
                      value={weather.location}
                      onChange={(e) => fetchWeather(e.target.value)}
                      style={styles.citySelect}
                    >
                      {sriLankanCities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  
                  {weather.loading ? (
                    <div style={styles.weatherLoading}>Loading weather...</div>
                  ) : (
                    <div style={styles.weatherContent}>
                      <div style={styles.weatherMain}>
                        <div style={styles.weatherIcon}>
                          {weather.icon.includes('http') ? (
                            <img src={weather.icon} alt={weather.condition} style={styles.weatherIconImg} />
                          ) : (
                            <span style={styles.weatherIconEmoji}>{weather.icon}</span>
                          )}
                        </div>
                        <div style={styles.weatherTemp}>
                          <span style={styles.tempValue}>{weather.temperature}</span>
                          <span style={styles.tempUnit}>°C</span>
                        </div>
                      </div>
                      
                      <div style={styles.weatherDetails}>
                        <div style={styles.weatherCondition}>
                          {weather.condition.charAt(0).toUpperCase() + weather.condition.slice(1)}
                        </div>
                        <div style={styles.weatherStats}>
                          <div style={styles.weatherStat}>
                            <span>💧</span>
                            <span>{weather.humidity}%</span>
                          </div>
                          <div style={styles.weatherStat}>
                            <span>🌬️</span>
                            <span>{weather.windSpeed} km/h</span>
                          </div>
                        </div>
                        <div style={styles.weatherLocation}>
                          📍 {weather.location}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="basic-info" style={styles.basicInfoSection}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitleCenter}>Basic Information in Sri Lanka</h2>
          <p style={styles.basicInfoText}>
            Watch this video to learn basic information about Sri Lanka, including culture,
            places, travel highlights, and useful details for tourists.
          </p>
          <div style={styles.videoWrapper}>
            <iframe
              width="100%"
              height="450"
              src="https://www.youtube.com/embed/cgTkGTzGqkU?si=BOOhnzJup2BGydJD" 
              title="YouTube video player" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              style={styles.videoIframe}
            ></iframe>
          </div>
        </div>
      </section>

      {/* Hotels Section */}
      <Section
        id="hotels"
        title="Registered Hotels"
        items={filteredHotels}
        loading={loading}
        showFilter={true}
        filterPlaceholder="Search hotels..."
        filterValue={hotelSearch}
        onFilterChange={setHotelSearch}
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
          <Card
            image={getImageUrl(hotel.profilePicUrl, "hotel")}
            title={hotel.hotelName || "Hotel"}
            lines={[
              `📍 ${getLocationText(hotel.location)}`,
              `🏨 ${safeText(hotel.hotelType, "Hotel")}`,
              `⭐ ${safeText(hotel.starRating, "N/A")} Stars`,
            ]}
            buttonText="View Hotel"
            buttonHref={`/hotel-tourist/${hotel._id}`}
            isFavorite={isFavorite('hotels', hotel._id)}
            onFavoriteToggle={() => toggleFavorite('hotels', hotel)}
            showFavorite={true}
          />
        )}
      />

      {/* Vehicle Centers Section */}
      <Section
        id="vehicle-centers"
        title="Vehicle Rental Centers"
        items={filteredCenters}
        loading={loading}
        showFilter={true}
        filterPlaceholder="Search centers..."
        filterValue={centerSearch}
        onFilterChange={setCenterSearch}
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
          <Card
            image={getImageUrl(center.profilePicUrl, "center")}
            title={center.centerName || "Vehicle Center"}
            lines={[
              `📍 ${getLocationText(center.location)}`,
              `🚗 ${safeText(center.centerType, "Center")}`,
              `📞 ${safeText(center.contactNumber, "N/A")}`,
            ]}
            buttonText="View Center"
            buttonHref={`/vehicle-center/${center._id}`}
            isFavorite={isFavorite('vehicleCenters', center._id)}
            onFavoriteToggle={() => toggleFavorite('vehicleCenters', center)}
            showFavorite={true}
          />
        )}
      />

      {/* Guides Section */}
      <Section
        id="guides"
        title="Our Guides"
        items={filteredGuides}
        loading={loading}
        showFilter={true}
        filterPlaceholder="Search guides..."
        filterValue={guideSearch}
        onFilterChange={setGuideSearch}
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
          <Card
            image={getImageUrl(guide.profilePicUrl, "guide")}
            title={guide.displayName || "Guide"}
            lines={[
              `📍 ${safeText(guide.city, "N/A")}`,
              `🗣️ ${getLanguagesText(guide.languages)}`,
              `📅 ${safeText(guide.experienceYears, 0)} years exp`,
            ]}
            buttonText="Book Guide"
            buttonHref={`/book-guide/${guide._id}`}
            isFavorite={isFavorite('guides', guide._id)}
            onFavoriteToggle={() => toggleFavorite('guides', guide)}
            showFavorite={true}
          />
        )}
      />

      {/* Hotel Rooms Section */}
      <Section
        id="hotel-rooms"
        title="Hotel Rooms"
        items={filteredRooms}
        loading={loading}
        showFilter={true}
        filterPlaceholder="Search rooms..."
        filterValue={roomSearch}
        onFilterChange={setRoomSearch}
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
          setRoomPriceRange(50000);
          setRoomACFilter("");
        }}
        renderCard={(room) => (
          <Card
            image={getRoomImageUrl(room)}
            title={room.roomType || "Room"}
            lines={[
              `🏨 ${safeText(room.hotelName, "Hotel")}`,
              `❄️ ${safeText(room.acType, "N/A")}`,
              `💰 Rs. ${safeText(room.pricePerNight, 0)}`,
              `👥 Max ${safeText(room.maxGuests, 0)} guests`,
            ]}
            buttonText="Book Now"
            buttonHref={`/booking/${room.hotelId}?room=${room._id}`}
            isFavorite={isFavorite('rooms', room._id)}
            onFavoriteToggle={() => toggleFavorite('rooms', room)}
            showFavorite={true}
          />
        )}
      />

      {/* Vehicles Section */}
      <Section
        id="vehicles"
        title="Vehicles"
        items={filteredVehicles}
        loading={loading}
        showFilter={true}
        filterPlaceholder="Search vehicles..."
        filterValue={vehicleSearch}
        onFilterChange={setVehicleSearch}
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
          setVehiclePriceRange(50000);
          setVehicleFuelFilter("");
        }}
        renderCard={(vehicle) => (
          <Card
            image={getVehicleImageUrl(vehicle)}
            title={vehicle.vehicleName || "Vehicle"}
            lines={[
              `🏢 ${safeText(vehicle.centerName, "Center")}`,
              `🚙 ${safeText(vehicle.vehicleType, "Vehicle")}`,
              `⚙️ ${safeText(vehicle.transmission, "N/A")}`,
              `💰 Rs. ${safeText(vehicle.pricePerDay, 0)}/day`,
            ]}
            buttonText="Book Now"
            buttonHref={`/vehicle-booking/${vehicle.centerId}/${vehicle._id}`}
            isFavorite={isFavorite('vehicles', vehicle._id)}
            onFavoriteToggle={() => toggleFavorite('vehicles', vehicle)}
            showFavorite={true}
          />
        )}
      />

      {/* FEEDBACK SECTION - With Tourist Profile Pictures */}
      <section ref={feedbackSectionRef} style={styles.feedbackSection}>
        <div style={styles.container}>
          <div style={styles.feedbackHeader}>
            <h2 style={styles.sectionTitleCenter}>⭐ Customer Reviews & Feedback</h2>
            <p style={styles.feedbackSubtitle}>
              What our travelers say about their experiences with our verified service providers
            </p>
            {feedbackStats.total > 0 && (
              <div style={styles.feedbackStatsContainer}>
                <div style={styles.statCard}>
                  <span style={styles.statValue}>{feedbackStats.total}</span>
                  <span style={styles.statLabel}>Total Reviews</span>
                </div>
                <div style={styles.statCard}>
                  <span style={styles.statValue}>{feedbackStats.averageRating.toFixed(1)}</span>
                  <span style={styles.statLabel}>Average Rating</span>
                  <StarRating rating={feedbackStats.averageRating} />
                </div>
                <div style={styles.statCard}>
                  <span style={styles.statValue}>{feedbackStats.byProviderType.hotel}</span>
                  <span style={styles.statLabel}>Hotel Reviews</span>
                </div>
                <div style={styles.statCard}>
                  <span style={styles.statValue}>{feedbackStats.byProviderType.guide}</span>
                  <span style={styles.statLabel}>Guide Reviews</span>
                </div>
                <div style={styles.statCard}>
                  <span style={styles.statValue}>{feedbackStats.byProviderType.vehicleCenter}</span>
                  <span style={styles.statLabel}>Vehicle Reviews</span>
                </div>
              </div>
            )}
          </div>

          {feedbackLoading ? (
            <div style={styles.message}>Loading verified reviews...</div>
          ) : publicFeedback.length === 0 ? (
            <div style={styles.message}>
              <p>No verified reviews yet.</p>
              <p style={{ fontSize: "13px", marginTop: "8px" }}>
                Be the first to leave a review after your booking!
              </p>
            </div>
          ) : (
            <div style={styles.feedbackGrid}>
              {publicFeedback.map((review, index) => {
                // Get avatar URL from tourist name
                const avatarUrl = getAvatarUrl(review.touristName);
                
                return (
                  <div key={review._id || index} style={styles.feedbackCard}>
                    <div style={styles.feedbackCardHeader}>
                      <div style={styles.feedbackProvider}>
                        <span style={styles.providerIcon}>
                          {review.providerType === 'hotel' ? '🏨' : 
                           review.providerType === 'guide' ? '👨‍🏫' : '🚗'}
                        </span>
                        <span style={styles.providerName}>{review.providerName}</span>
                      </div>
                      <div style={styles.feedbackRating}>
                        <StarRating rating={review.rating} />
                        <span style={styles.ratingValue}>{review.rating}.0</span>
                      </div>
                    </div>
                    
                    <h3 style={styles.feedbackTitle}>"{review.title}"</h3>
                    <p style={styles.feedbackComment}>{review.comment}</p>
                    
                    <div style={styles.feedbackFooter}>
                      {/* Tourist info with profile picture avatar */}
                      <div style={styles.touristInfo}>
                        <img 
                          src={avatarUrl}
                          alt={review.touristName}
                          style={styles.touristAvatar}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = getAvatarUrl('User');
                          }}
                        />
                        <div style={styles.touristDetails}>
                          <span style={styles.customerName}>{review.touristName}</span>
                          <span style={styles.reviewDate}>
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      {review.adminResponse && (
                        <div style={styles.adminResponse}>
                          <span style={styles.adminIcon}>👨‍💼 Admin:</span>
                          <span style={styles.adminText}>{review.adminResponse}</span>
                        </div>
                      )}
                      <div style={styles.verifiedBadge}>
                        ✓ Verified Review
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Currency Converter Section */}
      {showCurrencyConverter && (
        <section ref={currencyConverterRef} style={styles.currencyConverterSection}>
          <div style={styles.container}>
            <h2 style={styles.sectionTitleCenter}>💱 Currency Converter</h2>
            <p style={styles.converterSubtitle}>Convert LKR to any major currency in real-time</p>
            <div style={styles.converterContainer}>
              <div style={styles.converterBox}>
                <div style={styles.converterRow}>
                  <div style={styles.converterInputGroup}>
                    <label style={styles.converterLabel}>Amount</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="any"
                      style={styles.converterInput}
                    />
                  </div>
                  
                  <div style={styles.converterInputGroup}>
                    <label style={styles.converterLabel}>From</label>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
                      style={styles.converterSelect}
                    >
                      {currencies.map(curr => (
                        <option key={curr.code} value={curr.code}>
                          {curr.code} - {curr.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button onClick={swapCurrencies} style={styles.swapBtn}>
                    ⇄
                  </button>

                  <div style={styles.converterInputGroup}>
                    <label style={styles.converterLabel}>To</label>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      style={styles.converterSelect}
                    >
                      {currencies.map(curr => (
                        <option key={curr.code} value={curr.code}>
                          {curr.code} - {curr.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={styles.converterResult}>
                  {converting ? (
                    <div style={styles.convertingLoader}>
                      <div style={styles.spinner}></div>
                      <span>Converting...</span>
                    </div>
                  ) : (
                    <>
                      <div style={styles.resultAmount}>
                        {formatCurrency(amount, fromCurrency)} = 
                        <span style={styles.resultValue}> {formatCurrency(convertedAmount, toCurrency)}</span>
                      </div>
                      {exchangeRate && (
                        <div style={styles.exchangeRateInfo}>
                          1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                        </div>
                      )}
                      {lastUpdated && (
                        <div style={styles.lastUpdated}>
                          Last updated: {lastUpdated.toLocaleTimeString()}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Favorites Section */}
      {showFavorites && (
        <section ref={favoritesRef} style={styles.favoritesSection}>
          <div style={styles.container}>
            <h2 style={styles.sectionTitleCenter}>My Favorites ❤️</h2>
            <div style={styles.favoritesTabs}>
              {['hotels', 'vehicleCenters', 'guides', 'rooms', 'vehicles'].map(type => (
                favorites[type].length > 0 && (
                  <div key={type} style={styles.favoriteCategory}>
                    <h3 style={styles.categoryTitle}>
                      {type === 'hotels' ? '🏨 Hotels' : 
                       type === 'vehicleCenters' ? '🚗 Vehicle Centers' :
                       type === 'guides' ? '👨‍🏫 Guides' :
                       type === 'rooms' ? '🛏️ Rooms' : '🚙 Vehicles'} 
                      ({favorites[type].length})
                    </h3>
                    <div style={styles.cardGrid}>
                      {favorites[type].slice(0, 5).map((item, index) => (
                        <div key={item._id || index}>
                          {type === 'hotels' && (
                            <Card
                              image={getImageUrl(item.profilePicUrl, "hotel")}
                              title={item.hotelName || "Hotel"}
                              lines={[
                                `📍 ${getLocationText(item.location)}`,
                                `🏨 ${safeText(item.hotelType, "Hotel")}`,
                                `⭐ ${safeText(item.starRating, "N/A")} Stars`,
                              ]}
                              buttonText="View Hotel"
                              buttonHref={`/hotel-tourist/${item._id}`}
                              showFavorite={false}
                            />
                          )}
                          {type === 'vehicleCenters' && (
                            <Card
                              image={getImageUrl(item.profilePicUrl, "center")}
                              title={item.centerName || "Vehicle Center"}
                              lines={[
                                `📍 ${getLocationText(item.location)}`,
                                `🚗 ${safeText(item.centerType, "Center")}`,
                                `📞 ${safeText(item.contactNumber, "N/A")}`,
                              ]}
                              buttonText="View Center"
                              buttonHref={`/vehicle-center/${item._id}`}
                              showFavorite={false}
                            />
                          )}
                          {type === 'guides' && (
                            <Card
                              image={getImageUrl(item.profilePicUrl, "guide")}
                              title={item.displayName || "Guide"}
                              lines={[
                                `📍 ${safeText(item.city, "N/A")}`,
                                `🗣️ ${getLanguagesText(item.languages)}`,
                                `📅 ${safeText(item.experienceYears, 0)} years exp`,
                              ]}
                              buttonText="Book Guide"
                              buttonHref={`/book-guide/${item._id}`}
                              showFavorite={false}
                            />
                          )}
                          {type === 'rooms' && (
                            <Card
                              image={getRoomImageUrl(item)}
                              title={item.roomType || "Room"}
                              lines={[
                                `🏨 ${safeText(item.hotelName, "Hotel")}`,
                                `❄️ ${safeText(item.acType, "N/A")}`,
                                `💰 Rs. ${safeText(item.pricePerNight, 0)}`,
                                `👥 Max ${safeText(item.maxGuests, 0)} guests`,
                              ]}
                              buttonText="Book Now"
                              buttonHref={`/booking/${item.hotelId}?room=${item._id}`}
                              showFavorite={false}
                            />
                          )}
                          {type === 'vehicles' && (
                            <Card
                              image={getVehicleImageUrl(item)}
                              title={item.vehicleName || "Vehicle"}
                              lines={[
                                `🏢 ${safeText(item.centerName, "Center")}`,
                                `🚙 ${safeText(item.vehicleType, "Vehicle")}`,
                                `⚙️ ${safeText(item.transmission, "N/A")}`,
                                `💰 Rs. ${safeText(item.pricePerDay, 0)}/day`,
                              ]}
                              buttonText="Book Now"
                              buttonHref={`/vehicle-booking/${item.centerId}/${item._id}`}
                              showFavorite={false}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    {favorites[type].length > 5 && (
                      <div style={styles.viewMoreBtn}>
                        <button style={styles.viewAllBtn}>View All {favorites[type].length} Items</button>
                      </div>
                    )}
                  </div>
                )
              ))}
              {getTotalFavorites() === 0 && (
                <p style={styles.noFavorites}>No favorites yet. Click the ❤️ button on any card to add to favorites!</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section id="about" style={styles.sectionWhite}>
        <div style={styles.container}>
          <div style={styles.infoGrid}>
            <div>
              <h2 style={styles.sectionTitle}>About Us</h2>
              <p style={styles.aboutText}>
                Booking.Sudern helps travelers explore hotels, rooms, vehicles and guides
                using live database data. We provide a seamless booking experience for all your travel needs.
              </p>
            </div>
            <div>
              <h2 style={styles.sectionTitle}>Contact</h2>
              <p style={styles.aboutText}>📞 Phone: +94 77 123 4567</p>
              <p style={styles.aboutText}>✉️ Email: info@bookingsudern.com</p>
              <p style={styles.aboutText}>📍 Address: Colombo, Sri Lanka</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Section component
function Section({ 
  id, 
  title, 
  items, 
  loading, 
  renderCard,
  showFilter = false,
  filterPlaceholder = "Search...",
  filterValue = "",
  onFilterChange,
  filters = [],
  priceRange = null,
  onPriceRangeChange = null,
  maxPrice = 50000,
  onClearFilters
}) {
  const [showFilters, setShowFilters] = useState(false);

  if (loading) {
    return (
      <section id={id} style={styles.sectionWhite}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitleCenter}>{title}</h2>
          <p style={styles.message}>Loading...</p>
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) {
    return (
      <section id={id} style={styles.sectionWhite}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitleCenter}>{title}</h2>
          <p style={styles.message}>No data available</p>
        </div>
      </section>
    );
  }

  return (
    <section id={id} style={styles.sectionWhite}>
      <div style={styles.container}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitleCenter}>{title}</h2>
          {showFilter && (
            <button 
              style={styles.filterToggleBtn}
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? "Hide Filters ▲" : "Show Filters ▼"}
            </button>
          )}
        </div>

        {showFilter && showFilters && (
          <div style={styles.filterContainer}>
            <div style={styles.searchBox}>
              <input
                type="text"
                placeholder={filterPlaceholder}
                value={filterValue}
                onChange={(e) => onFilterChange(e.target.value)}
                style={styles.searchInput}
              />
              <span style={styles.searchIcon}>🔍</span>
            </div>

            {filters.map((filter, idx) => (
              <div style={styles.filterSelect} key={idx}>
                <select
                  value={filter.value}
                  onChange={(e) => filter.onChange(e.target.value)}
                  style={styles.selectInput}
                >
                  <option value="">All {filter.label}</option>
                  {filter.options.map(opt => (
                    <option key={opt} value={opt}>
                      {filter.isRating ? `${opt} Star${opt > 1 ? 's' : ''} & Up` : opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            {priceRange !== null && (
              <div style={styles.filterSelect}>
                <select
                  value={priceRange}
                  onChange={(e) => onPriceRangeChange(parseInt(e.target.value))}
                  style={styles.selectInput}
                >
                  <option value={maxPrice}>Any Price</option>
                  <option value={1000}>Up to Rs. 1,000</option>
                  <option value={5000}>Up to Rs. 5,000</option>
                  <option value={10000}>Up to Rs. 10,000</option>
                  <option value={20000}>Up to Rs. 20,000</option>
                  <option value={maxPrice}>Up to Rs. {maxPrice.toLocaleString()}</option>
                </select>
              </div>
            )}

            <button 
              style={styles.clearBtn}
              onClick={onClearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

        <div style={styles.cardGrid}>
          {items.slice(0, 10).map((item, index) => (
            <div key={item._id || index}>{renderCard(item)}</div>
          ))}
        </div>
        {items.length > 10 && (
          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <a href={`/${id}`} style={styles.viewAllBtn}>View All {title}</a>
          </div>
        )}
      </div>
    </section>
  );
}

// Card component
function Card({ image, title, lines, buttonText, buttonHref, isFavorite, onFavoriteToggle, showFavorite = true }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      style={styles.card}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={styles.cardImageContainer}>
        <img
          src={image}
          alt={title}
          style={{
            ...styles.cardImage,
            transform: hover ? "scale(1.05)" : "scale(1)",
          }}
        />
        {showFavorite && (
          <button
            style={{
              ...styles.favoriteButton,
              backgroundColor: isFavorite ? "#ff4757" : "rgba(255, 255, 255, 0.9)",
              color: isFavorite ? "white" : "#ff4757",
            }}
            onClick={(e) => {
              e.preventDefault();
              onFavoriteToggle();
            }}
          >
            {isFavorite ? "❤️" : "🤍"}
          </button>
        )}
      </div>
      <div style={styles.cardBody}>
        <h3 style={styles.cardTitle}>{title}</h3>
        {lines.map((line, index) => (
          <p key={index} style={styles.cardText}>{line}</p>
        ))}
        <a href={buttonHref} style={styles.cardButton}>
          {buttonText}
        </a>
      </div>
    </div>
  );
}

// Helper functions
function safeText(value, fallback = "Not available") {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "object") return fallback;
  return value;
}

function getLocationText(location) {
  if (!location) return "No location";
  if (typeof location === "string") return location;
  if (typeof location === "object") {
    return location.fullAddress || location.city || location.country || "No location";
  }
  return "No location";
}

function getLanguagesText(languages) {
  if (Array.isArray(languages)) return languages.join(", ");
  if (typeof languages === "string") return languages;
  return "English / Sinhala";
}

function getLanguagesArray(languages) {
  if (!languages) return [];
  if (Array.isArray(languages)) return languages;
  if (typeof languages === "string") return languages.split(",").map(l => l.trim());
  return [];
}

function getImageUrl(path, type) {
  if (typeof path === "string" && path.trim() !== "") {
    return path.startsWith("http") ? path : `http://localhost:5000${path}`;
  }

  if (type === "guide") {
    return "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80";
  }

  if (type === "center") {
    return "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80";
  }

  return "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80";
}

function getRoomImageUrl(room) {
  if (Array.isArray(room?.images) && room.images.length > 0) {
    const first = room.images[0];
    return typeof first === "string" && first.startsWith("http")
      ? first
      : `http://localhost:5000${first}`;
  }

  return "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80";
}

function getVehicleImageUrl(vehicle) {
  if (Array.isArray(vehicle?.images) && vehicle.images.length > 0) {
    const first = vehicle.images[0];
    return typeof first === "string" && first.startsWith("http")
      ? first
      : `http://localhost:5000${first}`;
  }

  if (vehicle?.centerProfilePicUrl) {
    return vehicle.centerProfilePicUrl.startsWith("http")
      ? vehicle.centerProfilePicUrl
      : `http://localhost:5000${vehicle.centerProfilePicUrl}`;
  }

  return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
}

// Styles
const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f5f5f5",
    color: "#1e293b",
    minHeight: "100vh",
  },

  header: {
    position: "sticky",
    top: 0,
    zIndex: 1000,
    backgroundColor: "#ffffff",
    borderBottom: "1px solid rgba(13,71,161,0.18)",
  },

  container: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "0 24px",
  },

  headerTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    padding: "16px 0 12px 0",
  },

  logo: {
    color: "#0D47A1",
    fontSize: "28px",
    margin: 0,
    fontWeight: "700",
  },

  mainNav: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    alignItems: "center",
  },

  navBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#1f2937",
    fontSize: "14px",
    fontWeight: "600",
    padding: "8px 12px",
    borderRadius: "8px",
    transition: "background 0.2s",
    ":hover": {
      backgroundColor: "#f0f0f0",
    },
  },

  loginBtn: {
    textDecoration: "none",
    backgroundColor: "#0D47A1",
    color: "#fff",
    padding: "8px 20px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "14px",
    transition: "background 0.2s",
  },

  subNav: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
    borderTop: "1px solid rgba(13,71,161,0.18)",
    padding: "12px 0",
    alignItems: "center",
  },

  subNavBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#0D47A1",
    fontSize: "13px",
    fontWeight: "600",
    padding: "6px 12px",
    borderRadius: "6px",
    transition: "all 0.2s",
  },

  favoritesBtn: {
    backgroundColor: "#ffffff",
    color: "#0D47A1",
    borderRadius: "20px",
    padding: "6px 16px",
  },

  currencyBtn: {
    backgroundColor: "#ffffff",
    color: "#0D47A1",
    borderRadius: "20px",
    padding: "6px 16px",
  },

  hero: {
    backgroundColor: "#0D47A1",
    color: "#fff",
    padding: "60px 0",
  },

  heroGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "40px",
    alignItems: "center",
  },

  heroMini: {
    fontSize: "12px",
    letterSpacing: "2px",
    fontWeight: "700",
    opacity: 0.9,
  },

  heroTitle: {
    fontSize: "40px",
    lineHeight: 1.2,
    margin: "16px 0 20px 0",
    fontWeight: "700",
  },

  heroText: {
    fontSize: "16px",
    lineHeight: 1.6,
    opacity: 0.95,
    marginBottom: "24px",
  },

  heroButtons: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },

  primaryBtn: {
    textDecoration: "none",
    backgroundColor: "#ffffff",
    color: "#0D47A1",
    padding: "12px 28px",
    borderRadius: "8px",
    fontWeight: "700",
    fontSize: "14px",
    transition: "transform 0.2s",
  },

  secondaryBtn: {
    backgroundColor: "transparent",
    color: "#ffffff",
    border: "1px solid #ffffff",
    padding: "12px 28px",
    borderRadius: "8px",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    transition: "background 0.2s",
  },

  rightSideContainer: {
    position: "relative",
    width: "100%",
  },

  heroImage: {
    width: "100%",
    height: "400px",
    objectFit: "cover",
    borderRadius: "8px",
  },

  widgetsOverlay: {
    position: "absolute",
    bottom: "20px",
    left: "20px",
    right: "20px",
    display: "flex",
    gap: "15px",
    flexWrap: "wrap",
  },

  clockSection: {
    flex: "1",
    minWidth: "180px",
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    backdropFilter: "blur(10px)",
    borderRadius: "12px",
    padding: "12px 16px",
    textAlign: "center",
    border: "1px solid rgba(255, 255, 255, 0.2)",
  },

  timeDisplay: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    marginBottom: "6px",
  },

  timeIcon: {
    fontSize: "24px",
  },

  timeText: {
    fontSize: "28px",
    fontWeight: "700",
    fontFamily: "monospace",
  },

  dateDisplay: {
    fontSize: "12px",
    opacity: 0.9,
    marginBottom: "4px",
  },

  timezone: {
    fontSize: "10px",
    opacity: 0.7,
  },

  weatherSection: {
    flex: "2",
    minWidth: "220px",
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    backdropFilter: "blur(10px)",
    borderRadius: "12px",
    padding: "12px 16px",
    border: "1px solid rgba(255, 255, 255, 0.2)",
  },

  weatherHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
    flexWrap: "wrap",
    gap: "8px",
  },

  weatherTitle: {
    fontSize: "14px",
    fontWeight: "600",
    margin: 0,
  },

  citySelect: {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    color: "#0a0a0a",
    cursor: "pointer",
    fontSize: "11px",
    outline: "none",
  },

  weatherLoading: {
    textAlign: "center",
    padding: "12px",
    opacity: 0.7,
    fontSize: "12px",
  },

  weatherContent: {
    display: "flex",
    gap: "15px",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  weatherMain: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  weatherIcon: {
    width: "50px",
    height: "50px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  weatherIconImg: {
    width: "100%",
    height: "100%",
  },

  weatherIconEmoji: {
    fontSize: "40px",
  },

  weatherTemp: {
    fontSize: "28px",
    fontWeight: "700",
  },

  tempValue: {
    fontSize: "32px",
  },

  tempUnit: {
    fontSize: "18px",
    marginLeft: "2px",
  },

  weatherDetails: {
    flex: 1,
  },

  weatherCondition: {
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "6px",
    textTransform: "capitalize",
  },

  weatherStats: {
    display: "flex",
    gap: "12px",
    marginBottom: "6px",
  },

  weatherStat: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "11px",
  },

  weatherLocation: {
    fontSize: "10px",
    opacity: 0.8,
  },

  // Currency Converter Styles
  currencyConverterSection: {
    backgroundColor: "#f9f9f9",
    padding: "48px 0",
    borderBottom: "2px solid #2ecc71",
  },

  converterSubtitle: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "32px",
  },

  converterContainer: {
    maxWidth: "700px",
    margin: "0 auto",
  },

  converterBox: {
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    padding: "32px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
    border: "1px solid #e0e0e0",
  },

  converterRow: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
    alignItems: "flex-end",
  },

  converterInputGroup: {
    flex: "1",
    minWidth: "150px",
  },

  converterLabel: {
    display: "block",
    fontSize: "12px",
    fontWeight: "600",
    color: "#0D47A1",
    marginBottom: "8px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  converterInput: {
    width: "100%",
    padding: "12px 16px",
    border: "2px solid #e0e0e0",
    borderRadius: "12px",
    fontSize: "16px",
    outline: "none",
    transition: "border-color 0.2s",
    "&:focus": {
      borderColor: "#0D47A1",
    },
  },

  converterSelect: {
    width: "100%",
    padding: "12px 16px",
    border: "2px solid #e0e0e0",
    borderRadius: "12px",
    fontSize: "14px",
    backgroundColor: "white",
    cursor: "pointer",
    outline: "none",
    transition: "border-color 0.2s",
    "&:focus": {
      borderColor: "#0D47A1",
    },
  },

  swapBtn: {
    padding: "12px 20px",
    backgroundColor: "#0D47A1",
    color: "white",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontSize: "20px",
    fontWeight: "bold",
    transition: "background 0.2s",
    height: "48px",
    "&:hover": {
      backgroundColor: "#08306b",
    },
  },

  converterResult: {
    marginTop: "32px",
    padding: "24px",
    backgroundColor: "#f8f9fa",
    borderRadius: "16px",
    textAlign: "center",
  },

  resultAmount: {
    fontSize: "28px",
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: "16px",
  },

  resultValue: {
    color: "#0D47A1",
    fontSize: "32px",
    fontWeight: "700",
  },

  exchangeRateInfo: {
    fontSize: "14px",
    color: "#64748b",
    marginBottom: "8px",
  },

  lastUpdated: {
    fontSize: "11px",
    color: "#94a3b8",
  },

  convertingLoader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    padding: "20px",
    color: "#64748b",
    fontSize: "14px",
  },

  spinner: {
    width: "20px",
    height: "20px",
    border: "2px solid #e0e0e0",
    borderTop: "2px solid #0D47A1",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  basicInfoSection: {
    padding: "70px 20px",
    background: "linear-gradient(135deg, #f8fbff 0%, #eef6ff 100%)",
  },

  basicInfoText: {
    textAlign: "center",
    maxWidth: "800px",
    margin: "0 auto 30px auto",
    fontSize: "16px",
    lineHeight: "1.8",
    color: "#334155",
  },

  videoWrapper: {
    maxWidth: "900px",
    margin: "0 auto",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
    backgroundColor: "#ffffff",
  },

  videoIframe: {
    display: "block",
    width: "100%",
    minHeight: "450px",
    border: "none",
  },

  favoritesSection: {
    backgroundColor: "#f9f9f9",
    padding: "48px 0",
    borderBottom: "2px solid #0D47A1",
  },

  favoritesTabs: {
    marginTop: "20px",
  },

  favoriteCategory: {
    marginBottom: "40px",
  },

  categoryTitle: {
    color: "#0D47A1",
    fontSize: "20px",
    marginBottom: "20px",
    paddingBottom: "10px",
    borderBottom: "2px solid #0D47A1",
  },

  noFavorites: {
    textAlign: "center",
    color: "#666",
    padding: "40px",
    fontSize: "16px",
  },

  viewMoreBtn: {
    textAlign: "center",
    marginTop: "20px",
  },

  sectionWhite: {
    backgroundColor: "#ffffff",
    padding: "48px 0",
    borderBottom: "1px solid rgba(13,71,161,0.08)",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: "16px",
  },

  sectionTitle: {
    color: "#0D47A1",
    fontSize: "28px",
    marginBottom: "16px",
    fontWeight: "700",
  },

  sectionTitleCenter: {
    color: "#0D47A1",
    fontSize: "28px",
    textAlign: "center",
    margin: "0 0 32px 0",
    fontWeight: "700",
  },

  filterToggleBtn: {
    backgroundColor: "#0D47A1",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    transition: "background 0.2s",
  },

  filterContainer: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "32px",
    padding: "16px",
    backgroundColor: "#f8f9fa",
    borderRadius: "12px",
  },

  searchBox: {
    position: "relative",
    flex: "1",
    minWidth: "200px",
  },

  searchInput: {
    width: "100%",
    padding: "10px 12px 10px 36px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
  },

  searchIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#888",
  },

  filterSelect: {
    minWidth: "150px",
  },

  selectInput: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    backgroundColor: "white",
    cursor: "pointer",
    outline: "none",
  },

  clearBtn: {
    padding: "10px 20px",
    backgroundColor: "#f0f0f0",
    border: "1px solid #ddd",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    color: "#666",
    transition: "all 0.2s",
  },

  viewAllBtn: {
    display: "inline-block",
    padding: "10px 24px",
    backgroundColor: "#0D47A1",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    transition: "background 0.2s",
  },

  message: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
    padding: "40px",
  },

  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: "16px",
  },

  card: {
    backgroundColor: "#fff",
    border: "1px solid rgba(13,71,161,0.18)",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "none",
    height: "100%",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },

  cardImageContainer: {
    position: "relative",
    overflow: "hidden",
  },

  cardImage: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
    transition: "transform 0.3s ease",
  },

  favoriteButton: {
    position: "absolute",
    top: "10px",
    right: "10px",
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    transition: "all 0.2s",
    boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
    zIndex: 10,
  },

  cardBody: {
    padding: "12px",
  },

  cardTitle: {
    color: "#0D47A1",
    fontSize: "14px",
    margin: "0 0 8px 0",
    fontWeight: "700",
    lineHeight: 1.3,
  },

  cardText: {
    color: "#475569",
    fontSize: "11px",
    lineHeight: 1.4,
    margin: "0 0 4px 0",
  },

  cardButton: {
    display: "block",
    marginTop: "10px",
    textAlign: "center",
    textDecoration: "none",
    backgroundColor: "#0D47A1",
    color: "#fff",
    padding: "8px 12px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    transition: "background 0.2s",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "40px",
  },

  aboutText: {
    color: "#475569",
    fontSize: "15px",
    lineHeight: 1.6,
    marginBottom: "12px",
  },

  // Feedback Section Styles with Tourist Profile Pictures
  feedbackSection: {
    backgroundColor: "#f0f7ff",
    padding: "60px 0",
    borderTop: "1px solid rgba(13,71,161,0.1)",
    borderBottom: "1px solid rgba(13,71,161,0.1)",
  },

  feedbackHeader: {
    textAlign: "center",
    marginBottom: "40px",
  },

  feedbackSubtitle: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
    maxWidth: "600px",
    margin: "0 auto",
  },

  feedbackStatsContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "24px",
    marginTop: "24px",
    flexWrap: "wrap",
  },

  statCard: {
    backgroundColor: "#ffffff",
    padding: "16px 24px",
    borderRadius: "12px",
    textAlign: "center",
    minWidth: "100px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },

  statValue: {
    display: "block",
    fontSize: "28px",
    fontWeight: "700",
    color: "#0D47A1",
  },

  statLabel: {
    display: "block",
    fontSize: "12px",
    color: "#64748b",
    marginTop: "4px",
  },

  feedbackGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "24px",
  },

  feedbackCard: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    border: "1px solid rgba(13,71,161,0.1)",
    ":hover": {
      transform: "translateY(-4px)",
      boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    },
  },

  feedbackCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "8px",
  },

  feedbackProvider: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#E3F2FD",
    padding: "4px 12px",
    borderRadius: "20px",
  },

  providerIcon: {
    fontSize: "16px",
  },

  providerName: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#0D47A1",
  },

  feedbackRating: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: "#fff3e0",
    padding: "4px 12px",
    borderRadius: "20px",
  },

  ratingValue: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#f59e0b",
  },

  feedbackTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#1e293b",
    margin: "12px 0",
    lineHeight: 1.4,
  },

  feedbackComment: {
    fontSize: "14px",
    color: "#475569",
    lineHeight: 1.6,
    marginBottom: "20px",
  },

  feedbackFooter: {
    borderTop: "1px solid #e2e8f0",
    paddingTop: "16px",
  },

  // New styles for tourist profile pictures
  touristInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
    padding: "8px 0",
  },

  touristAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #0D47A1",
    backgroundColor: "#f0f0f0",
  },

  touristDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  customerName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#0D47A1",
  },

  reviewDate: {
    fontSize: "11px",
    color: "#94a3b8",
  },

  adminResponse: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    backgroundColor: "#f1f5f9",
    padding: "10px 12px",
    borderRadius: "12px",
    marginTop: "12px",
  },

  adminIcon: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#0D47A1",
  },

  adminText: {
    fontSize: "12px",
    color: "#475569",
    lineHeight: 1.4,
    flex: 1,
  },

  verifiedBadge: {
    marginTop: "12px",
    fontSize: "11px",
    color: "#10b981",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    justifyContent: "flex-end",
  },
};

// Add keyframes for spinner animation
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);