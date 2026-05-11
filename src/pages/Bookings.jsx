import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Check, X, CalendarCheck, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import BookingFormDialog from '@/components/bookings/BookingFormDialog';
import { toast } from 'sonner';

export default function Bookings() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const qc = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Booking.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); setDialogOpen(false); toast.success('Booking created'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Booking updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Booking.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookings'] }); toast.success('Booking deleted'); },
  });

  const filtered = bookings.filter(b => statusFilter === 'all' || b.status === statusFilter);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage appointments and service requests</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Booking
        </Button>
      </div>

      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
          <SelectItem value="declined">Declined</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      {filtered.length === 0 && !isLoading ? (
        <EmptyState icon={CalendarCheck} title="No bookings found" description="Create a booking to get started" actionLabel="New Booking" onAction={() => setDialogOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(booking => (
            <Card key={booking.id} className="p-5 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold">{booking.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{booking.service}</p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
              <div className="space-y-1 text-xs text-muted-foreground mb-4">
                <p>📅 {booking.date ? format(new Date(booking.date), 'MMM d, yyyy') : 'No date'}{booking.time ? ` at ${booking.time}` : ''}</p>
                {booking.customer_email && <p>✉️ {booking.customer_email}</p>}
                {booking.customer_phone && <p>📞 {booking.customer_phone}</p>}
                {booking.notes && <p className="pt-1 border-t border-border mt-2">{booking.notes}</p>}
              </div>
              <div className="flex items-center gap-2">
                {booking.status === 'pending' && (
                  <>
                    <Button size="sm" className="flex-1 h-8 text-xs" onClick={() => updateMutation.mutate({ id: booking.id, data: { status: 'approved' } })}>
                      <Check className="h-3 w-3 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 h-8 text-xs" onClick={() => updateMutation.mutate({ id: booking.id, data: { status: 'declined' } })}>
                      <X className="h-3 w-3 mr-1" /> Decline
                    </Button>
                  </>
                )}
                {booking.status === 'approved' && (
                  <Button size="sm" className="flex-1 h-8 text-xs" onClick={() => updateMutation.mutate({ id: booking.id, data: { status: 'completed' } })}>
                    Mark Complete
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(booking.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <BookingFormDialog open={dialogOpen} onOpenChange={setDialogOpen} onSubmit={(data) => createMutation.mutate(data)} />
    </div>
  );
}