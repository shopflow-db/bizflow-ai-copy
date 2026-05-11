import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Brain, Plus, Search, Sparkles, Loader2, User,
  Heart, MessageSquare, Calendar, DollarSign, Trash2, Tag
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const sentimentColors = {
  very_positive: 'text-emerald-500 bg-emerald-500/10',
  positive: 'text-green-500 bg-green-500/10',
  neutral: 'text-blue-500 bg-blue-500/10',
  negative: 'text-orange-500 bg-orange-500/10',
  very_negative: 'text-red-500 bg-red-500/10',
};

const sentimentEmoji = {
  very_positive: '😊',
  positive: '🙂',
  neutral: '😐',
  negative: '😕',
  very_negative: '😞',
};

export default function CustomerMemoryPage() {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ customer_name: '', customer_email: '', customer_phone: '', preferences: '', interaction_history: '', sentiment: 'neutral', lifetime_value: 0 });
  const qc = useQueryClient();

  const { data: memories = [] } = useQuery({
    queryKey: ['customer_memory'],
    queryFn: () => base44.entities.CustomerMemory.list('-created_date', 100),
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 100),
  });

  const createMemory = useMutation({
    mutationFn: (data) => base44.entities.CustomerMemory.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customer_memory'] }); setDialogOpen(false); toast.success('Customer memory saved'); },
  });

  const deleteMemory = useMutation({
    mutationFn: (id) => base44.entities.CustomerMemory.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customer_memory'] }); setSelectedCustomer(null); toast.success('Memory deleted'); },
  });

  const generateProfile = async (memory) => {
    setGenerating(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Based on this customer data, generate a concise AI profile summary (2-3 sentences) that would help a business owner understand this customer instantly.

Customer: ${memory.customer_name}
Email: ${memory.customer_email || 'N/A'}
Preferences: ${memory.preferences || 'N/A'}
Interaction History: ${memory.interaction_history || 'N/A'}
Sentiment: ${memory.sentiment}
Lifetime Value: $${memory.lifetime_value || 0}
Total Interactions: ${memory.total_interactions || 0}

Write a helpful, insightful summary. Mention key traits, preferences, and any recommendations for handling this customer.`,
    });
    await base44.entities.CustomerMemory.update(memory.id, { ai_profile_summary: result });
    qc.invalidateQueries({ queryKey: ['customer_memory'] });
    setGenerating(false);
    toast.success('AI profile generated');
  };

  const filtered = memories.filter(m =>
    m.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    m.customer_email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customer Memory</h1>
          <p className="text-sm text-muted-foreground">AI-powered customer intelligence and relationship history</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Customer Profile
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search customer memories..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {memories.length === 0 ? (
        <div className="text-center py-16">
          <Brain className="h-14 w-14 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No Customer Memory Yet</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">Add customer memory profiles to let the AI recognize and personalize interactions with returning customers.</p>
          <Button className="mt-4" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Create First Profile
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* List */}
          <div className="space-y-2">
            {filtered.map(m => (
              <Card
                key={m.id}
                className={cn("p-4 cursor-pointer transition-all hover:shadow-md border-border/60", selectedCustomer?.id === m.id && "ring-2 ring-primary border-primary/20")}
                onClick={() => setSelectedCustomer(m)}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">{m.customer_name?.charAt(0)?.toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{m.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{m.customer_email}</p>
                  </div>
                  <span className="text-lg">{sentimentEmoji[m.sentiment] || '😐'}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  {m.lifetime_value > 0 && (
                    <Badge variant="secondary" className="text-[10px] h-4">${m.lifetime_value?.toLocaleString()}</Badge>
                  )}
                  <Badge variant="secondary" className={cn("text-[10px] h-4", sentimentColors[m.sentiment])}>{m.sentiment?.replace(/_/g, ' ')}</Badge>
                </div>
              </Card>
            ))}
          </div>

          {/* Detail */}
          <div className="lg:col-span-2">
            {selectedCustomer ? (
              <Card className="border-border/60">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-base font-bold text-primary">{selectedCustomer.customer_name?.charAt(0)?.toUpperCase()}</span>
                      </div>
                      <div>
                        <CardTitle className="text-base">{selectedCustomer.customer_name}</CardTitle>
                        <p className="text-xs text-muted-foreground">{selectedCustomer.customer_email} · {selectedCustomer.customer_phone}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => generateProfile(selectedCustomer)} disabled={generating} className="text-xs">
                        {generating ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
                        AI Profile
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteMemory.mutate(selectedCustomer.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedCustomer.ai_profile_summary && (
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        <p className="text-xs font-semibold text-primary">AI Profile</p>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{selectedCustomer.ai_profile_summary}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { icon: MessageSquare, label: 'Interactions', value: selectedCustomer.total_interactions || 0 },
                      { icon: DollarSign, label: 'Lifetime Value', value: `$${(selectedCustomer.lifetime_value || 0).toLocaleString()}` },
                      { icon: Heart, label: 'Sentiment', value: sentimentEmoji[selectedCustomer.sentiment] + ' ' + (selectedCustomer.sentiment?.replace(/_/g, ' ') || 'neutral') },
                    ].map(s => (
                      <div key={s.label} className="p-3 rounded-lg bg-muted/50 text-center">
                        <p className="text-sm font-semibold">{s.value}</p>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {selectedCustomer.preferences && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Preferences</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{selectedCustomer.preferences}</p>
                    </div>
                  )}

                  {selectedCustomer.interaction_history && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Interaction History</p>
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{selectedCustomer.interaction_history}</p>
                    </div>
                  )}

                  {selectedCustomer.tags?.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap">
                      {selectedCustomer.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  )}

                  {selectedCustomer.last_interaction_date && (
                    <p className="text-xs text-muted-foreground">Last interaction: {format(new Date(selectedCustomer.last_interaction_date), 'MMM d, yyyy')}</p>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="flex items-center justify-center h-64 border-border/60">
                <div className="text-center">
                  <Brain className="h-10 w-10 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Select a customer to view their memory profile</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Customer Memory</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createMemory.mutate(form); }} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Customer Name *</Label>
                <Input value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} required />
              </div>
              <div>
                <Label>Email</Label>
                <Input value={form.customer_email} onChange={e => setForm({ ...form, customer_email: e.target.value })} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Preferences & Notes</Label>
              <Textarea value={form.preferences} onChange={e => setForm({ ...form, preferences: e.target.value })} rows={3} placeholder="Customer preferences, communication style, special requirements..." />
            </div>
            <div>
              <Label>Interaction History</Label>
              <Textarea value={form.interaction_history} onChange={e => setForm({ ...form, interaction_history: e.target.value })} rows={3} placeholder="Summary of past interactions..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Sentiment</Label>
                <select className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm" value={form.sentiment} onChange={e => setForm({ ...form, sentiment: e.target.value })}>
                  <option value="very_positive">Very Positive</option>
                  <option value="positive">Positive</option>
                  <option value="neutral">Neutral</option>
                  <option value="negative">Negative</option>
                  <option value="very_negative">Very Negative</option>
                </select>
              </div>
              <div>
                <Label>Lifetime Value ($)</Label>
                <Input type="number" value={form.lifetime_value} onChange={e => setForm({ ...form, lifetime_value: Number(e.target.value) })} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save Memory</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}