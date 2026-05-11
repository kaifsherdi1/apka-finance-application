import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Menu, Bell, User as UserIcon, Shield } from 'lucide-react';

interface TopbarProps {
  onToggleSidebar: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
  const { user, role } = useAuth();

  return (
    <header className="fixed top-0 z-50 w-full bg-background/90 backdrop-blur-md border-b border-border/80 h-16">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        
        {/* Toggle + Logo */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-background-hover md:hidden transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shadow-brand">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-extrabold tracking-wider font-mono bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-300">
              Apka<span className="text-brand">Finance</span>
            </span>
          </div>
        </div>

        {/* Profile + Notifications */}
        <div className="flex items-center space-x-4">
          
          {/* Notifications */}
          <button className="relative p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-background-hover transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-brand rounded-full border-2 border-background animate-pulse" />
          </button>

          {/* User profile dropdown box */}
          <div className="flex items-center space-x-3 pl-2 border-l border-border/80">
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold text-slate-200">{user?.name}</p>
              <p className="text-xs text-slate-400 font-mono capitalize">{role} Account</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-background-card border border-border flex items-center justify-center text-slate-300 hover:border-brand/40 transition-colors">
              <UserIcon className="w-4 h-4" />
            </div>
          </div>

        </div>

      </div>
    </header>
  );
};

export default Topbar;
