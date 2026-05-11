import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MessageSquare, Send, Archive, Sparkles, Loader2, Mail, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import StatusBadge from '@/components/shared/StatusBadge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function Messages() {
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [newMsgOpen, setNewMsgOpen] = useState(false);
  const [newMsg, setNewMsg] = useState({ from_name: '', from_email: '', subject: '', body: '' });
  const qc = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => base44.entities.Message.list('-created_date', 100),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Message.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Message.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['messages'] }); setNewMsgOpen(false); setNewMsg({ from_name: '', from_email: '', subject: '', body: '' }); toast.success('Message created'); },
  });

  const handleSelect = (msg) => {
    setSelected(msg);
    setReply(msg.reply || '');
    if (msg.status === 'unread') updateMutation.mutate({ id: msg.id, data: { status: 'read' } });
  };

  const handleReply = () => {
    if (!reply.trim()) return;
    updateMutation.mutate({ id: selected.id, data: { reply, status: 'replied' } });
    setSelected(prev => ({ ...prev, reply, status: 'replied' }));
    toast.success('Reply saved');
  };

  const generateAiReply = async () => {
    setAiLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a helpful, professional business assistant. Write a concise, warm reply to this customer message. 2-4 sentences max.

Customer: ${selected.from_name}
Subject: ${selected.subject || 'General inquiry'}
Message: ${selected.body}

Write only the reply text, no greeting prefix needed.`,
    });
    setReply(result);
    setAiLoading(false);
  };

  const unread = messages.filter(m => m.status === 'unread').length;

  return (
    <div className="space-y-5 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
            {unread > 0 && <span className="h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">{unread}</span>}
          </div>
          <p className="text-sm text-muted-foreground">Customer communications with AI-assisted replies</p>
        </div>
        <Button onClick={() => setNewMsgOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Message
        </Button>
      </div>

      {messages.length === 0 && !isLoading ? (
        <div className="text-center py-16">
          <MessageSquare className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
          <h3 className="text-base font-semibold">No messages yet</h3>
          <p className="text-sm text-muted-foreground mt-1">Customer messages will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 h-[calc(100vh-220px)] min-h-[500px]">
          {/* List */}
          <div className="lg:col-span-2 space-y-1 overflow-y-auto scrollbar-thin pr-1">
            {messages.map(msg => (
              <Card
                key={msg.id}
                className={cn(
                  "p-3.5 cursor-pointer transition-all hover:shadow-sm border-border/60",
                  selected?.id === msg.id && "ring-2 ring-primary border-primary/20",
                  msg.status === 'unread' && "border-l-4 border-l-primary"
                )}
                onClick={() => handleSelect(msg)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={cn("text-sm truncate", msg.status === 'unread' ? "font-semibold" : "font-medium")}>{msg.from_name}</p>
                      {msg.status === 'unread' && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{msg.subject || 'No subject'}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{msg.body}</p>
                  </div>
                  <StatusBadge status={msg.status} />
                </div>
                {msg.created_date && <p className="text-[10px] text-muted-foreground mt-1.5">{format(new Date(msg.created_date), 'MMM d, h:mm a')}</p>}
              </Card>
            ))}
          </div>

          {/* Detail */}
          <div className="lg:col-span-3">
            {selected ? (
              <Card className="h-full flex flex-col border-border/60">
                <div className="p-5 border-b border-border flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{selected.from_name}</h3>
                    <p className="text-sm text-muted-foreground">{selected.from_email}</p>
                    {selected.subject && <p className="text-sm font-medium mt-1">{selected.subject}</p>}
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateMutation.mutate({ id: selected.id, data: { status: 'archived' } })}>
                    <Archive className="h-4 w-4" />
                  </Button>
                </div>
                <div className="p-5 flex-1 overflow-y-auto">
                  <div className="bg-muted/50 rounded-xl p-4 mb-5">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{selected.body}</p>
                  </div>
                  {selected.reply && (
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 mb-4">
                      <p className="text-xs font-medium text-primary mb-1.5">Your reply:</p>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{selected.reply}</p>
                    </div>
                  )}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Reply</p>
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={generateAiReply} disabled={aiLoading}>
                        {aiLoading ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
                        AI Write Reply
                      </Button>
                    </div>
                    <Textarea value={reply} onChange={e => setReply(e.target.value)} placeholder="Type your reply..." rows={4} className="resize-none" />
                    <Button onClick={handleReply} disabled={!reply.trim()} className="w-full">
                      <Send className="h-4 w-4 mr-2" /> Send Reply
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="h-full flex flex-col items-center justify-center border-border/60">
                <Mail className="h-12 w-12 text-muted-foreground/20 mb-3" />
                <p className="text-sm text-muted-foreground">Select a message to view and reply</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* New Message Dialog */}
      <Dialog open={newMsgOpen} onOpenChange={setNewMsgOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Create Message</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createMutation.mutate(newMsg); }} className="space-y-3">
            <div>
              <Label>From Name *</Label>
              <Input value={newMsg.from_name} onChange={e => setNewMsg({ ...newMsg, from_name: e.target.value })} required />
            </div>
            <div>
              <Label>From Email</Label>
              <Input type="email" value={newMsg.from_email} onChange={e => setNewMsg({ ...newMsg, from_email: e.target.value })} />
            </div>
            <div>
              <Label>Subject</Label>
              <Input value={newMsg.subject} onChange={e => setNewMsg({ ...newMsg, subject: e.target.value })} />
            </div>
            <div>
              <Label>Message *</Label>
              <Textarea value={newMsg.body} onChange={e => setNewMsg({ ...newMsg, body: e.target.value })} rows={4} required />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setNewMsgOpen(false)}>Cancel</Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}