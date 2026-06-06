import { Routes, Route } from "react-router";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import AuthLayout from "./Layout/AuthLayout";
import HomeLayout from "./Layout/HomeLayout";
import BookSlot from "./Pages/BookSlot";
import BookingConfirmation from "./Pages/BookingConfirmation";
import QueueStatus from "./Pages/QueueStatus";
import Dashboard from "./Pages/Dashboard";
import ProtectedRoute from "./context/ProtectedRoute";
import RoleProtectedRoute from "./context/RoleProtectedRoute";
import AdminDashboard from "./Pages/AdminDashboard";
import AdminBookings from "./Pages/AdminBookings";
import Profile from "./Pages/Profile";
import AdminQueue from "./Pages/AdminQueue";
import Reports from "./Pages/Reports";


const App = () => {
  return (
    <div>
      <Routes>
        <Route element={<HomeLayout />}>
          <Route path="/" element={<div />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/bookslot" element={
          <RoleProtectedRoute roleRequired="user">
            <BookSlot />
          </RoleProtectedRoute>
        } />


        <Route path="/admin" element={
          <RoleProtectedRoute roleRequired="admin">
            <AdminDashboard />
          </RoleProtectedRoute>
        } />

        <Route path="/bookingconfirmation" element={<BookingConfirmation />} />
        <Route path="/queue-status" element={<QueueStatus />} />
        <Route path="/admin/bookings" element={<AdminBookings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin/queue" element={<AdminQueue />} />
        <Route path="/reports" element={<Reports />} />


      </Routes>
    </div>
  );
};
export default App;