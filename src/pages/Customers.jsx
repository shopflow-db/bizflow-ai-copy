import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Trash2, Pencil, Users } from 'lucide-react';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import CustomerFormDialog from '@/components/customers/CustomerFormDialog';
import { toast } from 'sonner';

export default function Customers() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Customer.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setDialogOpen(false); toast.success('Customer added'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Customer.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setDialogOpen(false); setEditCustomer(null); toast.success('Customer updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Customer.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); toast.success('Customer deleted'); },
  });

  const handleSubmit = (formData) => {
    if (editCustomer) {
      updateMutation.mutate({ id: editCustomer.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-muted-foreground mt-1">Your customer database</p>
        </div>
        <Button onClick={() => { setEditCustomer(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Add Customer
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search customers..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 && !isLoading ? (
        <EmptyState icon={Users} title="No customers found" description="Add customers to build your database" actionLabel="Add Customer" onAction={() => setDialogOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(customer => (
            <Card key={customer.id} className="p-5 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{customer.name?.charAt(0)?.toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{customer.name}</p>
                    <p className="text-xs text-muted-foreground">{customer.email}</p>
                  </div>
                </div>
                <StatusBadge status={customer.status} />
              </div>
              {customer.phone && <p className="text-xs text-muted-foreground mb-1">📞 {customer.phone}</p>}
              {customer.address && <p className="text-xs text-muted-foreground mb-2">📍 {customer.address}</p>}
              {customer.total_spent > 0 && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-3">💰 ${customer.total_spent.toLocaleString()} spent</p>
              )}
              {customer.notes && <p className="text-xs text-muted-foreground border-t border-border pt-2 mt-2 line-clamp-2">{customer.notes}</p>}
              <div className="flex justify-end gap-1 mt-3">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditCustomer(customer); setDialogOpen(true); }}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(customer.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CustomerFormDialog open={dialogOpen} onOpenChange={setDialogOpen} onSubmit={handleSubmit} editCustomer={editCustomer} />
    </div>
  );
}