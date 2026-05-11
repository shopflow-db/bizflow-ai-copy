import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Bot, Send, Plus, Trash2, Loader2, HelpCircle, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';

export default function AIAssistant() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [faqDialogOpen, setFaqDialogOpen] = useState(false);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: '' });
  const qc = useQueryClient();

  const { data: faqs = [] } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => base44.entities.FAQ.list('-created_date', 100),
  });

  const createFaq = useMutation({
    mutationFn: (data) => base44.entities.FAQ.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['faqs'] });
      setFaqDialogOpen(false);
      setFaqForm({ question: '', answer: '', category: '' });
      toast.success('FAQ added');
    },
  });

  const deleteFaq = useMutation({
    mutationFn: (id) => base44.entities.FAQ.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['faqs'] }); toast.success('FAQ deleted'); },
  });

  const askQuestion = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer('');

    const faqContext = faqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a helpful AI assistant for a small local business. Answer the customer's question based on the FAQ knowledge base below. If the question is not covered by the FAQ, provide a helpful general answer and mention that someone from the team will follow up if needed.

FAQ Knowledge Base:
${faqContext || 'No FAQs added yet.'}

Customer Question: ${question}

Provide a clear, professional, and friendly answer.`,
    });

    setAnswer(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Assistant</h1>
        <p className="text-sm text-muted-foreground mt-1">AI-powered customer support and FAQ management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                Ask the AI Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Type a customer question..."
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && askQuestion()}
                  className="flex-1"
                />
                <Button onClick={askQuestion} disabled={loading || !question.trim()}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              {answer && (
                <div className="bg-muted rounded-xl p-5 animate-in fade-in-50">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <p className="text-xs font-medium text-primary">AI Response</p>
                  </div>
                  <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{answer}</ReactMarkdown>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-primary" />
                  FAQ Knowledge Base
                </CardTitle>
                <Button size="sm" onClick={() => setFaqDialogOpen(true)}>
                  <Plus className="h-3 w-3 mr-1" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {faqs.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Add FAQs to train the AI assistant</p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {faqs.map(faq => (
                    <div key={faq.id} className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="flex items-start justify-between">
                        <p className="text-sm font-medium pr-2">{faq.question}</p>
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => deleteFaq.mutate(faq.id)}>
                          <Trash2 className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{faq.answer}</p>
                      {faq.category && <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full mt-2 inline-block">{faq.category}</span>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={faqDialogOpen} onOpenChange={setFaqDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add FAQ</DialogTitle>
          </DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createFaq.mutate(faqForm); }} className="space-y-4">
            <div>
              <Label>Question *</Label>
              <Input value={faqForm.question} onChange={e => setFaqForm({...faqForm, question: e.target.value})} required />
            </div>
            <div>
              <Label>Answer *</Label>
              <Textarea value={faqForm.answer} onChange={e => setFaqForm({...faqForm, answer: e.target.value})} rows={4} required />
            </div>
            <div>
              <Label>Category</Label>
              <Input value={faqForm.category} onChange={e => setFaqForm({...faqForm, category: e.target.value})} placeholder="e.g., Pricing, Hours, Services" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFaqDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Add FAQ</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}