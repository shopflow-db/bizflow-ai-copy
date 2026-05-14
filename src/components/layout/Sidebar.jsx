import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, CalendarCheck, Calendar, Users,
  CreditCard, Bot, Settings, X, Zap, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/',               label: 'Dashboard',    icon: LayoutDashboard },
  { path: '/bookings',       label: 'Bookings',      icon: CalendarCheck },
  { path: '/booking-calendar', label: 'Calendar',   icon: Calendar },
  { path: '/customers',      label: 'Customers',     icon: Users },
  { path: '/analytics',      label: 'Payments',      icon: CreditCard },
  { path: '/ai-agent',       label: 'AI Assistant',  icon: Bot },
  { path: '/settings',       label: 'Settings',      icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full flex flex-col transition-all duration-300 ease-out lg:static lg:z-auto",
        "w-56 bg-sidebar border-r border-sidebar-border",
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
      )}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-sidebar-border shrink-0">
          <div className="h-8 w-8 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/25 shrink-0">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-[13px] font-bold text-sidebar-foreground tracking-tight leading-none">BizFlow</p>
            <p className="text-[10px] text-sidebar-foreground/35 font-medium mt-0.5">AI Booking Platform</p>
          </div>
          <button className="lg:hidden ml-auto text-sidebar-foreground/40 hover:text-sidebar-foreground" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150",
                  isActive
                    ? "bg-sidebar-primary/15 text-sidebar-primary"
                    : "text-sidebar-foreground/45 hover:text-sidebar-foreground/80 hover:bg-sidebar-accent"
                )}
              >
                <item.icon className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-sidebar-primary" : "text-sidebar-foreground/35"
                )} />
                <span>{item.label}</span>
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* AI Status Footer */}
        <div className="p-3 border-t border-sidebar-border shrink-0">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-sidebar-accent">
            <div className="relative flex shrink-0">
              <div className="h-2 w-2 rounded-full bg-success" />
              <div className="absolute inset-0 rounded-full bg-success animate-ping opacity-40" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-sidebar-foreground/80 leading-none">AI is active</p>
              <p className="text-[9px] text-sidebar-foreground/30 mt-0.5 truncate">Handling bookings & reminders</p>
            </div>
            <Sparkles className="h-3 w-3 text-sidebar-primary/50 shrink-0" />
          </div>
        </div>
      </aside>
    </>
  );
}