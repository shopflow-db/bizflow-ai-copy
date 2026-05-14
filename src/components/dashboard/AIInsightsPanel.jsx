import React, { useState } from 'react';
import { Sparkles, RefreshCw, ChevronRight, TrendingUp, AlertCircle, CheckCircle2, Lightbulb } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';

const priorityConfig = {
  high: { icon: AlertCircle, color: 'text-red-500 dark:text-red-400', bg: 'bg-red-500/6', border: 'border-red-500/15', dot: 'bg-red-400' },
  medium: { icon: TrendingUp, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/6', border: 'border-amber-500/15', dot: 'bg-amber-400' },
  low: { icon: CheckCircle2, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/6', border: 'border-emerald-500/15', dot: 'bg-emerald-400' },
};

export default function AIInsightsPanel({ leads = [], bookings = [], customers = [], calls = [] }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setInsights(null);
    const converted = leads.filter(l => l.status === 'converted').length;
    const convRate = leads.length > 0 ? Math.round((converted / leads.length) * 100) : 0;
    const pending = bookings.filter(b => b.status === 'pending').length;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a senior business intelligence AI for a modern SaaS company. Analyze this business data and generate concise, actionable insights:

Data:
- Leads: ${leads.length} total, ${leads.filter(l=>l.status==='new').length} new, ${converted} converted (${convRate}% rate)
- Bookings: ${bookings.length} total, ${pending} pending
- Customers: ${customers.length} total
- AI Calls: ${calls.length} (${calls.filter(c=>c.status==='completed').length} completed)

Generate exactly 4 insights. Each must be specific, data-driven and actionable. Use actual numbers.`,
      response_json_schema: {
        type: 'object',
        properties: {
          summary: { type: 'string', description: 'One-line overall status (max 10 words)' },
          insights: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                priority: { type: 'string', enum: ['high', 'medium', 'low'] },
                title: { type: 'string', description: '4-6 word title' },
                description: { type: 'string', description: 'One actionable sentence with specific numbers' },
                action: { type: 'string', description: '2-4 word call to action' },
              }
            }
          }
        }
      }
    });
    setInsights(result);
    setLoading(false);
  };

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">AI Insights</h3>
            <p className="text-[11px] text-muted-foreground">Intelligent analysis</p>
          </div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-200",
            loading
              ? "text-muted-foreground bg-muted cursor-not-allowed"
              : "text-primary bg-primary/8 hover:bg-primary/15 hover:scale-[1.02] active:scale-[0.98]"
          )}
        >
          <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
          {loading ? 'Analyzing...' : insights ? 'Refresh' : 'Generate'}
        </button>
      </div>

      <div className="p-5">
        {/* Empty state */}
        {!insights && !loading && (
          <div className="text-center py-8">
            <div className="h-12 w-12 rounded-2xl bg-primary/8 flex items-center justify-center mx-auto mb-3">
              <Lightbulb className="h-5 w-5 text-primary/60" />
            </div>
            <p className="text-sm font-medium text-muted-foreground mb-1">No insights yet</p>
            <p className="text-[12px] text-muted-foreground/60">Generate AI-powered analysis of your business data</p>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-16 rounded-xl bg-muted/50 animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
            ))}
          </div>
        )}

        {/* Insights */}
        {insights && (
          <div className="space-y-3">
            {insights.summary && (
              <p className="text-[12px] font-medium text-muted-foreground pb-1">{insights.summary}</p>
            )}
            {insights.insights?.map((item, i) => {
              const cfg = priorityConfig[item.priority] || priorityConfig.low;
              return (
                <div
                  key={i}
                  className={cn("flex gap-3 p-3.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-default", cfg.bg, cfg.border)}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className={cn("h-1.5 w-1.5 rounded-full mt-1.5 shrink-0", cfg.dot)} />
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-[12px] font-semibold mb-0.5", cfg.color)}>{item.title}</p>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                  {item.action && (
                    <div className={cn("flex items-center gap-0.5 text-[10px] font-semibold shrink-0 mt-0.5", cfg.color)}>
                      {item.action}
                      <ChevronRight className="h-3 w-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}