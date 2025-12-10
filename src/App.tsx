import { Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Reservation from "@/pages/Reservation";
import CheckIn from "@/pages/CheckIn";
import RoomManagement from "@/pages/RoomManagement";
import OrderManagement from "@/pages/OrderManagement";
import UserManagement from "@/pages/UserManagement";
import Profile from "@/pages/Profile";
import { AuthProvider, useAuth } from '@/contexts/authContext';

// 受保护的路由组件
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { isAuthenticated, currentUser } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && currentUser && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/reservation" element={
          <ProtectedRoute allowedRoles={['admin', 'receptionist', 'manager']}>
            <Reservation />
          </ProtectedRoute>
        } />
        <Route path="/check-in" element={
          <ProtectedRoute allowedRoles={['admin', 'receptionist', 'manager']}>
            <CheckIn />
          </ProtectedRoute>
        } />
        <Route path="/room-management" element={
          <ProtectedRoute allowedRoles={['admin', 'housekeeping', 'manager']}>
            <RoomManagement />
          </ProtectedRoute>
        } />
        <Route path="/order-management" element={
          <ProtectedRoute allowedRoles={['admin', 'receptionist', 'manager']}>
            <OrderManagement />
          </ProtectedRoute>
        } />
        <Route path="/user-management" element={
          <ProtectedRoute allowedRoles={['admin', 'manager']}>
            <UserManagement />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
}
