import { useState } from 'react';
import { Sparkles, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  useGenerateAiReportMutation,
  useGetAnalyticsReportsQuery,
  useGetDashboardStatsQuery,
  useGetLeadsQuery,
  useGetMeasurementsQuery,
  useGetSiteVisitsQuery,
} from '../../../../store/api/baseApi';
import { StatCard, StatusBadge } from '../components/AdminUI';

function renderReportMarkdown(markdown: string) {
  return markdown.split('\n').map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={idx} className="h-2" />;
    if (trimmed.startsWith('## ')) {
      return (
        <h4
          key={idx}
          className="mt-5 mb-2 text-xs font-semibold uppercase tracking-wider text-[#242424] border-b border-[#E8E6DF] pb-1.5"
        >
          <span className="inline-block rounded bg-[#F8D65C] px-2 py-0.5 mr-2">AI</span>
          {trimmed.replace(/^##\s+/, '')}
        </h4>
      );
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h5 key={idx} className="mt-3 mb-1 text-sm font-semibold text-[#242424]">
          {trimmed.replace(/^###\s+/, '')}
        </h5>
      );
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <li key={idx} className="ml-4 list-disc text-xs md:text-sm text-[#4A4A4A] leading-relaxed">
          {trimmed.slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}
        </li>
      );
    }
    return (
      <p key={idx} className="text-xs md:text-sm text-[#4A4A4A] leading-relaxed">
        {trimmed.replace(/\*\*(.*?)\*\*/g, '$1')}
      </p>
    );
  });
}

export function AdminOverviewSection({ mode }: { mode: 'dashboard' | 'analytics' }) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const { data: statsRes, isLoading: statsLoading } = useGetDashboardStatsQuery();
  const { data: analyticsRes, isLoading: analyticsLoading } = useGetAnalyticsReportsQuery(period);
  const { data: leadsRes } = useGetLeadsQuery();
  const { data: measRes } = useGetMeasurementsQuery();
  const { data: visitRes } = useGetSiteVisitsQuery();

  const [rangeType, setRangeType] = useState<'today' | 'last7' | 'last30' | 'custom'>('last7');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [generateAiReport, { isLoading: aiLoading }] = useGenerateAiReportMutation();
  const [aiReportData, setAiReportData] = useState<any | null>(null);
  const [aiError, setAiError] = useState('');

  const handleGenerateReport = async () => {
    setAiError('');
    if (rangeType === 'custom' && (!customStart || !customEnd)) {
      setAiError('Please select both start date and end date for Custom Date Range.');
      return;
    }
    try {
      const res = await generateAiReport({
        rangeType,
        startDate: rangeType === 'custom' ? customStart : undefined,
        endDate: rangeType === 'custom' ? customEnd : undefined,
      }).unwrap();
      setAiReportData(res?.data || null);
    } catch (err: any) {
      setAiError(err?.data?.message || 'Failed to generate AI business report.');
    }
  };

  const stats = statsRes?.data || {};
  const analytics = analyticsRes?.data || {};
  const leads = leadsRes?.data || [];
  const measurements = measRes?.data || [];
  const siteVisits = visitRes?.data || [];

  const totalLeads = stats.totalLeads ?? leads.length ?? 0;
  const convertedLeads = stats.convertedLeads ?? 0;
  const conversionRate = totalLeads > 0 ? `${((convertedLeads / totalLeads) * 100).toFixed(1)}%` : '0%';

  const statCards = [
    { label: 'Total Website Visitors', value: stats.totalVisitors ?? 0, highlight: true },
    { label: 'Unique Visitors', value: stats.uniqueVisitors ?? 0 },
    { label: 'Total Product Views', value: stats.totalProductViews ?? 0 },
    { label: 'Total Leads', value: totalLeads, highlight: true },
    { label: 'Pending Enquiries', value: stats.pendingLeads ?? 0 },
    { label: 'Measurement Requests', value: measurements.length },
    { label: 'Site Visit Requests', value: siteVisits.length },
    { label: 'Conversion Rate', value: conversionRate },
  ];

  const series = analytics.visitorSeries || [];

  return (
    <div className="space-y-6">
      {mode === 'dashboard' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card) => (
              <StatCard
                key={card.label}
                label={card.label}
                value={card.value}
                highlight={card.highlight}
                loading={statsLoading}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-[#E8E6DF] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#242424] mb-3">Most Viewed Products</h3>
              {stats.mostViewedProducts?.length ? (
                <ul className="space-y-2.5 text-xs">
                  {stats.mostViewedProducts.map((p: any) => (
                    <li
                      key={p._id}
                      className="flex items-center justify-between border-b border-[#E8E6DF] pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-medium text-[#242424] truncate pr-2">{p.name}</span>
                      <StatusBadge label={`${p.viewCount} views`} tone="accent" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#777777]">No product view data recorded yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-[#E8E6DF] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#242424] mb-3">Popular Categories</h3>
              {stats.mostViewedCategories?.length ? (
                <ul className="space-y-2.5 text-xs">
                  {stats.mostViewedCategories.map((c: any) => (
                    <li
                      key={c._id}
                      className="flex items-center justify-between border-b border-[#E8E6DF] pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-medium text-[#242424]">{c.name}</span>
                      <StatusBadge label={`${c.viewCount} views`} tone="neutral" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#777777]">No category view data recorded yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-[#E8E6DF] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#242424] mb-3">Recent Enquiries</h3>
              {leads.length > 0 ? (
                <ul className="space-y-2.5 text-xs">
                  {leads.slice(0, 5).map((lead: any) => (
                    <li
                      key={lead._id}
                      className="flex items-center justify-between border-b border-[#E8E6DF] pb-2 last:border-0 last:pb-0"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-medium text-[#242424] truncate">{lead.customerName}</p>
                        <p className="text-[11px] text-[#777777] truncate">
                          {lead.interestedProductName || lead.interestedCategory || lead.mobile}
                        </p>
                      </div>
                      <StatusBadge
                        label={lead.status}
                        tone={lead.status === 'Converted' ? 'success' : 'accent'}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#777777]">No customer enquiries yet.</p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Website Traffic Chart */}
      <div className="rounded-2xl border border-[#E8E6DF] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#242424]">Website Traffic &amp; Activity</h3>
            <p className="text-xs text-[#777777]">Page views and unique visitors over time</p>
          </div>
          <div className="flex gap-1.5 rounded-full border border-[#E8E6DF] bg-[#F8F7F2] p-1 text-xs">
            {(['daily', 'weekly', 'monthly'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-full px-3.5 py-1.5 capitalize transition ${
                  period === p
                    ? 'bg-[#F8D65C] text-[#242424] font-semibold'
                    : 'text-[#777777] hover:text-[#242424]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {analyticsLoading ? (
          <p className="text-xs text-[#777777]">Loading analytics...</p>
        ) : series.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#777777]">
            No visitor analytics recorded for this period yet.
          </p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E6DF" />
                <XAxis dataKey="label" stroke="#777777" fontSize={11} />
                <YAxis stroke="#777777" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8E6DF',
                    borderRadius: '12px',
                    color: '#242424',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="#E9BD38"
                  strokeWidth={2}
                  fill="#F8D65C"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {mode === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-[#E8E6DF] bg-white p-5">
            <h4 className="text-xs font-semibold text-[#242424] mb-3">Traffic Sources</h4>
            {analytics.trafficSources?.length ? (
              <ul className="space-y-2 text-xs text-[#4A4A4A]">
                {analytics.trafficSources.map((item: any) => (
                  <li key={item.source} className="flex justify-between">
                    <span>{item.source}</span>
                    <span className="font-semibold text-[#242424]">{item.count}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#777777]">No data yet</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8E6DF] bg-white p-5">
            <h4 className="text-xs font-semibold text-[#242424] mb-3">Device Breakdown</h4>
            {analytics.deviceBreakdown?.length ? (
              <ul className="space-y-2 text-xs text-[#4A4A4A]">
                {analytics.deviceBreakdown.map((item: any) => (
                  <li key={item.device} className="flex justify-between capitalize">
                    <span>{item.device}</span>
                    <span className="font-semibold text-[#242424]">{item.count}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#777777]">No data yet</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8E6DF] bg-white p-5">
            <h4 className="text-xs font-semibold text-[#242424] mb-3">Popular Pages</h4>
            {analytics.mostVisitedPages?.length ? (
              <ul className="space-y-2 text-xs text-[#4A4A4A]">
                {analytics.mostVisitedPages.slice(0, 6).map((item: any) => (
                  <li key={item.path} className="flex justify-between gap-2">
                    <span className="truncate">{item.path}</span>
                    <span className="font-semibold text-[#242424] shrink-0">{item.views}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#777777]">No page data yet</p>
            )}
          </div>
        </div>
      )}

      {/* Gemini AI Business Intelligence Report */}
      <div className="rounded-2xl border border-[#E8E6DF] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E6DF] pb-4">
          <div>
            <h3 className="text-base font-semibold text-[#242424] flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F8D65C] text-[#242424]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              Gemini AI Business Report
            </h3>
            <p className="text-xs text-[#777777] mt-0.5">
              Generated strictly from live MongoDB visitor, product, enquiry, and lead data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#E8E6DF] bg-[#F8F7F2] p-1">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'last7', label: 'Last 7 Days' },
                { id: 'last30', label: 'Last 30 Days' },
                { id: 'custom', label: 'Custom Date Range' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRangeType(opt.id)}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  rangeType === opt.id
                    ? 'bg-[#F8D65C] text-[#242424] font-semibold'
                    : 'text-[#777777] hover:text-[#242424]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {rangeType === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2 text-[#777777]">
              <span>From:</span>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-full border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-[#242424]"
              />
            </label>
            <label className="flex items-center gap-2 text-[#777777]">
              <span>To:</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-full border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-[#242424]"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={aiLoading}
            onClick={handleGenerateReport}
            className="inline-flex items-center gap-2 rounded-full bg-[#F8D65C] px-5 py-2.5 text-xs font-semibold text-[#242424] hover:bg-[#E9BD38] disabled:opacity-60 transition"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating AI Report...
              </>
            ) : aiReportData ? (
              <>
                <RefreshCw className="h-4 w-4" /> Regenerate Report
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate AI Report
              </>
            )}
          </button>

          {aiReportData && !aiLoading && (
            <span className="text-[11px] text-[#777777]">
              Period: <strong className="text-[#242424]">{aiReportData.dateRange?.label}</strong> •{' '}
              {aiReportData.model} • {new Date(aiReportData.generatedAt).toLocaleString()}
            </span>
          )}
        </div>

        {aiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}

        {aiLoading && (
          <div className="rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] p-6 text-center text-xs text-[#777777]">
            Analyzing live MongoDB statistics with Google Gemini AI...
          </div>
        )}

        {aiReportData?.report && !aiLoading && (
          <div className="rounded-2xl border border-[#E8E6DF] bg-[#F8F7F2] p-6 space-y-1">
            {renderReportMarkdown(aiReportData.report)}
          </div>
        )}
      </div>
    </div>
  );
}
