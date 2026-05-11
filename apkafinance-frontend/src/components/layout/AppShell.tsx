import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface AppShellProps {
  children: React.ReactNode;
}

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header */}
      <Topbar onToggleSidebar={toggleSidebar} />

      <div className="flex pt-16">
        {/* Side Navigation Menu */}
        <Sidebar isOpen={sidebarOpen} />

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div 
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
          />
        )}

        {/* Main Content Pane */}
        <main className="flex-1 min-w-0 px-4 py-8 md:px-8 md:pl-72 transition-all duration-300">
          <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;
