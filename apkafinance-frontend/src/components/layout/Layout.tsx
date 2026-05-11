import React, { useState } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, 
  LayoutDashboard, 
  Users, 
  Coins, 
  Receipt, 
  Menu, 
  X, 
  LogOut, 
  UserCircle, 
  Wallet, 
  CheckCircle, 
  CreditCard, 
  Clock, 
  BellRing,
  BookOpen
} from 'lucide-react';

const Layout: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigate('/login');
    }
  };

  // Define sidebar items based on User Role
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { label: 'Console Overview', path: '/admin/dashboard', icon: LayoutDashboard },
          { label: 'Users Registry', path: '/admin/users', icon: Users },
          { label: 'Loans Portfolio', path: '/admin/loans', icon: Coins },
          { label: 'Audit Ledger', path: '/admin/transactions', icon: Receipt },
        ];
      case 'manager':
        return [
          { label: 'Operations Control', path: '/manager/dashboard', icon: LayoutDashboard },
          { label: 'Review Queue', path: '/manager/approvals', icon: Clock },
        ];
      case 'accountant':
        return [
          { label: 'Financial Audit', path: '/accountant/dashboard', icon: LayoutDashboard },
          { label: 'Due Today EMIs', path: '/accountant/due-today', icon: BellRing },
          { label: 'Overdue Defaults', path: '/accountant/overdue', icon: Clock },
        ];
      case 'user':
      default:
        return [
          { label: 'Portal Overview', path: '/user/dashboard', icon: LayoutDashboard },
          { label: 'Checking Balance', path: '/user/account', icon: Wallet },
          { label: 'My Loans', path: '/user/loans', icon: BookOpen },
          { label: 'Apply for Credit', path: '/user/apply-loan', icon: CreditCard },
          { label: 'Profile Settings', path: '/user/profile', icon: UserCircle },
        ];
    }
  };

  const navItems = getNavItems();

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-background-card border-r border-border/80 p-5 md:p-6 font-sans">
      <div className="space-y-8">
        {/* Branding header */}
        <div className="flex items-center space-x-3 pl-2">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shadow-brand">
            <Shield className="w-5 h-5 text-black" />
          </div>
          <span className="text-lg font-extrabold tracking-wider font-mono">
            Apka<span className="text-brand">Finance</span>
          </span>
        </div>

        {/* Dynamic Nav link maps */}
        <nav className="space-y-1.5">
          <p className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-widest pl-2.5 pb-2">Navigation Workspace</p>
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isActive 
                    ? 'bg-brand text-black shadow-brand font-extrabold' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-background-hover'
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 ${isActive ? 'text-black' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Profile session footer drawer info */}
      <div className="space-y-4 pt-6 border-t border-border/50">
        <div className="flex items-center space-x-3 px-2">
          <div className="w-9 h-9 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand font-mono font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="text-left overflow-hidden">
            <div className="text-xs font-bold text-slate-200 truncate">{user?.name}</div>
            <div className="inline-block px-2 py-0.5 mt-0.5 rounded bg-brand/15 border border-brand/25 text-[9px] font-bold font-mono text-brand uppercase tracking-wider">
              {role} portal
            </div>
          </div>
        </div>

        {/* Signout button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl border border-border bg-background/30 hover:border-red-500/30 hover:bg-red-500/10 text-xs font-bold text-slate-400 hover:text-red-400 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Terminate Session</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-slate-100 flex relative overflow-hidden font-sans">
      
      {/* BACKGROUND GRAPHIC DOT BLURS */}
      <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-brand/3 rounded-full filter blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] bg-blue-500/3 rounded-full filter blur-[150px] pointer-events-none" />

      {/* Desktop sidebar */}
      <aside className="w-64 flex-shrink-0 hidden md:block relative z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar overlay dialog sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/60 backdrop-blur-sm">
          <div className="w-64 max-w-[80vw] h-full relative animate-slide-right">
            {sidebarContent}
            <button 
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 -right-12 p-2 bg-background-card rounded-lg border border-border text-slate-300 hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10 min-w-0">
        
        {/* Mobile Header Toolbar */}
        <header className="h-16 border-b border-border/80 bg-background-card/50 flex items-center justify-between px-6 md:px-8 md:hidden">
          <button 
            onClick={() => setMobileOpen(true)}
            className="p-2 border border-border bg-background rounded-xl text-slate-300 hover:text-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-6.5 h-6.5 rounded bg-brand flex items-center justify-center shadow-brand">
              <Shield className="w-4 h-4 text-black" />
            </div>
            <span className="text-sm font-extrabold font-mono tracking-wider">ApkaFinance</span>
          </div>
          <div className="w-9" /> {/* balance */}
        </header>

        {/* Content Workspace scroll frame */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 md:pt-10 max-w-7xl w-full mx-auto pb-16">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default Layout;
