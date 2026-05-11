import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Send, Archive, Sparkles, Loader2, Mail } from 'lucide-react';
import StatusBadge from '@/components/shared/StatusBadge';
import EmptyState from '@/components/shared/EmptyState';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function Messages() {
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const qc = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => base44.entities.Message.list('-created_date', 100),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Message.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] }),
  });

  const handleSelect = (msg) => {
    setSelected(msg);
    setReply(msg.reply || '');
    if (msg.status === 'unread') {
      updateMutation.mutate({ id: msg.id, data: { status: 'read' } });
    }
  };

  const handleReply = () => {
    if (!reply.trim()) return;
    updateMutation.mutate({ id: selected.id, data: { reply, status: 'replied' } });
    toast.success('Reply saved');
  };

  const generateAiReply = async () => {
    setAiLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a helpful business assistant. Generate a professional, friendly reply to this customer message.
      
Customer name: ${selected.from_name}
Subject: ${selected.subject || 'General inquiry'}
Message: ${selected.body}

Write a concise, helpful reply. Be professional but warm.`,
    });
    setReply(result);
    setAiLoading(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground mt-1">Customer inquiries and communications</p>
      </div>

      {messages.length === 0 && !isLoading ? (
        <EmptyState icon={MessageSquare} title="No messages yet" description="Messages from customers will appear here" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-2">
            {messages.map(msg => (
              <Card
                key={msg.id}
                className={cn(
                  "p-4 cursor-pointer transition-all hover:shadow-md",
                  selected?.id === msg.id && "ring-2 ring-primary",
                  msg.status === 'unread' && "border-l-4 border-l-primary"
                )}
                onClick={() => handleSelect(msg)}
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{msg.from_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{msg.subject || 'No subject'}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{msg.body}</p>
                  </div>
                  <StatusBadge status={msg.status} />
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-3">
            {selected ? (
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{selected.from_name}</h3>
                    <p className="text-sm text-muted-foreground">{selected.from_email}</p>
                    {selected.subject && <p className="text-sm font-medium mt-1">{selected.subject}</p>}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => updateMutation.mutate({ id: selected.id, data: { status: 'archived' } })}>
                    <Archive className="h-4 w-4" />
                  </Button>
                </div>
                <div className="bg-muted rounded-lg p-4 mb-4">
                  <p className="text-sm whitespace-pre-wrap">{selected.body}</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">Reply</p>
                    <Button variant="outline" size="sm" onClick={generateAiReply} disabled={aiLoading}>
                      {aiLoading ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
                      AI Suggest
                    </Button>
                  </div>
                  <Textarea value={reply} onChange={e => setReply(e.target.value)} placeholder="Type your reply..." rows={4} />
                  <Button onClick={handleReply} disabled={!reply.trim()}>
                    <Send className="h-4 w-4 mr-2" /> Send Reply
                  </Button>
                </div>
                {selected.reply && selected.status === 'replied' && (
                  <div className="mt-4 bg-primary/5 rounded-lg p-4 border border-primary/10">
                    <p className="text-xs font-medium text-primary mb-1">Your reply:</p>
                    <p className="text-sm whitespace-pre-wrap">{selected.reply}</p>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-12 flex flex-col items-center justify-center text-center">
                <Mail className="h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">Select a message to view details</p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}