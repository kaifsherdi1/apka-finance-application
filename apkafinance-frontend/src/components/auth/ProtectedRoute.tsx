import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center font-sans">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 text-brand animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">Securing session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // If authenticated but role is not allowed, redirect to their own dashboard
    const defaultDashboard = role === 'admin' ? '/admin/dashboard' :
                            role === 'manager' ? '/manager/dashboard' :
                            role === 'accountant' ? '/accountant/dashboard' :
                            '/user/dashboard';
    return <Navigate to={defaultDashboard} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
