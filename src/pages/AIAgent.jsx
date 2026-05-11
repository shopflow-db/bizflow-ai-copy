import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Bot, Send, Sparkles, Plus, Trash2, Loader2,
  HelpCircle, Settings, Brain, Zap, User, RefreshCw, X
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-4 py-2.5 rounded-2xl rounded-tl-sm bg-muted w-fit">
    <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
    <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
    <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
  </div>
);

export default function AIAgent() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm NexusAI, your intelligent business assistant. I can help you manage leads, bookings, customer queries, and automate your operations. What would you like to do today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [faqDialogOpen, setFaqDialogOpen] = useState(false);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: '' });
  const messagesEndRef = useRef(null);
  const qc = useQueryClient();

  const { data: faqs = [] } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => base44.entities.FAQ.list('-created_date', 100),
  });
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: () => base44.entities.Lead.list('-created_date', 20) });
  const { data: bookings = [] } = useQuery({ queryKey: ['bookings'], queryFn: () => base44.entities.Booking.list('-created_date', 20) });
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: () => base44.entities.Customer.list('-created_date', 20) });

  const createFaq = useMutation({
    mutationFn: (data) => base44.entities.FAQ.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['faqs'] }); setFaqDialogOpen(false); setFaqForm({ question: '', answer: '', category: '' }); toast.success('FAQ added to knowledge base'); },
  });
  const deleteFaq = useMutation({
    mutationFn: (id) => base44.entities.FAQ.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['faqs'] }); },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const faqContext = faqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
    const recentLeads = leads.slice(0, 5).map(l => `${l.name} (${l.email}) - ${l.status}`).join(', ');
    const recentBookings = bookings.slice(0, 5).map(b => `${b.customer_name}: ${b.service} on ${b.date} [${b.status}]`).join(', ');
    const conversationHistory = messages.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`).join('\n');

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are NexusAI, an advanced AI business assistant for a local business. You are intelligent, concise, helpful, and proactive.

CURRENT BUSINESS DATA:
- Total Leads: ${leads.length} | Recent: ${recentLeads || 'none'}
- Total Bookings: ${bookings.length} | Recent: ${recentBookings || 'none'}
- Total Customers: ${customers.length}

FAQ KNOWLEDGE BASE:
${faqContext || 'No FAQs added yet.'}

CONVERSATION HISTORY:
${conversationHistory}

User's latest message: ${input}

Respond naturally and helpfully. If they ask about bookings, leads, or customers, use the data provided. Keep responses concise but informative. Use markdown for formatting when appropriate. If you recommend an action (like calling a customer or sending a follow-up), be specific.`,
    });

    setMessages(prev => [...prev, { role: 'assistant', content: result, timestamp: new Date() }]);

    // Log the AI interaction
    await base44.entities.AIInteraction.create({
      channel: 'chat',
      messages: [...messages, userMsg, { role: 'assistant', content: result }],
      status: 'resolved',
      intent: 'general_inquiry',
      ai_handled: true,
      duration_minutes: 1
    });

    setLoading(false);
  };

  const quickPrompts = [
    "Who are my hottest leads right now?",
    "What bookings need approval today?",
    "Suggest a follow-up message for cold leads",
    "Give me a business performance summary",
    "Draft a reminder for tomorrow's appointments",
  ];

  return (
    <div className="space-y-5 max-w-7xl mx-auto animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-medium text-success uppercase tracking-wider">AI Online</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">AI Agent</h1>
          <p className="text-sm text-muted-foreground">Your autonomous business intelligence system</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'chat' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground")}
          >
            <Bot className="h-4 w-4 inline mr-1.5" /> Chat
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'knowledge' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground")}
          >
            <Brain className="h-4 w-4 inline mr-1.5" /> Knowledge Base
          </button>
        </div>
      </div>

      {activeTab === 'chat' ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 h-[calc(100vh-220px)] min-h-[500px]">
          {/* Chat */}
          <div className="lg:col-span-3 flex flex-col">
            <Card className="flex-1 flex flex-col overflow-hidden border-border/60">
              <div className="flex items-center gap-3 p-4 border-b border-border">
                <div className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center glow-sm">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">NexusAI Assistant</p>
                  <p className="text-xs text-muted-foreground">Trained on your business data</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 text-xs text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                  Online
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                {messages.map((msg, i) => (
                  <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "justify-end" : "justify-start")}>
                    {msg.role === 'assistant' && (
                      <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0 mt-0.5">
                        <Zap className="h-4 w-4 text-white" />
                      </div>
                    )}
                    <div className={cn("max-w-[80%] space-y-1", msg.role === 'user' && "items-end flex flex-col")}>
                      <div className={cn(
                        "px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'user'
                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                          : "bg-muted rounded-tl-sm"
                      )}>
                        {msg.role === 'assistant' ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none [&>p]:my-1 [&>ul]:my-1 [&>ol]:my-1">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        ) : msg.content}
                      </div>
                      <p className="text-[10px] text-muted-foreground px-1">
                        {format(msg.timestamp, 'h:mm a')}
                      </p>
                    </div>
                    {msg.role === 'user' && (
                      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                      <Zap className="h-4 w-4 text-white" />
                    </div>
                    <TypingIndicator />
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-border">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Ask anything about your business..."
                    className="flex-1 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                    disabled={loading}
                  />
                  <Button onClick={sendMessage} disabled={loading || !input.trim()} className="gradient-primary border-0 glow-sm">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Quick prompts + stats */}
          <div className="space-y-4">
            <Card className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {quickPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(p); }}
                    className="w-full text-left text-xs p-2.5 rounded-lg bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </CardContent>
            </Card>
            <Card className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Session Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Messages</span>
                  <span className="font-medium">{messages.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">FAQs loaded</span>
                  <span className="font-medium">{faqs.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Data points</span>
                  <span className="font-medium">{leads.length + bookings.length + customers.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <Card className="border-border/60">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-primary" /> FAQ Knowledge Base
                  </CardTitle>
                  <Button size="sm" onClick={() => setFaqDialogOpen(true)}>
                    <Plus className="h-3.5 w-3.5 mr-1.5" /> Add FAQ
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {faqs.length === 0 ? (
                  <div className="text-center py-12">
                    <Brain className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">Add FAQs to train the AI on your business</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {faqs.map(faq => (
                      <div key={faq.id} className="group p-4 rounded-xl border border-border/60 hover:border-primary/20 hover:bg-primary/2 transition-all">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{faq.question}</p>
                            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{faq.answer}</p>
                            {faq.category && (
                              <Badge variant="secondary" className="mt-2 text-[10px] h-4">{faq.category}</Badge>
                            )}
                          </div>
                          <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => deleteFaq.mutate(faq.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> AI Capabilities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Answer customer questions', active: true },
                  { label: 'Manage bookings via chat', active: true },
                  { label: 'Lead qualification', active: true },
                  { label: 'Follow-up automation', active: true },
                  { label: 'Voice call simulation', active: true },
                  { label: 'Memory & personalization', active: faqs.length > 0 },
                ].map((cap, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-sm">
                    <span className={cn("h-2 w-2 rounded-full", cap.active ? "bg-success" : "bg-muted-foreground/30")} />
                    <span className={cap.active ? "text-foreground" : "text-muted-foreground"}>{cap.label}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Dialog open={faqDialogOpen} onOpenChange={setFaqDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add to Knowledge Base</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createFaq.mutate(faqForm); }} className="space-y-4">
            <div>
              <Label>Question *</Label>
              <Input value={faqForm.question} onChange={e => setFaqForm({ ...faqForm, question: e.target.value })} required />
            </div>
            <div>
              <Label>Answer *</Label>
              <Textarea value={faqForm.answer} onChange={e => setFaqForm({ ...faqForm, answer: e.target.value })} rows={4} required />
            </div>
            <div>
              <Label>Category</Label>
              <Input value={faqForm.category} onChange={e => setFaqForm({ ...faqForm, category: e.target.value })} placeholder="e.g. Pricing, Hours, Services" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFaqDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Add to Knowledge Base</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}