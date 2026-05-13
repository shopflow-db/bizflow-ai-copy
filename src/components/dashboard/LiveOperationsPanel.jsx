import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Bot, MessageSquare, CalendarCheck, Phone, UserPlus, Zap,
  CheckCircle, TrendingUp, Clock, Activity, ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const SIMULATED_EVENTS = [
  { type: 'message_sent', text: 'AI responded to an incoming client inquiry', icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { type: 'lead_captured', text: 'New lead classified as high-converting', icon: UserPlus, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  { type: 'booking_confirmed', text: 'Booking confirmed for tomorrow at 2:00 PM', icon: CalendarCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { type: 'call_made', text: 'Voice reminder call completed successfully', icon: Phone, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  { type: 'automation_triggered', text: 'Follow-up sequence triggered for inactive lead', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  { type: 'lead_converted', text: 'Lead converted to paying customer', icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { type: 'reminder_sent', text: 'Appointment reminder sent via AI voice', icon: Clock, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { type: 'message_sent', text: 'AI drafted and sent follow-up email', icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { type: 'booking_created', text: 'New appointment booked via voice interaction', icon: CalendarCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { type: 'lead_followup', text: 'Re-engagement message sent to cold lead', icon: UserPlus, color: 'text-violet-400', bg: 'bg-violet-500/10' },
];

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="h-1 w-1 rounded-full bg-current opacity-70 animate-bounce"
          style={{ animationDelay: `${i * 150}ms`, animationDuration: '800ms' }}
        />
      ))}
    </span>
  );
}

export default function LiveOperationsPanel({ activityLogs = [], conversations = [], bookings = [], calls = [] }) {
  const [feed, setFeed] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingText, setProcessingText] = useState('');
  const feedRef = useRef(null);

  // Seed feed with real logs first
  useEffect(() => {
    const realItems = activityLogs.slice(0, 5).map(log => ({
      id: log.id,
      text: log.description,
      time: log.created_date ? new Date(log.created_date) : new Date(),
      type: log.action_type,
      real: true,
    }));
    setFeed(realItems);
  }, [activityLogs]);

  // Simulate live activity every 6-10s
  useEffect(() => {
    const tick = () => {
      const delay = 6000 + Math.random() * 4000;
      const t = setTimeout(() => {
        const event = SIMULATED_EVENTS[Math.floor(Math.random() * SIMULATED_EVENTS.length)];
        setIsProcessing(true);
        setProcessingText(event.text);
        setTimeout(() => {
          setIsProcessing(false);
          setFeed(prev => [
            { id: Date.now(), text: event.text, time: new Date(), type: event.type, icon: event.icon, color: event.color, bg: event.bg },
            ...prev.slice(0, 11),
          ]);
          tick();
        }, 1800);
      }, delay);
      return t;
    };
    const t = tick();
    return () => clearTimeout(t);
  }, []);

  const getIcon = (item) => {
    if (item.icon) return item.icon;
    const map = {
      message_sent: MessageSquare, booking_created: CalendarCheck, booking_confirmed: CheckCircle,
      lead_captured: UserPlus, lead_followup: UserPlus, lead_converted: TrendingUp,
      call_made: Phone, reminder_sent: Clock, automation_triggered: Zap,
    };
    return map[item.type] || Zap;
  };

  const getColor = (item) => {
    if (item.color) return item.color;
    const map = {
      booking_created: 'text-emerald-400', booking_confirmed: 'text-emerald-400',
      lead_captured: 'text-violet-400', lead_converted: 'text-emerald-400',
      call_made: 'text-pink-400', automation_triggered: 'text-yellow-400',
    };
    return map[item.type] || 'text-blue-400';
  };

  const getBg = (item) => {
    if (item.bg) return item.bg;
    return 'bg-primary/10';
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const activeConvos = conversations.filter(c => c.status === 'active').length;
  const completedCalls = calls.filter(c => c.status === 'completed').length;

  return (
    <Card className="border-border/40 bg-card/60 backdrop-blur-sm relative overflow-hidden">
      {/* Animated ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-56 h-56 bg-primary/5 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/5 rounded-full blur-2xl animate-pulse-slow" />
      </div>

      <CardHeader className="pb-3 relative">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Activity className="h-3.5 w-3.5 text-primary" />
            </div>
            AI Live Operations
          </CardTitle>
          <Link to="/activity-log" className="text-[11px] text-primary font-semibold flex items-center gap-0.5 bg-primary/8 px-2.5 py-1 rounded-full hover:opacity-80 transition-opacity">
            Full log <ArrowRight className="h-3 w-3 ml-0.5" />
          </Link>
        </div>

        {/* Quick ops stats */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[
            { label: 'Active Convos', value: activeConvos, icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Pending Books', value: pendingBookings, icon: CalendarCheck, color: 'text-amber-400', bg: 'bg-amber-500/10' },
            { label: 'Calls Done', value: completedCalls, icon: Phone, color: 'text-pink-400', bg: 'bg-pink-500/10' },
          ].map(s => (
            <div key={s.label} className={cn("rounded-xl p-2.5 text-center border border-border/30", s.bg)}>
              <s.icon className={cn("h-3.5 w-3.5 mx-auto mb-1", s.color)} />
              <p className="text-base font-black">{s.value}</p>
              <p className="text-[9px] text-muted-foreground leading-tight font-medium uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>
      </CardHeader>

      <CardContent className="relative space-y-1 max-h-72 overflow-y-auto scrollbar-thin" ref={feedRef}>
        {/* Processing indicator */}
        {isProcessing && (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-primary/8 border border-primary/20 mb-2 animate-fade-in">
            <div className="h-7 w-7 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <Bot className="h-3.5 w-3.5 text-primary" />
            </div>
            <p className="text-xs text-primary font-semibold flex items-center">
              AI is working
              <ThinkingDots />
            </p>
          </div>
        )}

        {feed.length === 0 ? (
          <div className="text-center py-10">
            <Bot className="h-9 w-9 text-muted-foreground/15 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">AI Employee is initializing…</p>
          </div>
        ) : (
          feed.map((item, i) => {
            const Icon = getIcon(item);
            return (
              <div
                key={item.id}
                className={cn(
                  "flex items-start gap-3 p-2.5 rounded-xl transition-all duration-200",
                  i === 0 && !item.real
                    ? "bg-muted/60 border border-border/40 animate-fade-in"
                    : "hover:bg-muted/40 border border-transparent"
                )}
              >
                <div className={cn("h-7 w-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5", getBg(item))}>
                  <Icon className={cn("h-3.5 w-3.5", getColor(item))} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs leading-snug font-medium">{item.text}</p>
                </div>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap mt-0.5">
                  {item.time ? formatDistanceToNow(item.time, { addSuffix: true }) : ''}
                </span>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}