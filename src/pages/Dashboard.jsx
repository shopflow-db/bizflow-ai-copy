import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CalendarCheck, Users, DollarSign, Sparkles, ArrowRight, Clock, CheckCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

function StatCard({ label, value, sub, icon: Icon, accent, to }) {
  const accentMap = {
    blue:    { bg: 'bg-blue-500/10',    icon: 'text-blue-400',    val: 'text-blue-400' },
    emerald: { bg: 'bg-emerald-500/10', icon: 'text-emerald-400', val: 'text-emerald-400' },
    amber:   { bg: 'bg-amber-500/10',   icon: 'text-amber-400',   val: 'text-amber-400' },
    violet:  { bg: 'bg-violet-500/10',  icon: 'text-violet-400',  val: 'text-violet-400' },
  };
  const a = accentMap[accent] || accentMap.blue;
  const inner = (
    <div className="bg-card border border-border/60 rounded-2xl p-5 card-lift hover:border-border transition-all">
      <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center mb-4", a.bg)}>
        <Icon className={cn("h-4.5 w-4.5", a.icon)} style={{ width: 18, height: 18 }} />
      </div>
      <p className="text-[28px] font-bold tracking-tight text-foreground leading-none">{value}</p>
      <p className="text-[13px] font-medium text-foreground/70 mt-1">{label}</p>
      {sub && <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

function BookingRow({ booking }) {
  const statusStyle = {
    pending:   'bg-amber-500/10 text-amber-400',
    approved:  'bg-emerald-500/10 text-emerald-400',
    completed: 'bg-blue-500/10 text-blue-400',
    declined:  'bg-red-500/10 text-red-400',
    cancelled: 'bg-zinc-500/10 text-zinc-400',
  };
  return (
    <div className="flex items-center gap-3 py-3 border-b border-border/40 last:border-0">
      <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <span className="text-[13px] font-bold text-primary">{booking.customer_name?.charAt(0)?.toUpperCase()}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-foreground truncate">{booking.customer_name}</p>
        <p className="text-[11px] text-muted-foreground truncate">{booking.service}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-[11px] font-medium text-foreground/60">
          {booking.date ? format(new Date(booking.date), 'MMM d') : '—'}
          {booking.time ? ` · ${booking.time}` : ''}
        </p>
        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 inline-block", statusStyle[booking.status] || 'bg-muted text-muted-foreground')}>
          {booking.status}
        </span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 50),
  });
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 50),
  });

  const pending    = bookings.filter(b => b.status === 'pending').length;
  const completed  = bookings.filter(b => b.status === 'completed').length;
  const revenue    = completed * 150;
  const recent     = bookings.slice(0, 6);
  const today      = bookings.filter(b => b.date === format(new Date(), 'yyyy-MM-dd'));

  return (
    <div className="space-y-8 animate-fade-up">

      {/* Hero greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold text-primary uppercase tracking-widest mb-1">
            {format(new Date(), 'EEEE, MMMM d')}
          </p>
          <h1 className="text-[28px] font-bold tracking-tight text-foreground leading-tight">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'} 👋
          </h1>
          <p className="text-[14px] text-muted-foreground mt-1">
            {pending > 0
              ? `You have ${pending} booking${pending > 1 ? 's' : ''} waiting for confirmation.`
              : 'Everything is up to date. Your AI is handling the rest.'}
          </p>
        </div>
        <Link to="/bookings">
          <button className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-[13px] font-semibold text-white hover:bg-primary/90 transition-colors shadow-md shadow-primary/20">
            <CalendarCheck className="h-4 w-4" />
            Manage Bookings
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger">
        <StatCard label="Total Bookings"   value={bookings.length}  sub={`${pending} pending`}   icon={CalendarCheck} accent="blue"    to="/bookings" />
        <StatCard label="Customers"        value={customers.length} sub="In your database"        icon={Users}         accent="violet"  to="/customers" />
        <StatCard label="Today's Slots"    value={today.length}     sub="Appointments today"      icon={Clock}         accent="amber"   to="/booking-calendar" />
        <StatCard label="Est. Revenue"     value={`$${revenue.toLocaleString()}`} sub="From completed sessions" icon={DollarSign} accent="emerald" to="/analytics" />
      </div>

      {/* Body: recent bookings + quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-card border border-border/60 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[14px] font-semibold text-foreground">Recent Bookings</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">{bookings.length} total appointments</p>
            </div>
            <Link to="/bookings" className="text-[12px] font-medium text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-10">
              <CalendarCheck className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-[13px] text-muted-foreground">No bookings yet</p>
              <Link to="/bookings">
                <button className="mt-3 text-[12px] text-primary font-medium hover:underline">Add first booking →</button>
              </Link>
            </div>
          ) : (
            <div>
              {recent.map(b => <BookingRow key={b.id} booking={b} />)}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* AI status card */}
          <div className="bg-card border border-border/60 rounded-2xl p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-foreground">AI Assistant</p>
                <p className="text-[10px] text-muted-foreground">Active & learning</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full bg-success" />
                <span className="text-[10px] text-success font-medium">Live</span>
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { label: 'Auto-confirm bookings', on: true },
                { label: 'Send reminders', on: true },
                { label: 'AI replies', on: true },
              ].map(f => (
                <div key={f.label} className="flex items-center justify-between">
                  <span className="text-[12px] text-muted-foreground">{f.label}</span>
                  <div className={cn("h-4 w-7 rounded-full flex items-center px-0.5 transition-colors", f.on ? "bg-primary" : "bg-muted")}>
                    <div className={cn("h-3 w-3 rounded-full bg-white shadow-sm transition-transform", f.on ? "translate-x-3" : "translate-x-0")} />
                  </div>
                </div>
              ))}
            </div>
            <Link to="/ai-agent">
              <button className="w-full mt-4 h-9 rounded-xl border border-border/60 text-[12px] font-medium text-foreground hover:bg-muted/60 transition-colors">
                Open AI Assistant
              </button>
            </Link>
          </div>

          {/* Quick stats */}
          <div className="bg-card border border-border/60 rounded-2xl p-5">
            <p className="text-[13px] font-semibold text-foreground mb-4">Performance</p>
            <div className="space-y-3">
              {[
                { label: 'Completion rate', value: bookings.length > 0 ? Math.round((completed / bookings.length) * 100) : 0, pct: true },
                { label: 'Active customers', value: customers.filter(c => c.status === 'active').length },
                { label: 'This week',        value: bookings.filter(b => {
                    const d = new Date(b.created_date);
                    const now = new Date();
                    const diff = (now - d) / (1000 * 60 * 60 * 24);
                    return diff <= 7;
                  }).length, suffix: ' new' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className="text-[12px] text-muted-foreground">{s.label}</span>
                  <span className="text-[13px] font-bold text-foreground">
                    {s.value}{s.pct ? '%' : ''}{s.suffix || ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}