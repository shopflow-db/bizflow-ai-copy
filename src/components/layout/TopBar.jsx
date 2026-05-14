import React, { useState, useEffect, useRef } from 'react';
import { Menu, Moon, Sun, Bell, Search, Command, X, ArrowRight, Zap, LayoutDashboard, Users, UserPlus, CalendarCheck, Bot, BarChart2, GitBranch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const cmdItems = [
  { label: 'Overview', path: '/', icon: LayoutDashboard, category: 'Navigation' },
  { label: 'Leads Pipeline', path: '/leads', icon: UserPlus, category: 'Navigation' },
  { label: 'Customers', path: '/customers', icon: Users, category: 'Navigation' },
  { label: 'Bookings', path: '/bookings', icon: CalendarCheck, category: 'Navigation' },
  { label: 'AI Assistant', path: '/ai-agent', icon: Bot, category: 'Navigation' },
  { label: 'Analytics', path: '/analytics', icon: BarChart2, category: 'Navigation' },
  { label: 'Automations', path: '/automation', icon: GitBranch, category: 'Navigation' },
];

function CommandMenu({ open, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) { setQuery(''); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  const filtered = cmdItems.filter(i =>
    i.label.toLowerCase().includes(query.toLowerCase()) ||
    i.category.toLowerCase().includes(query.toLowerCase())
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg mx-4 bg-card rounded-2xl border border-border/60 shadow-2xl overflow-hidden animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Search */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, actions..."
            className="flex-1 bg-transparent text-sm outline-none text-foreground placeholder:text-muted-foreground/60"
          />
          <kbd className="text-[10px] text-muted-foreground/40 border border-border/40 rounded px-1.5 py-0.5 font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div className="py-2 max-h-72 overflow-y-auto scrollbar-thin">
          {filtered.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">No results found</p>
          )}
          {filtered.map((item, i) => (
            <Link key={item.path} to={item.path} onClick={onClose}>
              <div className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/60 transition-colors cursor-pointer group">
                <div className="h-7 w-7 rounded-lg bg-primary/8 flex items-center justify-center shrink-0">
                  <item.icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-[11px] text-muted-foreground">{item.category}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
              </div>
            </Link>
          ))}
        </div>

        <div className="px-4 py-2.5 border-t border-border/40 flex items-center gap-4">
          <span className="text-[11px] text-muted-foreground/50 flex items-center gap-1.5">
            <kbd className="font-mono text-[9px] border border-border/40 rounded px-1 py-0.5">↑↓</kbd> navigate
          </span>
          <span className="text-[11px] text-muted-foreground/50 flex items-center gap-1.5">
            <kbd className="font-mono text-[9px] border border-border/40 rounded px-1 py-0.5">↵</kbd> open
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TopBar({ onMenuClick, darkMode, setDarkMode }) {
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen(c => !c);
      }
      if (e.key === 'Escape') setCmdOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      <CommandMenu open={cmdOpen} onClose={() => setCmdOpen(false)} />

      <header className="sticky top-0 z-30 h-14 bg-background/80 backdrop-blur-xl border-b border-border/60 flex items-center justify-between px-4 gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            className="lg:hidden flex items-center justify-center h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            onClick={onMenuClick}
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Search / Command trigger */}
          <button
            onClick={() => setCmdOpen(true)}
            className="hidden sm:flex items-center gap-2.5 h-8 px-3 rounded-lg bg-muted/60 border border-border/60 text-muted-foreground text-[13px] hover:border-border hover:bg-muted transition-all duration-150 group w-56"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1 text-left">Search...</span>
            <div className="flex items-center gap-0.5 shrink-0">
              <kbd className="text-[9px] font-mono bg-background border border-border/60 rounded px-1 py-0.5 text-muted-foreground/60">⌘K</kbd>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {/* AI Status pill */}
          <div className="hidden md:flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-success/20 bg-success/8 mr-1">
            <div className="relative flex">
              <div className="h-1.5 w-1.5 rounded-full bg-success" />
              <div className="absolute inset-0 rounded-full bg-success animate-ping opacity-50" />
            </div>
            <span className="text-[11px] font-medium text-success">AI Online</span>
          </div>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground relative"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
          </Button>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {/* Avatar */}
          <div className="h-7 w-7 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center ml-1">
            <span className="text-[10px] font-bold text-primary">B</span>
          </div>
        </div>
      </header>
    </>
  );
}