import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Receipt, 
  FileCheck, 
  History, 
  DollarSign, 
  UserCircle,
  FileSpreadsheet,
  AlertCircle,
  LogOut,
  Building
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { role, logout, user } = useAuth();

  // Role based navigation layout
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { name: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Users Directory', path: '/admin/users', icon: Users },
          { name: 'Loans Portfolio', path: '/admin/loans', icon: FileCheck },
          { name: 'Audit Ledger', path: '/admin/transactions', icon: Receipt },
        ];
      case 'manager':
        return [
          { name: 'Manager Dashboard', path: '/manager/dashboard', icon: LayoutDashboard },
          { name: 'Pending Approvals', path: '/manager/approvals', icon: FileSpreadsheet },
        ];
      case 'accountant':
        return [
          { name: 'Accountant Dashboard', path: '/accountant/dashboard', icon: LayoutDashboard },
          { name: 'Due Today EMIs', path: '/accountant/due-today', icon: DollarSign },
          { name: 'Overdue EMIs', path: '/accountant/overdue', icon: AlertCircle },
        ];
      case 'user':
      default:
        return [
          { name: 'My Dashboard', path: '/user/dashboard', icon: LayoutDashboard },
          { name: 'My Checking Account', path: '/user/account', icon: Building },
          { name: 'My Loans List', path: '/user/loans', icon: FileCheck },
          { name: 'Ledger Transactions', path: '/user/transactions', icon: History },
          { name: 'Apply New Loan', path: '/user/apply-loan', icon: DollarSign },
          { name: 'Profile Settings', path: '/user/profile', icon: UserCircle },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <aside 
      className={`fixed top-0 left-0 z-40 h-screen bg-background border-r border-border pt-16 transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } w-64`}
    >
      <div className="h-full px-4 py-6 overflow-y-auto bg-background flex flex-col justify-between">
        <div className="space-y-6">
          {/* User Brief Card */}
          <div className="p-4 rounded-xl bg-background-card border border-border/60">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center text-brand font-bold text-lg font-mono">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <h4 className="text-sm font-semibold text-slate-100 truncate">{user?.name}</h4>
                <span className="text-xs text-brand font-mono uppercase tracking-wider">{role}</span>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-brand text-black shadow-brand'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-background-hover border border-transparent'
                    }`
                  }
                >
                  <IconComponent className="w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Logout button */}
        <div className="pt-4 border-t border-border/50">
          <button
            onClick={logout}
            className="flex w-full items-center px-4 py-3 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all duration-200"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout Session
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
