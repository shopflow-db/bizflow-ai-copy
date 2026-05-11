import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const initialForm = { customer_name: '', customer_email: '', customer_phone: '', service: '', date: '', time: '', notes: '' };

export default function BookingFormDialog({ open, onOpenChange, onSubmit, editBooking }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    setForm(editBooking || initialForm);
  }, [editBooking, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editBooking ? 'Edit Booking' : 'New Booking'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label>Customer Name *</Label>
              <Input value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} required />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.customer_email} onChange={e => setForm({...form, customer_email: e.target.value})} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.customer_phone} onChange={e => setForm({...form, customer_phone: e.target.value})} />
            </div>
            <div className="col-span-2">
              <Label>Service *</Label>
              <Input value={form.service} onChange={e => setForm({...form, service: e.target.value})} required />
            </div>
            <div>
              <Label>Date *</Label>
              <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
            </div>
            <div>
              <Label>Time</Label>
              <Input type="time" value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
            </div>
            <div className="col-span-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{editBooking ? 'Update' : 'Create Booking'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}