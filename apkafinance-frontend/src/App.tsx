import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Layout
import Layout from './components/layout/Layout';

// Guard
import ProtectedRoute from './components/auth/ProtectedRoute';

// Public Auth pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminUsers from './pages/Admin/Users';
import AdminLoans from './pages/Admin/Loans';
import AdminTransactions from './pages/Admin/Transactions';

// Manager Pages
import ManagerDashboard from './pages/Manager/Dashboard';
import ManagerApprovals from './pages/Manager/Approvals';

// Accountant Pages
import AccountantDashboard from './pages/Accountant/Dashboard';
import AccountantDueToday from './pages/Accountant/DueToday';
import AccountantOverdue from './pages/Accountant/Overdue';

// User Pages
import UserDashboard from './pages/User/Dashboard';
import UserAccount from './pages/User/Account';
import UserLoans from './pages/User/Loans';
import UserApplyLoan from './pages/User/ApplyLoan';
import UserProfile from './pages/User/Profile';

// Helper landing controller
const RootRedirect: React.FC = () => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Route depending on active role
  switch (role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'manager':
      return <Navigate to="/manager/dashboard" replace />;
    case 'accountant':
      return <Navigate to="/accountant/dashboard" replace />;
    case 'user':
    default:
      return <Navigate to="/user/dashboard" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Root dynamic redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Guarded Core application nested within Layout shell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              
              {/* ADMIN ROLE SATELLITES */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/loans" element={<AdminLoans />} />
                <Route path="/admin/transactions" element={<AdminTransactions />} />
              </Route>

              {/* REGIONAL MANAGER SATELLITES */}
              <Route element={<ProtectedRoute allowedRoles={['manager']} />}>
                <Route path="/manager/dashboard" element={<ManagerDashboard />} />
                <Route path="/manager/approvals" element={<ManagerApprovals />} />
              </Route>

              {/* ACCOUNTANT SATELLITES */}
              <Route element={<ProtectedRoute allowedRoles={['accountant']} />}>
                <Route path="/accountant/dashboard" element={<AccountantDashboard />} />
                <Route path="/accountant/due-today" element={<AccountantDueToday />} />
                <Route path="/accountant/overdue" element={<AccountantOverdue />} />
              </Route>

              {/* RETAIL USER/BORROWER SATELLITES */}
              <Route element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route path="/user/dashboard" element={<UserDashboard />} />
                <Route path="/user/account" element={<UserAccount />} />
                <Route path="/user/loans" element={<UserLoans />} />
                <Route path="/user/apply-loan" element={<UserApplyLoan />} />
                <Route path="/user/profile" element={<UserProfile />} />
              </Route>

            </Route>
          </Route>

          {/* Catch all fallback redirects */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>

      {/* Global modern notifications toaster */}
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#12121A',
            color: '#E2E8F0',
            border: '1px solid #1E1E2F',
            borderRadius: '12px',
            fontSize: '13px',
          },
          success: {
            iconTheme: {
              primary: '#C8F000',
              secondary: '#000000',
            },
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
