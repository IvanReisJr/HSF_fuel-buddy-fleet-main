import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import Auth from '@/pages/Auth';
import ChangePassword from '@/pages/ChangePassword';
import Index from '@/pages/Index';
import DriverHome from '@/pages/DriverHome';
import Vehicles from '@/pages/Vehicles';
import VehicleDetail from '@/pages/VehicleDetail';
import Fuel from '@/pages/Fuel';
import Services from '@/pages/Services';
import Expenses from '@/pages/Expenses';
import Team from '@/pages/Team';
import Simulation from '@/pages/Simulation';
import NotFound from '@/pages/NotFound';

function HomeRedirect() {
  const { user, loading } = useAuth();
  
  if (loading) return null;
  
  if (user?.role === 'DRIVER') {
    return <Navigate to="/driver-home" replace />;
  }
  
  return <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route 
            path="/change-password" 
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/driver-home" 
            element={
              <ProtectedRoute>
                <DriverHome />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Index />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/vehicles" 
            element={
              <ProtectedRoute>
                <Vehicles />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/vehicles/:id" 
            element={
              <ProtectedRoute>
                <VehicleDetail />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/fuel" 
            element={
              <ProtectedRoute>
                <Fuel />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/services" 
            element={
              <ProtectedRoute>
                <Services />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/expenses" 
            element={
              <ProtectedRoute>
                <Expenses />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/team" 
            element={
              <ProtectedRoute>
                <Team />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/simulation" 
            element={
              <ProtectedRoute>
                <Simulation />
              </ProtectedRoute>
            } 
          />
          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;