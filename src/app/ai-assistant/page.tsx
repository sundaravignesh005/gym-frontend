'use client';

import { useState } from 'react';
import { Bot, Send, Sparkles, Target, AlertTriangle, TrendingUp, Copy, Check } from 'lucide-react';
import {
  useAskAiAssistantMutation,
  useGetAiCrmInsightsQuery,
  useGetAiRetentionInsightsQuery,
  useGetAiRevenueInsightsQuery,
} from '@/store/features/gym/gymExtensionApi';

const SAMPLE_QUESTIONS = [
  "What is this month's total revenue?",
  'How many active members do we have?',
  "How many members' memberships expire this week?",
  'Which payments are pending?',
  'How many new members joined this month?',
  'Which membership plan has the highest sales?',
];

export default function AiAssistantPage() {
  const [tab, setTab] = useState<'assistant' | 'crm' | 'retention' | 'revenue'>('assistant');
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<Array<{ q: string; res: any }>>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [askAi, { isLoading: isAsking }] = useAskAiAssistantMutation();
  const { data: crmData, isLoading: loadingCrm } = useGetAiCrmInsightsQuery(undefined, { skip: tab !== 'crm' });
  const { data: retentionData, isLoading: loadingRetention } = useGetAiRetentionInsightsQuery(undefined, {
    skip: tab !== 'retention',
  });
  const { data: revenueData, isLoading: loadingRevenue } = useGetAiRevenueInsightsQuery(undefined, {
    skip: tab !== 'revenue',
  });

  const handleAsk = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q) return;
    try {
      const res = await askAi({ question: q }).unwrap();
      setHistory((prev) => [{ q, res: res.data }, ...prev]);
      if (!promptText) setQuestion('');
    } catch (err: any) {
      alert(err?.data?.message || 'AI query failed');
    }
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const crm = crmData?.data;
  const retention = retentionData?.data;
  const revenue = revenueData?.data;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#070f26] via-[#0f1f4b] to-[#1e3a8a] p-6 text-white shadow-elevated">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#121214]/10 border border-white/20 backdrop-blur">
              <Bot className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">AI Business Intelligence Suite</h1>
              <p className="text-sm text-blue-200 mt-0.5">
                Live database-backed answers, CRM follow-ups, churn prediction &amp; revenue intelligence
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#121214]/10 border border-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Read-Only Safe Analytics
          </span>
        </div>
      </div>

      {/* Pill Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10/80 bg-[#121214] p-1.5 shadow-card">
        {[
          { id: 'assistant', label: 'AI Business Assistant', icon: Sparkles },
          { id: 'crm', label: 'AI CRM Assistant', icon: Target },
          { id: 'retention', label: 'Member Retention', icon: AlertTriangle },
          { id: 'revenue', label: 'Revenue Insights', icon: TrendingUp },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'bg-gradient-to-r from-[#84cc16] to-emerald-500 text-white shadow-sm'
                  : 'text-gray-400 hover:bg-white/[0.02] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'assistant' && (
        <div className="space-y-6">
          <div className="erp-card p-6 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about revenue, active members, expiring plans, pending payments..."
                className="erp-input flex-1"
              />
              <button type="submit" disabled={isAsking} className="erp-btn-primary shrink-0">
                <Send className="h-4 w-4" />
                {isAsking ? 'Analyzing...' : 'Ask AI'}
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  onClick={() => handleAsk(sq)}
                  className="rounded-full border border-white/10 bg-white/[0.02] hover:border-blue-300 hover:bg-[#84cc16]/10 hover:text-[#84cc16] px-3.5 py-1.5 text-xs font-semibold text-gray-300 transition"
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {history.map((item, idx) => (
              <div key={idx} className="erp-card p-6 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#84cc16]">Query: {item.q}</p>
                <p className="text-base text-white font-medium leading-relaxed">{item.res.answer}</p>

                {item.res.metrics?.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                    {item.res.metrics.map((m: any, i: number) => (
                      <div key={i} className="rounded-xl bg-[#84cc16]/10/70 border border-blue-100 p-3.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#84cc16]">{m.label}</p>
                        <p className="text-lg font-extrabold text-white mt-1 tabular-nums">{m.value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {item.res.table?.length > 0 && (
                  <div className="erp-table-wrap">
                    <table className="erp-table text-xs">
                      <thead>
                        <tr>
                          {Object.keys(item.res.table[0]).map((k) => (
                            <th key={k}>{k}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {item.res.table.map((row: any, rIdx: number) => (
                          <tr key={rIdx}>
                            {Object.values(row).map((val: any, cIdx: number) => (
                              <td key={cIdx} className="text-gray-300">
                                {String(val ?? '—')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'crm' && (
        <div className="space-y-4">
          {loadingCrm ? (
            <div className="erp-card p-10 text-center text-gray-500 text-sm">Analyzing CRM pipeline...</div>
          ) : !crm || crm.recommendations?.length === 0 ? (
            <div className="erp-card p-10 text-center text-sm text-gray-500">
              No open CRM leads requiring follow-up.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="erp-kpi-card">
                  <p className="erp-label">Open Leads Analyzed</p>
                  <p className="text-3xl font-extrabold text-white tabular-nums">{crm.totalOpenLeads}</p>
                </div>
                <div className="erp-kpi-card">
                  <p className="erp-label">High-Attention Leads</p>
                  <p className="text-3xl font-extrabold text-rose-600 tabular-nums">{crm.highAttentionCount}</p>
                </div>
              </div>
              {crm.recommendations.map((rec: any) => (
                <div key={rec.leadId} className="erp-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-white">
                        {rec.fullName} <span className="font-mono text-xs font-normal text-gray-500">({rec.leadCode})</span>
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {rec.phone} • Stage: {rec.stage.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        rec.urgency === 'HIGH'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : rec.urgency === 'MEDIUM'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-white/5 text-gray-300'
                      }`}
                    >
                      {rec.urgency} PRIORITY
                    </span>
                  </div>
                  <p className="text-sm text-[#84cc16] font-semibold">Suggested Action: {rec.suggestedAction}</p>
                  <p className="text-xs text-gray-400">History Summary: {rec.historySummary}</p>
                  <div className="rounded-xl bg-white/[0.02] border border-white/10 p-3.5 text-sm text-gray-200 flex items-start justify-between gap-3">
                    <p>{rec.generatedMessage}</p>
                    <button
                      onClick={() => copyMessage(rec.leadId, rec.generatedMessage)}
                      className="erp-btn-secondary px-3 py-1.5 text-xs shrink-0"
                    >
                      {copiedId === rec.leadId ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedId === rec.leadId ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'retention' && (
        <div className="space-y-4">
          {loadingRetention ? (
            <div className="erp-card p-10 text-center text-gray-500 text-sm">Calculating member retention risk...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="erp-kpi-card">
                  <p className="erp-label">Active Members Analyzed</p>
                  <p className="text-3xl font-extrabold text-white tabular-nums">{retention?.analyzedMembers || 0}</p>
                </div>
                <div className="erp-kpi-card">
                  <p className="erp-label">High Churn Risk</p>
                  <p className="text-3xl font-extrabold text-rose-600 tabular-nums">{retention?.highRiskCount || 0}</p>
                </div>
                <div className="erp-kpi-card">
                  <p className="erp-label">Medium Churn Risk</p>
                  <p className="text-3xl font-extrabold text-amber-600 tabular-nums">{retention?.mediumRiskCount || 0}</p>
                </div>
              </div>

              <div className="space-y-3">
                {(retention?.members || []).map((m: any) => (
                  <div key={m.memberId} className="erp-card p-5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-white">
                          {m.fullName} <span className="font-mono text-xs font-normal text-gray-500">({m.memberCode})</span>
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Last 14d visits: {m.recent14Visits} • Prior 14d: {m.prev14Visits} • {m.phone}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          m.riskLevel === 'HIGH'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : m.riskLevel === 'MEDIUM'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}
                      >
                        {m.riskLevel} RISK ({m.riskScore}/100)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="bg-white/[0.02] border border-white/10/70 rounded-xl p-3.5">
                        <p className="font-bold text-gray-300 mb-1.5">Observed Factors:</p>
                        <ul className="list-disc pl-4 space-y-1 text-gray-400">
                          {m.factors.map((f: string, i: number) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-[#84cc16]/10/70 border border-blue-100 rounded-xl p-3.5">
                        <p className="font-bold text-blue-900 mb-1.5">Retention Suggestions:</p>
                        <ul className="list-disc pl-4 space-y-1 text-blue-800">
                          {m.suggestions.map((s: string, i: number) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'revenue' && (
        <div className="space-y-4">
          {loadingRevenue ? (
            <div className="erp-card p-10 text-center text-gray-500 text-sm">Analyzing revenue trends...</div>
          ) : (
            <>
              <div className="erp-card p-6 border-l-4 border-l-blue-600">
                <p className="text-xs font-bold uppercase tracking-wider text-[#84cc16]">Executive Revenue Summary</p>
                <p className="text-base font-medium text-white mt-2">{revenue?.summary}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="erp-kpi-card">
                  <p className="erp-label">This Month Collections</p>
                  <p className="text-3xl font-extrabold text-emerald-600 tabular-nums">
                    ₹{(revenue?.thisMonthRevenue || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="erp-kpi-card">
                  <p className="erp-label">Last Month Collections</p>
                  <p className="text-3xl font-extrabold text-white tabular-nums">
                    ₹{(revenue?.lastMonthRevenue || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="erp-kpi-card">
                  <p className="erp-label">Outstanding Receivables</p>
                  <p className="text-3xl font-extrabold text-rose-600 tabular-nums">
                    ₹{(revenue?.totalOutstanding || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {revenue?.outstandingInvoices?.length > 0 && (
                <div className="erp-table-wrap">
                  <div className="px-5 py-4 border-b border-white/10/80">
                    <h3 className="font-bold text-white">Outstanding Balances Requiring Follow-up</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="erp-table">
                      <thead>
                        <tr>
                          <th>Invoice #</th>
                          <th>Member</th>
                          <th>Total</th>
                          <th>Paid</th>
                          <th>Pending</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revenue.outstandingInvoices.map((inv: any) => (
                          <tr key={inv._id}>
                            <td className="font-mono font-semibold text-[#84cc16]">{inv.invoiceNumber}</td>
                            <td>{inv.memberName} ({inv.memberCode})</td>
                            <td className="tabular-nums">₹{inv.totalAmount}</td>
                            <td className="text-emerald-600 tabular-nums">₹{inv.paidAmount}</td>
                            <td className="font-bold text-rose-600 tabular-nums">₹{inv.pendingAmount}</td>
                            <td><span className="rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 text-xs font-semibold">{inv.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
