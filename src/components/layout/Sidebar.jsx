import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserPlus, CalendarCheck,
  MessageSquare, Bot, Settings, X, Zap, Phone,
  GitBranch, Brain, Activity, Calendar, BarChart2,
  ChevronLeft, Sparkles, Circle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navSections = [
  {
    label: 'Core',
    items: [
      { path: '/', label: 'Overview', icon: LayoutDashboard },
      { path: '/ai-employee', label: 'AI Workflows', icon: MessageSquare, badge: 'Live' },
      { path: '/activity-log', label: 'Activity', icon: Activity },
    ]
  },
  {
    label: 'CRM',
    items: [
      { path: '/leads', label: 'Leads Pipeline', icon: UserPlus },
      { path: '/customers', label: 'Customers', icon: Users },
      { path: '/bookings', label: 'Bookings', icon: CalendarCheck },
      { path: '/booking-calendar', label: 'Calendar', icon: Calendar },
      { path: '/voice-calls', label: 'Voice Calls', icon: Phone },
    ]
  },
  {
    label: 'Intelligence',
    items: [
      { path: '/analytics', label: 'Analytics', icon: BarChart2 },
      { path: '/ai-agent', label: 'AI Assistant', icon: Bot },
      { path: '/automation', label: 'Automations', icon: GitBranch },
      { path: '/memory', label: 'Memory', icon: Brain },
    ]
  },
  {
    label: 'System',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings },
    ]
  }
];

export default function Sidebar({ open, onClose, collapsed, setCollapsed }) {
  const location = useLocation();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/70 z-40 lg:hidden backdrop-blur-sm" onClick={onClose} />
      )}
      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full flex flex-col transition-all duration-300 ease-out lg:static lg:z-auto",
        "bg-sidebar border-r border-sidebar-border",
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        collapsed ? "w-16" : "w-60"
      )}>
        {/* Logo */}
        <div className={cn(
          "flex items-center border-b border-sidebar-border shrink-0 h-14",
          collapsed ? "justify-center px-0" : "justify-between px-4"
        )}>
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                <Zap className="h-3.5 w-3.5 text-white" />
              </div>
              <div>
                <h1 className="text-[13px] font-bold text-sidebar-foreground tracking-tight leading-none">BizFlow AI</h1>
                <p className="text-[9px] text-sidebar-foreground/30 font-medium uppercase tracking-widest mt-0.5">Enterprise</p>
              </div>
            </Link>
          )}
          {collapsed && (
            <Link to="/">
              <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
                <Zap className="h-3.5 w-3.5 text-white" />
              </div>
            </Link>
          )}
          <button
            onClick={() => setCollapsed && setCollapsed(c => !c)}
            className={cn(
              "lg:flex hidden items-center justify-center h-6 w-6 rounded-md text-sidebar-foreground/30 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-200",
              collapsed && "hidden"
            )}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button className="lg:hidden text-sidebar-foreground/50 hover:text-sidebar-foreground" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin space-y-5">
          {navSections.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-sidebar-foreground/25 px-4 mb-1">{section.label}</p>
              )}
              <div className="space-y-0.5 px-2">
                {section.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 relative",
                        collapsed ? "justify-center p-2" : "px-2.5 py-2",
                        isActive
                          ? "bg-sidebar-primary/12 text-sidebar-primary"
                          : "text-sidebar-foreground/50 hover:text-sidebar-foreground/90 hover:bg-sidebar-accent"
                      )}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-sidebar-primary rounded-r-full" />
                      )}
                      <item.icon className={cn("shrink-0 transition-colors", collapsed ? "h-4 w-4" : "h-3.5 w-3.5", isActive ? "text-sidebar-primary" : "")} />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-success/15 text-success tracking-wide">{item.badge}</span>
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-3 border-t border-sidebar-border shrink-0">
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-sidebar-accent">
              <div className="relative">
                <div className="h-1.5 w-1.5 rounded-full bg-success" />
                <div className="absolute inset-0 rounded-full bg-success animate-ping opacity-60" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold text-sidebar-foreground/90 leading-none">AI Active</p>
                <p className="text-[9px] text-sidebar-foreground/30 mt-0.5">All systems operational</p>
              </div>
              <Sparkles className="h-3 w-3 text-sidebar-primary/60" />
            </div>
          </div>
        )}
      </aside>
    </>
  );
}