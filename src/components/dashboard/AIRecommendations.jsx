import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Sparkles, Loader2, Lightbulb, TrendingUp, Clock, Users, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const REC_ICONS = [TrendingUp, Clock, Users, Lightbulb, Sparkles, TrendingUp, ArrowRight];
const REC_COLORS = [
  'text-primary bg-primary/10',
  'text-success bg-success/10',
  'text-warning bg-warning/10',
  'text-violet-500 bg-violet-500/10',
  'text-primary bg-primary/10',
  'text-success bg-success/10',
  'text-warning bg-warning/10',
];

export default function AIRecommendations({ leads = [], bookings = [], customers = [], calls = [] }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  const generateRecommendations = async () => {
    setLoading(true);
    const newLeads = leads.filter(l => l.status === 'new').length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    const inactiveCustomers = customers.filter(c => c.status === 'inactive').length;
    const convRate = leads.length > 0 ? Math.round((leads.filter(l => l.status === 'converted').length / leads.length) * 100) : 0;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an AI business optimization engine. Based on this data, generate 5 specific, actionable recommendations.

Business stats:
- ${newLeads} new uncontacted leads
- ${pendingBookings} pending bookings awaiting approval
- ${inactiveCustomers} inactive customers
- ${convRate}% lead conversion rate
- ${calls.length} AI calls made

Generate exactly 5 recommendations. Each on its own line. Start each with action verb. Be specific. Max 1 sentence each.
No numbering, no bullets, no emojis. Just the recommendation text.`,
    });

    const recs = result.split('\n').filter(l => l.trim()).slice(0, 5);
    setRecommendations(recs);
    setLoading(false);
    toast.success('AI recommendations ready');
  };

  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> AI Optimization Tips
          </CardTitle>
          <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={generateRecommendations} disabled={loading}>
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3 mr-1" />}
            {loading ? 'Analyzing...' : 'Generate'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 && !loading ? (
          <div className="text-center py-6">
            <Lightbulb className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">Click Generate to get AI-powered business recommendations</p>
          </div>
        ) : loading ? (
          <div className="flex items-center gap-3 py-4">
            <Loader2 className="h-4 w-4 text-primary animate-spin shrink-0" />
            <p className="text-sm text-muted-foreground">Analyzing your business data...</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recommendations.map((rec, i) => {
              const Icon = REC_ICONS[i % REC_ICONS.length];
              return (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors">
                  <div className={cn("h-6 w-6 rounded-md flex items-center justify-center shrink-0 mt-0.5", REC_COLORS[i % REC_COLORS.length])}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-sm leading-relaxed">{rec}</p>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}