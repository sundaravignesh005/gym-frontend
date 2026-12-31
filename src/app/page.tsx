
'use client';

import Link from 'next/link';
import {
  Users,
  UserCheck,
  UserPlus,
  Dumbbell,
  Briefcase,
  IndianRupee,
  AlertCircle,
  RefreshCw,
  Target,
  TrendingUp,
  Activity,
  Database,
  Bot,
  ArrowUpRight,
  Sparkles,
  Plus,
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { useGetHealthQuery } from '@/store/features/system/systemApi';
import { useGetAdminDashboardQuery } from '@/store/features/gym/gymExtensionApi';

// NEON GREEN PALETTE
const NEON = '#39FF14';

const COLORS = [
  '#39FF14',
  '#22C55E',
  '#86EFAC',
  '#16A34A',
  '#A3E635',
  '#4ADE80',
];

function formatINR(v: number) {
  return `₹${Number(v || 0).toLocaleString('en-IN')}`;
}

const chartText = {
  fontSize: 12,
  fill: '#858585',
};

const tooltipStyle = {
  backgroundColor: '#151515',
  border: '1px solid #303030',
  borderRadius: 12,
  color: '#ffffff',
  boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
};

export default function AdminDashboardPage() {
  const {
    data: healthData,
    isError: healthErr,
  } = useGetHealthQuery(undefined, {
    pollingInterval: 20000,
  });

  const {
    data: dashData,
    isLoading,
    refetch,
  } = useGetAdminDashboardQuery();

  const health = healthData?.data;
  const kpis = dashData?.data?.kpis || {};
  const charts = dashData?.data?.charts || {};

  const kpiCards = [
    {
      title: 'Total Members',
      value: kpis.totalMembers || 0,
      sub: `${kpis.activeMembers || 0} Active profiles`,
      icon: Users,
      href: '/members',
    },
    {
      title: 'Active Subscriptions',
      value: kpis.activeMembers || 0,
      sub: `${kpis.expiredMembers || 0} Expired`,
      icon: UserCheck,
      href: '/memberships',
    },
    {
      title: 'New Registrations',
      value: kpis.newRegistrations || 0,
      sub: 'Joined this month',
      icon: UserPlus,
      href: '/members/new',
    },
    {
      title: 'Monthly Revenue',
      value: formatINR(kpis.monthlyRevenue),
      sub: `All-time: ${formatINR(kpis.totalRevenue)}`,
      icon: IndianRupee,
      href: '/payments',
    },
    {
      title: 'Pending Receivables',
      value: formatINR(kpis.pendingPayments),
      sub: `${kpis.pendingInvoicesCount || 0} open invoice(s)`,
      icon: AlertCircle,
      href: '/invoices',
    },
    {
      title: 'Upcoming Renewals',
      value: kpis.upcomingRenewals || 0,
      sub: 'Expiring within 7 days',
      icon: RefreshCw,
      href: '/memberships',
    },
    {
      title: 'Team Strength',
      value: `${kpis.activeTrainers || 0} / ${kpis.totalStaff || 0}`,
      sub: 'Active Trainers / Staff',
      icon: Dumbbell,
      href: '/trainers',
    },
    {
      title: 'CRM Pipeline',
      value: kpis.crmLeads || 0,
      sub: `${kpis.conversionRate || 0}% Conversion rate`,
      icon: Target,
      href: '/crm',
    },
  ];

  return (
    <div className="min-h-screen max-w-[1440px] mx-auto space-y-6 bg-[#080808] p-4 text-white sm:p-6">

      {/* ================================= */}
      {/* HERO BANNER */}
      {/* ================================= */}

      <section className="relative overflow-hidden rounded-2xl border border-[#39FF14]/20 bg-gradient-to-br from-[#101510] via-[#0B100B] to-[#080808] p-6 lg:p-8 shadow-[0_0_35px_rgba(57,255,20,0.05)]">

        {/* Background Glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#39FF14]/10 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#39FF14]/[0.07] blur-[100px]" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#39FF14]/25 bg-[#39FF14]/10 px-3 py-1.5 text-xs font-semibold text-[#39FF14]">
              <Sparkles size={14} />
              Executive Operations Command Center
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Gym Business Overview
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#999999]">
              Live revenue analytics, membership growth, CRM conversion metrics,
              and workforce operations.
            </p>
          </div>

          {/* ACTION BUTTONS */}

          <div className="flex flex-wrap items-center gap-2.5">

            <Link
              href="/members/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#39FF14] px-4 py-2.5 text-sm font-bold text-black shadow-[0_0_20px_rgba(57,255,20,0.18)] transition hover:bg-[#65FF48] hover:shadow-[0_0_25px_rgba(57,255,20,0.35)]"
            >
              <Plus size={17} />
              New Member
            </Link>

            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-xl border border-[#39FF14]/30 bg-[#39FF14]/10 px-4 py-2.5 text-sm font-semibold text-[#39FF14] transition hover:bg-[#39FF14]/20"
            >
              <Bot size={17} />
              AI Assistant
            </Link>

            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121214]/[0.04] px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-[#39FF14]/30 hover:text-[#39FF14]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>
        </div>

        {/* LIVE TELEMETRY */}

        <div className="relative z-10 mt-7 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-5 md:grid-cols-4">

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#121214]/[0.035] p-3.5">
            <Activity className="shrink-0 text-[#39FF14]" size={19} />

            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                API Engine
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                <span
                  className={`h-2 w-2 rounded-full ${
                    healthErr ? 'bg-red-500' : 'bg-[#39FF14] shadow-[0_0_8px_#39FF14]'
                  }`}
                />
                {healthErr ? 'Unreachable' : 'Healthy & Online'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#121214]/[0.035] p-3.5">
            <Database className="shrink-0 text-[#39FF14]" size={19} />

            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                MongoDB Cluster
              </p>

              <p className="mt-1 text-xs font-semibold capitalize text-white">
                {health?.database || 'connected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#121214]/[0.035] p-3.5">
            <Briefcase className="shrink-0 text-[#39FF14]" size={19} />

            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                Active Workforce
              </p>

              <p className="mt-1 text-xs font-semibold tabular-nums text-white">
                {kpis.activeTrainers || 0} Trainers • {kpis.totalStaff || 0} Staff
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#121214]/[0.035] p-3.5">
            <TrendingUp className="shrink-0 text-[#39FF14]" size={19} />

            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                Today's Footfall
              </p>

              <p className="mt-1 text-xs font-semibold tabular-nums text-white">
                {kpis.todayAttendance || 0} Member Check-ins
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ================================= */}
      {/* KPI CARDS */}
      {/* ================================= */}

      {isLoading ? (

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-white/[0.07] bg-[#151515]"
            />
          ))}
        </div>

      ) : (

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {kpiCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                href={card.href}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111111] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#39FF14]/40 hover:bg-[#141914] hover:shadow-[0_0_25px_rgba(57,255,20,0.07)]"
              >

                {/* Top Accent */}
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#39FF14] to-transparent opacity-60 transition group-hover:opacity-100" />

                <div className="flex items-start justify-between">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#39FF14]/20 bg-[#39FF14]/10 text-[#39FF14] transition group-hover:bg-[#39FF14] group-hover:text-black group-hover:shadow-[0_0_18px_rgba(57,255,20,0.25)]">
                    <Icon size={21} strokeWidth={2} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="text-gray-600 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#39FF14]"
                  />

                </div>

                <div className="mt-5">

                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                    {card.title}
                  </p>

                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                    {card.value}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {card.sub}
                  </p>

                </div>
              </Link>
            );
          })}

        </div>
      )}

      {/* ================================= */}
      {/* CHART ROW 1 */}
      {/* ================================= */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* MONTHLY REVENUE */}

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">

          <div className="mb-5 flex items-center justify-between">

            <div>
              <h3 className="text-base font-bold text-white">
                Monthly Revenue
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Collected payments over the last 6 months
              </p>
            </div>

            <span className="rounded-lg border border-[#39FF14]/20 bg-[#39FF14]/10 px-3 py-1.5 text-xs font-bold text-[#39FF14]">
              INR
            </span>

          </div>

          <div className="h-64">

            <ResponsiveContainer width="100%" height="100%">

              <AreaChart data={charts.monthlyRevenue || []}>

                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#39FF14" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#292929"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={chartText}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={chartText}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: any) => formatINR(Number(val))}
                  cursor={{ stroke: '#39FF14', strokeDasharray: '4 4' }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#39FF14"
                  fill="url(#revGrad)"
                  strokeWidth={2.5}
                  activeDot={{
                    r: 5,
                    fill: '#39FF14',
                    stroke: '#080808',
                    strokeWidth: 2,
                  }}
                  name="Revenue"
                />

              </AreaChart>

            </ResponsiveContainer>

          </div>
        </div>

        {/* MEMBER GROWTH */}

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">

          <div className="mb-5 flex items-center justify-between">

            <div>
              <h3 className="text-base font-bold text-white">
                Member Growth
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                New registrations per month
              </p>
            </div>

            <span className="rounded-lg border border-[#39FF14]/20 bg-[#39FF14]/10 px-3 py-1.5 text-xs font-bold text-[#39FF14]">
              Registrations
            </span>

          </div>

          <div className="h-64">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={charts.memberGrowth || []}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#292929"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={chartText}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={chartText}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Bar
                  dataKey="newMembers"
                  fill="#39FF14"
                  radius={[7, 7, 0, 0]}
                  name="New Members"
                  maxBarSize={45}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>
        </div>

      </div>

      {/* ================================= */}
      {/* CHART ROW 2 */}
      {/* ================================= */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* MEMBERSHIP DISTRIBUTION */}

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">

          <div className="mb-5">
            <h3 className="text-base font-bold text-white">
              Membership Plan Distribution
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Active & historical subscriptions by plan
            </p>
          </div>

          {(charts.membershipDistribution || []).length === 0 ? (

            <div className="flex h-64 items-center justify-center text-sm text-gray-500">
              No memberships assigned yet
            </div>

          ) : (

            <div className="h-64">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={charts.membershipDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                  >

                    {charts.membershipDistribution.map((_: any, i: number) => (
                      <Cell
                        key={i}
                        fill={COLORS[i % COLORS.length]}
                        stroke="#111111"
                        strokeWidth={3}
                      />
                    ))}

                  </Pie>

                  <Tooltip contentStyle={tooltipStyle} />

                  <Legend
                    wrapperStyle={{
                      color: '#aaaaaa',
                      fontSize: '12px',
                    }}
                  />

                </PieChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

        {/* PAYMENT COLLECTION */}

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">

          <div className="mb-5">
            <h3 className="text-base font-bold text-white">
              Payment Collection by Method
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Breakdown across Cash, UPI, Cards & Bank Transfer
            </p>
          </div>

          {(charts.paymentCollection || []).length === 0 ? (

            <div className="flex h-64 items-center justify-center text-sm text-gray-500">
              No payment records yet
            </div>

          ) : (

            <div className="h-64">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart data={charts.paymentCollection}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#292929"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="mode"
                    tick={{ ...chartText, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={chartText}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val: any) => formatINR(Number(val))}
                  />

                  <Bar
                    dataKey="amount"
                    fill="#39FF14"
                    radius={[7, 7, 0, 0]}
                    name="Collected (₹)"
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

      </div>

      {/* ================================= */}
      {/* CHART ROW 3 */}
      {/* ================================= */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* MONTHLY RENEWALS */}

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">

          <div className="mb-5">
            <h3 className="text-base font-bold text-white">
              Monthly Renewals
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Membership renewals processed each month
            </p>
          </div>

          <div className="h-60">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={charts.monthlyRenewals || []}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#292929"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={chartText}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={chartText}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Bar
                  dataKey="renewals"
                  fill="#39FF14"
                  radius={[7, 7, 0, 0]}
                  name="Renewals"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>
        </div>

        {/* CRM CONVERSION */}

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-5 sm:p-6">

          <div className="mb-5">
            <h3 className="text-base font-bold text-white">
              CRM Lead Conversion Funnel
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Current prospects across pipeline stages
            </p>
          </div>

          {(charts.leadConversion || []).length === 0 ? (

            <div className="flex h-60 flex-col items-center justify-center text-sm text-gray-500">

              <Target size={30} className="mb-3 text-[#39FF14]/50" />

              <p>No CRM leads recorded yet</p>

              <Link
                href="/crm"
                className="mt-3 rounded-lg border border-[#39FF14]/30 bg-[#39FF14]/10 px-4 py-2 text-xs font-semibold text-[#39FF14] transition hover:bg-[#39FF14]/20"
              >
                Open CRM Pipeline
              </Link>

            </div>

          ) : (

            <div className="h-60">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart
                  data={charts.leadConversion}
                  layout="vertical"
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#292929"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={chartText}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="stage"
                    width={125}
                    tick={{ ...chartText, fill: '#cccccc', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip contentStyle={tooltipStyle} />

                  <Bar
                    dataKey="count"
                    fill="#39FF14"
                    radius={[0, 7, 7, 0]}
                    name="Leads"
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

      </div>

      {/* FOOTER */}

      <div className="flex flex-col items-center justify-between gap-2 border-t border-white/[0.07] pt-5 sm:flex-row">

        <p className="text-[11px] text-gray-600">
          SmartERP · Gym Management Suite
        </p>

        <div className="flex items-center gap-2 text-[11px] text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14] shadow-[0_0_8px_#39FF14]" />
          Powered by SmartERP
        </div>

      </div>

    </div>
  );
}
  