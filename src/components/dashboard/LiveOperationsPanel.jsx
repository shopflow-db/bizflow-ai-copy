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
    <Card className="border-border/60 relative overflow-hidden">
      {/* Subtle animated background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/3 rounded-full blur-3xl animate-pulse-slow" />
      </div>

      <CardHeader className="pb-3 relative">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            <Activity className="h-4 w-4 text-primary" />
            AI Employee Live Operations
          </CardTitle>
          <Link to="/activity-log" className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline">
            Full log <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Quick ops stats */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[
            { label: 'Active Convos', value: activeConvos, icon: MessageSquare, color: 'text-blue-400' },
            { label: 'Pending Books', value: pendingBookings, icon: CalendarCheck, color: 'text-yellow-400' },
            { label: 'Calls Done', value: completedCalls, icon: Phone, color: 'text-pink-400' },
          ].map(s => (
            <div key={s.label} className="bg-muted/60 rounded-lg p-2 text-center">
              <s.icon className={cn("h-3.5 w-3.5 mx-auto mb-0.5", s.color)} />
              <p className="text-sm font-bold">{s.value}</p>
              <p className="text-[9px] text-muted-foreground leading-tight">{s.label}</p>
            </div>
          ))}
        </div>
      </CardHeader>

      <CardContent className="relative space-y-1 max-h-72 overflow-y-auto scrollbar-thin" ref={feedRef}>
        {/* Processing indicator */}
        {isProcessing && (
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-primary/5 border border-primary/20 mb-2 animate-fade-in">
            <div className="h-6 w-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
              <Bot className="h-3 w-3 text-primary" />
            </div>
            <p className="text-xs text-primary font-medium flex items-center">
              AI is working
              <ThinkingDots />
            </p>
          </div>
        )}

        {feed.length === 0 ? (
          <div className="text-center py-8">
            <Bot className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">AI Employee is initializing…</p>
          </div>
        ) : (
          feed.map((item, i) => {
            const Icon = getIcon(item);
            return (
              <div
                key={item.id}
                className={cn(
                  "flex items-start gap-2.5 p-2 rounded-lg transition-all",
                  i === 0 && !item.real ? "bg-muted/70 animate-fade-in" : "hover:bg-muted/40"
                )}
              >
                <div className={cn("h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5", getBg(item))}>
                  <Icon className={cn("h-3 w-3", getColor(item))} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs leading-snug">{item.text}</p>
                </div>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap">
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