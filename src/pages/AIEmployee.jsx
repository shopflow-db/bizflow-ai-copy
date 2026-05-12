import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Bot, Send, Sparkles, Loader2, User, Plus, Search,
  MessageSquare, Clock, CheckCircle, Zap, ArrowRight, Phone, Calendar
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const TypingDots = () => (
  <div className="flex items-center gap-1 px-4 py-3 rounded-2xl rounded-tl-sm bg-muted w-fit">
    {[0, 150, 300].map(d => (
      <span key={d} className="h-2 w-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: `${d}ms` }} />
    ))}
  </div>
);

async function logActivity(qc, action_type, description, entity_type, entity_name, outcome = 'success') {
  try {
    await base44.entities.AIActivityLog.create({ action_type, description, entity_type, entity_name, outcome });
    qc.invalidateQueries({ queryKey: ['ai_activity'] });
  } catch (_) {}
}

export default function AIEmployee() {
  const [selectedConv, setSelectedConv] = useState(null);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [newClientOpen, setNewClientOpen] = useState(false);
  const [newClientForm, setNewClientForm] = useState({ client_name: '', client_email: '', client_phone: '', initial_message: '' });
  const messagesEndRef = useRef(null);
  const qc = useQueryClient();

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => base44.entities.ClientConversation.list('-updated_date', 100),
  });
  const { data: faqs = [] } = useQuery({ queryKey: ['faqs'], queryFn: () => base44.entities.FAQ.list() });
  const { data: bookings = [] } = useQuery({ queryKey: ['bookings'], queryFn: () => base44.entities.Booking.list('-created_date', 20) });
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: () => base44.entities.Lead.list('-created_date', 20) });

  const updateConv = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ClientConversation.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['conversations'] }),
  });

  const createConv = useMutation({
    mutationFn: (data) => base44.entities.ClientConversation.create(data),
    onSuccess: (newConv) => {
      qc.invalidateQueries({ queryKey: ['conversations'] });
      setSelectedConv(newConv);
      setNewClientOpen(false);
      setNewClientForm({ client_name: '', client_email: '', client_phone: '', initial_message: '' });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages, loading]);

  const sendMessage = async () => {
    if (!inputVal.trim() || loading || !selectedConv) return;
    const userMsg = { role: 'client', content: inputVal, timestamp: new Date().toISOString() };
    const updatedMessages = [...(selectedConv.messages || []), userMsg];
    setInputVal('');
    setLoading(true);

    const updated = { ...selectedConv, messages: updatedMessages, last_message_at: new Date().toISOString() };
    setSelectedConv(updated);
    await updateConv.mutateAsync({ id: selectedConv.id, data: { messages: updatedMessages, status: 'active', last_message_at: new Date().toISOString() } });

    const faqCtx = faqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
    const history = updatedMessages.slice(-8).map(m => `${m.role === 'client' ? selectedConv.client_name : 'AI Employee'}: ${m.content}`).join('\n');
    const recentBookings = bookings.slice(0, 3).map(b => `${b.service} on ${b.date} [${b.status}]`).join(', ');

    const aiReply = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an autonomous AI Employee for a professional service business. You handle all client communications with intelligence, warmth, and efficiency.

CLIENT: ${selectedConv.client_name} (${selectedConv.client_email || 'no email'})

BUSINESS KNOWLEDGE:
${faqCtx || 'General service business. Be helpful about bookings, services, and pricing.'}

RECENT BOOKINGS CONTEXT: ${recentBookings || 'None'}

CONVERSATION HISTORY:
${history}

CLIENT'S LATEST MESSAGE: ${userMsg.content}

INSTRUCTIONS:
- Respond naturally as a professional AI assistant
- If client wants to book → confirm their preferred date/time and say "I'll create your booking now"
- If client asks about availability → suggest 2-3 realistic time slots
- If client has a complaint → empathize and offer solution
- Keep response concise (2-4 sentences unless detail is needed)
- Use markdown sparingly (only for lists if needed)
- Sound human, not robotic`,
    });

    const aiMsg = { role: 'ai', content: aiReply, timestamp: new Date().toISOString() };
    const finalMessages = [...updatedMessages, aiMsg];
    const finalConv = { ...updated, messages: finalMessages };
    setSelectedConv(finalConv);
    await updateConv.mutateAsync({ id: selectedConv.id, data: { messages: finalMessages, last_message_at: new Date().toISOString() } });

    // Check if booking intent
    const bookingKeywords = ['book', 'appointment', 'schedule', 'reserve', 'slot'];
    if (bookingKeywords.some(kw => userMsg.content.toLowerCase().includes(kw))) {
      await logActivity(qc, 'booking_created', `AI Employee handled booking inquiry from ${selectedConv.client_name}`, 'booking', selectedConv.client_name);
    } else {
      await logActivity(qc, 'message_sent', `AI Employee responded to ${selectedConv.client_name}`, 'message', selectedConv.client_name);
    }

    setLoading(false);
  };

  const startNewConversation = async () => {
    const initialMessages = [];
    if (newClientForm.initial_message) {
      initialMessages.push({ role: 'client', content: newClientForm.initial_message, timestamp: new Date().toISOString() });
    }
    await createConv.mutateAsync({
      client_name: newClientForm.client_name,
      client_email: newClientForm.client_email,
      client_phone: newClientForm.client_phone,
      messages: initialMessages,
      status: 'active',
      last_message_at: new Date().toISOString(),
    });
    await logActivity(qc, 'lead_captured', `New client conversation started with ${newClientForm.client_name}`, 'customer', newClientForm.client_name);
    toast.success('Conversation started');
  };

  const filtered = conversations.filter(c =>
    c.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.client_email?.toLowerCase().includes(search.toLowerCase())
  );

  const getLastMessage = (conv) => {
    const msgs = conv.messages || [];
    return msgs[msgs.length - 1];
  };

  return (
    <div className="h-[calc(100vh-88px)] flex flex-col gap-0 animate-slide-in max-w-7xl mx-auto">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-medium text-success uppercase tracking-wider">AI Employee Online</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Client Communication Hub</h1>
          <p className="text-sm text-muted-foreground">AI handles every client conversation automatically</p>
        </div>
        <Button onClick={() => setNewClientOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Conversation
        </Button>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Sidebar: conversation list */}
        <div className="w-72 shrink-0 flex flex-col gap-2 min-h-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input placeholder="Search clients..." className="pl-8 h-9 bg-muted/50 border-0" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 scrollbar-thin pr-0.5">
            {filtered.length === 0 ? (
              <div className="text-center py-10">
                <MessageSquare className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No conversations yet</p>
                <Button size="sm" variant="outline" className="mt-3 text-xs" onClick={() => setNewClientOpen(true)}>Start one</Button>
              </div>
            ) : filtered.map(conv => {
              const last = getLastMessage(conv);
              const isSelected = selectedConv?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConv(conv)}
                  className={cn(
                    "w-full text-left p-3 rounded-xl transition-all border",
                    isSelected
                      ? "bg-primary/10 border-primary/20 ring-1 ring-primary/20"
                      : "bg-card border-border/60 hover:border-primary/10 hover:bg-muted/30"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary mt-0.5">
                      {conv.client_name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-sm font-semibold truncate">{conv.client_name}</p>
                        <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", conv.status === 'active' ? 'bg-success' : 'bg-muted-foreground/30')} />
                      </div>
                      {last && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {last.role === 'ai' ? '🤖 ' : '👤 '}{last.content}
                        </p>
                      )}
                      {conv.last_message_at && (
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 min-w-0 flex flex-col">
          {!selectedConv ? (
            <Card className="flex-1 flex items-center justify-center border-border/60">
              <div className="text-center">
                <div className="h-16 w-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 glow">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold">AI Employee Ready</h3>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">Select a conversation or start a new one. The AI handles all responses automatically.</p>
                <Button className="mt-4" onClick={() => setNewClientOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" /> New Conversation
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="flex-1 flex flex-col overflow-hidden border-border/60">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {selectedConv.client_name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{selectedConv.client_name}</p>
                    <p className="text-xs text-muted-foreground">{selectedConv.client_email || selectedConv.client_phone || 'Client'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs text-success border-success/30 bg-success/5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success mr-1.5 animate-pulse" />
                    AI Active
                  </Badge>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {(!selectedConv.messages || selectedConv.messages.length === 0) && (
                  <div className="text-center py-8">
                    <p className="text-xs text-muted-foreground">Conversation started. Send a message to begin.</p>
                  </div>
                )}
                {(selectedConv.messages || []).map((msg, i) => (
                  <div key={i} className={cn("flex gap-2.5", msg.role === 'client' ? "justify-end" : "justify-start")}>
                    {msg.role === 'ai' && (
                      <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center shrink-0 mt-0.5">
                        <Zap className="h-3.5 w-3.5 text-white" />
                      </div>
                    )}
                    <div className={cn("max-w-[75%] space-y-0.5", msg.role === 'client' && "items-end flex flex-col")}>
                      <div className={cn(
                        "px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'client'
                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                          : "bg-muted rounded-tl-sm"
                      )}>
                        {msg.role === 'ai' ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none [&>p]:my-0.5 [&>ul]:my-0.5">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        ) : msg.content}
                      </div>
                      <p className="text-[10px] text-muted-foreground px-1">
                        {msg.role === 'ai' ? 'AI Employee' : selectedConv.client_name} · {msg.timestamp ? format(new Date(msg.timestamp), 'h:mm a') : ''}
                      </p>
                    </div>
                    {msg.role === 'client' && (
                      <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-2.5">
                    <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                      <Zap className="h-3.5 w-3.5 text-white" />
                    </div>
                    <TypingDots />
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="px-4 pb-4 pt-2 border-t border-border">
                <div className="flex gap-2">
                  <Input
                    value={inputVal}
                    onChange={e => setInputVal(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder={`Message as ${selectedConv.client_name}...`}
                    className="flex-1 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                    disabled={loading}
                  />
                  <Button onClick={sendMessage} disabled={loading || !inputVal.trim()} size="icon" className="gradient-primary border-0 shrink-0">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1.5 text-center">Simulating client message — AI Employee responds automatically</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* New Conversation Dialog */}
      <Dialog open={newClientOpen} onOpenChange={setNewClientOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Start Client Conversation</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); startNewConversation(); }} className="space-y-4">
            <div>
              <Label>Client Name *</Label>
              <Input value={newClientForm.client_name} onChange={e => setNewClientForm({ ...newClientForm, client_name: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Email</Label>
                <Input type="email" value={newClientForm.client_email} onChange={e => setNewClientForm({ ...newClientForm, client_email: e.target.value })} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={newClientForm.client_phone} onChange={e => setNewClientForm({ ...newClientForm, client_phone: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Initial Message (optional)</Label>
              <Input value={newClientForm.initial_message} onChange={e => setNewClientForm({ ...newClientForm, initial_message: e.target.value })} placeholder="e.g. Hi, I'd like to book an appointment" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setNewClientOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createConv.isPending}>
                {createConv.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Start Conversation
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}