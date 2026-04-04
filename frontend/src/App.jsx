import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProviderProfile from "./pages/ProviderProfile";
import PendingApproval from "./pages/PendingApproval";
import AdminDashboard from "./pages/AdminDashboard";

import AddHotel from "./pages/AddHotel";
import HotelDashboard from "./pages/HotelDashboard";
import UpdateHotel from "./pages/UpdateHotel";
import HotelView from "./pages/HotelView";
import HotelOwnerBookings from "./pages/HotelOwnerBookings";

import VehicleDashboard from "./pages/VehicleDashboard";
import AddVehicleCenter from "./pages/AddVehicleCenter";
import VehicleCenterView from "./pages/VehicleCenterView";
import UpdateVehicleCenter from "./pages/UpdateVehicleCenter";

import GuideDashboard from "./pages/GuideDashboard";
import AddGuide from "./pages/AddGuide";
import UpdateGuide from "./pages/UpdateGuide";
import GuideView from "./pages/GuideView";

import CreateTouristProfile from "./pages/CreateTouristProfile";
import TouristDashboard from "./pages/TouristDashboard";


import MyBookings from "./pages/MyBookings";
import HotelsList from "./pages/HotelsList";
import HotelDetails from "./pages/HotelDetails";
import HotelViewTourist from "./pages/HotelVeiwTourist";
import HotelBooking from "./pages/HotelBooking";

import GuidesList from "./pages/GuidesList";
import GuideDetails from "./pages/GuideDetails";
import CreateGuideBooking from "./pages/CreateGuideBooking";
import MyGuideBookings from "./pages/MyGuideBookings";
import GuideBookings from "./pages/GuideBookings";

import VehicleCentersList from "./pages/VehicleCentersList";
import VehicleCenterDetails from "./pages/VehicleCenterDetails";
import VehicleDetails from "./pages/VehicleDetails";
import CreateVehicleBooking from "./pages/CreateVehicleBooking";
import MyVehicleBookings from "./pages/MyVehicleBookings";


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/provider-profile" element={<ProviderProfile />} />
        <Route path="/pending" element={<PendingApproval />} />
        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/hotel-dashboard" element={<HotelDashboard />} />
        <Route path="/hotel/new" element={<AddHotel />} />
        <Route path="/hotel/:id/edit" element={<UpdateHotel />} />
        <Route path="/hotel/:id" element={<HotelView />} />
         <Route path="/hotel-owner-bookings" element={<HotelOwnerBookings />} />

        <Route path="/vehicle-dashboard" element={<VehicleDashboard />} />
        <Route path="/vehicle/new" element={<AddVehicleCenter />} />
        <Route path="/vehicle/:id" element={<VehicleCenterView />} />
        <Route path="/vehicle/:id/edit" element={<UpdateVehicleCenter />} />

        <Route path="/guide-dashboard" element={<GuideDashboard />} />
        <Route path="/guide/new" element={<AddGuide />} />
        <Route path="/guide/:id/edit" element={<UpdateGuide />} />
        <Route path="/guide/:id" element={<GuideView />} />

        <Route path="/create-tourist-profile" element={<CreateTouristProfile />} />
       <Route path="/tourist-dashboard" element={<TouristDashboard />} />
       <Route path="/my-bookings" element={<MyBookings />} />
      
         <Route path="/hotels" element={<HotelsList />} />  
           <Route path="/hotel/:id" element={<HotelDetails />} /> 
           <Route path="/hotel-tourist/:id" element={<HotelViewTourist />} /> 
           <Route path="/booking/:id" element={<HotelBooking />} />
          
            <Route path="/guides" element={<GuidesList />} />
        <Route path="/guide-details/:id" element={<GuideDetails />} />
        <Route path="/book-guide/:guideId" element={<CreateGuideBooking />} />
        <Route path="/my-guide-bookings" element={<MyGuideBookings />} />
        <Route path="/guide-bookings" element={<GuideBookings />} />

<Route path="/vehicle-centers" element={<VehicleCentersList />} />
<Route path="/vehicle-center/:id" element={<VehicleCenterDetails />} />
<Route path="/vehicle-details/:centerId/:vehicleId" element={<VehicleDetails />} />
<Route path="/vehicle-booking/:centerId/:vehicleId" element={<CreateVehicleBooking />} />
<Route path="/my-vehicle-bookings" element={<MyVehicleBookings />} />


        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}