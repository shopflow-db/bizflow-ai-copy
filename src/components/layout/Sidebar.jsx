import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserPlus, CalendarCheck,
  MessageSquare, Bot, Settings, X, Zap, Phone,
  GitBranch, Brain, ChevronRight, Sparkles, Activity, Calendar, BarChart2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navSections = [
  {
    label: 'AI Employee',
    items: [
      { path: '/', label: 'Command Center', icon: LayoutDashboard },
      { path: '/ai-employee', label: 'Client Comm Hub', icon: MessageSquare, badge: 'LIVE' },
      { path: '/activity-log', label: 'Task Execution Log', icon: Activity },
    ]
  },
  {
    label: 'Operations',
    items: [
      { path: '/leads', label: 'Lead Intelligence', icon: UserPlus },
      { path: '/customers', label: 'Customers', icon: Users },
      { path: '/bookings', label: 'Smart Bookings', icon: CalendarCheck },
      { path: '/booking-calendar', label: 'Booking Calendar', icon: Calendar },
      { path: '/voice-calls', label: 'Voice & Calls', icon: Phone },
    ]
  },
  {
    label: 'Intelligence',
    items: [
      { path: '/analytics', label: 'Revenue Analytics', icon: BarChart2 },
      { path: '/ai-agent', label: 'AI Agent Chat', icon: Bot },
      { path: '/automation', label: 'Automation Engine', icon: GitBranch },
      { path: '/memory', label: 'Customer Memory', icon: Brain },
    ]
  },
  {
    label: 'System',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings },
    ]
  }
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={onClose} />
      )}
      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full w-64 flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 lg:static lg:z-auto",
        "bg-sidebar border-r border-sidebar-border",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="px-5 py-5 flex items-center justify-between border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-3">
            <div className="relative">
              <div className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center glow-sm">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-success border-2 border-sidebar" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-sidebar-foreground tracking-tight">NexusAI</h1>
              <p className="text-[10px] text-sidebar-foreground/40 font-medium uppercase tracking-widest">AI Employee OS</p>
            </div>
          </Link>
          <Button variant="ghost" size="icon" className="lg:hidden h-7 w-7 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto scrollbar-thin">
          {navSections.map((section) => (
            <div key={section.label}>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/30 px-2 mb-2">{section.label}</p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={cn(
                        "group flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                        isActive
                          ? "bg-sidebar-primary/20 text-sidebar-primary"
                          : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon className={cn("h-4 w-4 transition-colors", isActive ? "text-sidebar-primary" : "")} />
                        {item.label}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.badge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-success/20 text-success tracking-wider">{item.badge}</span>
                        )}
                        {isActive && <ChevronRight className="h-3 w-3 text-sidebar-primary" />}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer status */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-sidebar-accent">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground">AI Employee Active</p>
              <p className="text-[10px] text-sidebar-foreground/40">Handling clients 24/7</p>
            </div>
            <Sparkles className="h-3.5 w-3.5 text-sidebar-primary" />
          </div>
        </div>
      </aside>
    </>
  );
}