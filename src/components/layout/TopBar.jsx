import React, { useState } from 'react';
import { Menu, Moon, Sun, Bell, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

const pageTitles = {
  '/': 'Dashboard',
  '/bookings': 'Bookings',
  '/booking-calendar': 'Calendar',
  '/customers': 'Customers',
  '/analytics': 'Payments',
  '/ai-agent': 'AI Assistant',
  '/settings': 'Settings',
};

export default function TopBar({ onMenuClick, darkMode, setDarkMode }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'BizFlow';

  return (
    <header className="sticky top-0 z-30 h-14 bg-background/80 backdrop-blur-xl border-b border-border/50 flex items-center justify-between px-4 md:px-6 gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          onClick={onMenuClick}
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-[15px] font-semibold text-foreground tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Quick new booking */}
        <Link to="/bookings">
          <button className="hidden sm:flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-primary text-[12px] font-semibold text-white hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20">
            <Plus className="h-3.5 w-3.5" />
            New Booking
          </button>
        </Link>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground relative"
        >
          <Bell className="h-4 w-4" />
        </Button>

        {/* Theme */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {/* Avatar */}
        <div className="h-7 w-7 rounded-full gradient-primary flex items-center justify-center ml-0.5 shadow-sm shadow-primary/25">
          <span className="text-[10px] font-bold text-white">B</span>
        </div>
      </div>
    </header>
  );
}