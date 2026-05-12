import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChevronLeft, ChevronRight, CalendarCheck, Clock, Plus, Check, X
} from 'lucide-react';
import StatusBadge from '@/components/shared/StatusBadge';
import { cn } from '@/lib/utils';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, isSameMonth, addMonths, subMonths, startOfWeek, endOfWeek, isToday
} from 'date-fns';
import { toast } from 'sonner';

const statusColors = {
  pending: 'bg-amber-500',
  approved: 'bg-success',
  completed: 'bg-blue-500',
  declined: 'bg-destructive',
  cancelled: 'bg-muted-foreground',
};

export default function BookingCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());
  const qc = useQueryClient();

  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 200),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Booking updated'); },
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const allDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const getBookingsForDay = (day) =>
    bookings.filter(b => b.date && isSameDay(new Date(b.date), day));

  const selectedDayBookings = getBookingsForDay(selectedDay);

  const stats = {
    thisMonth: bookings.filter(b => b.date && isSameMonth(new Date(b.date), currentMonth)).length,
    pending: bookings.filter(b => b.status === 'pending').length,
    approved: bookings.filter(b => b.status === 'approved').length,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Booking Calendar</h1>
          <p className="text-sm text-muted-foreground">Full scheduling overview — AI manages confirmations automatically</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {[
            { color: 'bg-amber-500', label: 'Pending' },
            { color: 'bg-success', label: 'Approved' },
            { color: 'bg-blue-500', label: 'Completed' },
            { color: 'bg-destructive', label: 'Declined' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full", s.color)} />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'This Month', value: stats.thisMonth, color: 'text-primary' },
          { label: 'Pending Approval', value: stats.pending, color: 'text-amber-500' },
          { label: 'Confirmed', value: stats.approved, color: 'text-success' },
        ].map(s => (
          <Card key={s.label} className="p-4 border-border/60 text-center">
            <p className={cn("text-3xl font-bold", s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">
                  {format(currentMonth, 'MMMM yyyy')}
                </CardTitle>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 px-3 text-xs" onClick={() => setCurrentMonth(new Date())}>Today</Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Day headers */}
              <div className="grid grid-cols-7 mb-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
                ))}
              </div>
              {/* Days grid */}
              <div className="grid grid-cols-7 gap-px bg-border/30 rounded-lg overflow-hidden">
                {allDays.map(day => {
                  const dayBookings = getBookingsForDay(day);
                  const isSelected = isSameDay(day, selectedDay);
                  const isCurrentMonth = isSameMonth(day, currentMonth);
                  const dayIsToday = isToday(day);
                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDay(day)}
                      className={cn(
                        "relative min-h-[72px] p-1.5 text-left transition-colors bg-card",
                        !isCurrentMonth && "opacity-30",
                        isSelected && "ring-2 ring-inset ring-primary",
                        !isSelected && "hover:bg-muted/40",
                      )}
                    >
                      <span className={cn(
                        "text-xs font-medium h-6 w-6 flex items-center justify-center rounded-full",
                        dayIsToday ? "bg-primary text-primary-foreground" : "text-foreground"
                      )}>
                        {format(day, 'd')}
                      </span>
                      <div className="mt-0.5 space-y-0.5">
                        {dayBookings.slice(0, 3).map(b => (
                          <div
                            key={b.id}
                            className={cn("h-1.5 rounded-full", statusColors[b.status] || 'bg-muted-foreground')}
                            title={`${b.customer_name} - ${b.service}`}
                          />
                        ))}
                        {dayBookings.length > 3 && (
                          <p className="text-[9px] text-muted-foreground">+{dayBookings.length - 3} more</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Day detail */}
        <div>
          <Card className="border-border/60 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                {isToday(selectedDay) ? 'Today' : format(selectedDay, 'EEE, MMM d')}
                <span className="ml-2 text-xs font-normal text-muted-foreground">{selectedDayBookings.length} booking{selectedDayBookings.length !== 1 ? 's' : ''}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDayBookings.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarCheck className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No bookings this day</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayBookings
                    .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
                    .map(b => (
                      <div key={b.id} className="p-3 rounded-xl border border-border/60 hover:border-primary/20 transition-colors">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div>
                            <p className="text-sm font-semibold">{b.customer_name}</p>
                            <p className="text-xs text-primary font-medium">{b.service}</p>
                          </div>
                          <StatusBadge status={b.status} />
                        </div>
                        {b.time && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                            <Clock className="h-3 w-3" /> {b.time}
                          </div>
                        )}
                        {b.status === 'pending' && (
                          <div className="flex gap-1.5 mt-2">
                            <Button size="sm" className="flex-1 h-7 text-xs" onClick={() => updateMutation.mutate({ id: b.id, data: { status: 'approved' } })}>
                              <Check className="h-3 w-3 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1 h-7 text-xs" onClick={() => updateMutation.mutate({ id: b.id, data: { status: 'declined' } })}>
                              <X className="h-3 w-3 mr-1" /> Decline
                            </Button>
                          </div>
                        )}
                        {b.status === 'approved' && (
                          <Button size="sm" variant="outline" className="w-full h-7 text-xs mt-2" onClick={() => updateMutation.mutate({ id: b.id, data: { status: 'completed' } })}>
                            <Check className="h-3 w-3 mr-1" /> Mark Complete
                          </Button>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}