'use client';

import { useState } from 'react';
import {
  useGetAttendanceStatsQuery,
  useGetPeakHoursQuery,
  useGetWeeklyTrendsQuery,
  useGetAttendancesQuery,
  useGetMembersQuery,
  useGetPaymentsQuery,
  useGetMembershipsQuery,
} from '@/store/features/gym/gymApi';
import { useGetAiRevenueInsightsQuery } from '@/store/features/gym/gymExtensionApi';
import { BarChart3, TrendingUp, Users, Clock, FileSpreadsheet, IndianRupee } from 'lucide-react';

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState({
    fromDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
  });

  const { data: statsData, isLoading: statsLoading } = useGetAttendanceStatsQuery(dateRange);
  const { data: peakHoursData, isLoading: peakLoading } = useGetPeakHoursQuery(dateRange);
  const { data: trendsData, isLoading: trendsLoading } = useGetWeeklyTrendsQuery(dateRange);

  const { data: attendanceData } = useGetAttendancesQuery({});
  const { data: membersData } = useGetMembersQuery({});
  const { data: paymentsData } = useGetPaymentsQuery({});
  const { data: membershipsData } = useGetMembershipsQuery({});
  const { data: revenueInsightsData } = useGetAiRevenueInsightsQuery();
  const revInsights = revenueInsightsData?.data;

  const stats = statsData?.data;
  const peakHours = peakHoursData?.data;
  const trends = trendsData?.data;

  const attendance = attendanceData?.data || [];
  const members = membersData?.data || [];
  const payments = paymentsData?.data || [];
  const memberships = membershipsData?.data || [];

  const exportToExcel = (type: string) => {
    let csvContent = '';
    let filename = '';

    if (type === 'attendance') {
      csvContent = 'Member Code,Member Name,Date,Check In,Check Out,Duration (mins)\n';
      attendance.forEach((a: any) => {
        const member = typeof a.member === 'object' ? a.member : null;
        csvContent += `${member?.memberCode || 'N/A'},${member?.fullName || 'N/A'},${new Date(a.date).toLocaleDateString()},${a.checkInTime},${a.checkOutTime || 'N/A'},${a.duration || 'N/A'}\n`;
      });
      filename = 'attendance-full-report.csv';
    } else if (type === 'member-attendance') {
      csvContent = 'Member Code,Member Name,Email,Phone,Total Visits,Last Visit\n';
      members.forEach((member: any) => {
        const memberAttendance = attendance.filter(
          (a: any) => (typeof a.member === 'object' ? a.member._id : a.member) === member._id
        );
        const lastVisit =
          memberAttendance.length > 0
            ? new Date(memberAttendance[memberAttendance.length - 1].date).toLocaleDateString()
            : 'Never';
        csvContent += `${member.memberCode},${member.fullName},${member.email},${member.phone},${memberAttendance.length},${lastVisit}\n`;
      });
      filename = 'member-attendance-summary.csv';
    } else if (type === 'payments') {
      csvContent = 'Payment #,Member,Date,Amount,Mode,Status\n';
      payments.forEach((p: any) => {
        const member = typeof p.member === 'object' ? p.member : null;
        csvContent += `${p.paymentNumber},${member?.fullName || 'N/A'},${new Date(p.paymentDate).toLocaleDateString()},${p.amount},${p.paymentMode},${p.status}\n`;
      });
      filename = 'payments-report.csv';
    } else if (type === 'memberships') {
      csvContent = 'Membership #,Member,Plan,Start Date,End Date,Status,Amount\n';
      memberships.forEach((m: any) => {
        const member = typeof m.member === 'object' ? m.member : null;
        const plan = typeof m.plan === 'object' ? m.plan : null;
        csvContent += `${m.membershipNumber},${member?.fullName || 'N/A'},${plan?.planName || 'N/A'},${new Date(m.startDate).toLocaleDateString()},${new Date(m.endDate).toLocaleDateString()},${m.status},${m.totalAmount}\n`;
      });
      filename = 'memberships-report.csv';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-sm">
              <BarChart3 className="h-5 w-5" />
            </span>
            Reports &amp; Business Analytics
          </h1>
          <p className="erp-page-subtitle">Attendance intelligence, financial collections, and CSV exports</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportToExcel('attendance')} className="erp-btn-secondary text-xs">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Attendance CSV
          </button>
          <button onClick={() => exportToExcel('member-attendance')} className="erp-btn-secondary text-xs">
            <FileSpreadsheet className="h-4 w-4 text-[#84cc16]" />
            Member Summary CSV
          </button>
          <button onClick={() => exportToExcel('payments')} className="erp-btn-secondary text-xs">
            <FileSpreadsheet className="h-4 w-4 text-purple-600" />
            Payments CSV
          </button>
          <button onClick={() => exportToExcel('memberships')} className="erp-btn-secondary text-xs">
            <FileSpreadsheet className="h-4 w-4 text-amber-600" />
            Memberships CSV
          </button>
        </div>
      </div>

      {/* Date Range */}
      <div className="erp-card p-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="erp-label">From Date</label>
          <input
            type="date"
            value={dateRange.fromDate}
            onChange={(e) => setDateRange({ ...dateRange, fromDate: e.target.value })}
            className="erp-input w-44"
          />
        </div>
        <div>
          <label className="erp-label">To Date</label>
          <input
            type="date"
            value={dateRange.toDate}
            onChange={(e) => setDateRange({ ...dateRange, toDate: e.target.value })}
            className="erp-input w-44"
          />
        </div>
      </div>

      {/* Financial Summary */}
      {revInsights && (
        <div className="erp-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-emerald-600" />
            Financial &amp; Revenue Report
          </h2>
          <p className="text-sm text-gray-400">{revInsights.summary}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/70 p-4">
              <p className="text-xs font-semibold uppercase text-emerald-700">This Month Revenue</p>
              <p className="text-2xl font-extrabold text-emerald-800 mt-1 tabular-nums">
                ₹{(revInsights.thisMonthRevenue || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl bg-[#84cc16]/10/80 border border-blue-200/70 p-4">
              <p className="text-xs font-semibold uppercase text-[#84cc16]">Last Month Revenue</p>
              <p className="text-2xl font-extrabold text-blue-800 mt-1 tabular-nums">
                ₹{(revInsights.lastMonthRevenue || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/80 border border-rose-200/70 p-4">
              <p className="text-xs font-semibold uppercase text-rose-700">Outstanding Receivables</p>
              <p className="text-2xl font-extrabold text-rose-800 mt-1 tabular-nums">
                ₹{(revInsights.totalOutstanding || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Attendance KPIs */}
      {statsLoading ? (
        <div className="erp-card p-8 text-center text-gray-500 text-sm">Loading statistics...</div>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="erp-kpi-card flex items-center gap-4">
            <div className="p-3 bg-[#84cc16]/10 rounded-xl text-[#84cc16]"><Users className="h-6 w-6" /></div>
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Total Attendance</p>
              <p className="text-2xl font-extrabold text-white tabular-nums">{stats.totalAttendance}</p>
            </div>
          </div>
          <div className="erp-kpi-card flex items-center gap-4">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600"><Users className="h-6 w-6" /></div>
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Unique Members</p>
              <p className="text-2xl font-extrabold text-white tabular-nums">{stats.uniqueMembers}</p>
            </div>
          </div>
          <div className="erp-kpi-card flex items-center gap-4">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600"><TrendingUp className="h-6 w-6" /></div>
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Avg Daily</p>
              <p className="text-2xl font-extrabold text-white tabular-nums">{stats.avgDailyAttendance}</p>
            </div>
          </div>
          <div className="erp-kpi-card flex items-center gap-4">
            <div className="p-3 bg-amber-50 rounded-xl text-amber-600"><Clock className="h-6 w-6" /></div>
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Check-ins</p>
              <p className="text-2xl font-extrabold text-white tabular-nums">{stats.checkInCount}</p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {!peakLoading && peakHours && (
          <div className="erp-card p-6">
            <h2 className="text-lg font-bold text-white mb-1">Peak Hours</h2>
            <p className="text-xs text-gray-500 mb-4">
              Busiest window: <span className="font-bold text-[#84cc16]">{peakHours.peakHour}</span> ({peakHours.peakHourCount} check-ins)
            </p>
            <div className="space-y-2.5">
              {peakHours.hourlyDistribution.slice(0, 10).map((hour) => (
                <div key={hour.hour} className="flex items-center gap-3">
                  <span className="text-xs font-mono text-gray-400 w-28">{hour.timeRange}</span>
                  <div className="flex-1 bg-white/5 rounded-full h-5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#84cc16] to-emerald-500 h-5 rounded-full flex items-center justify-end px-2"
                      style={{ width: `${Math.max(8, (hour.count / (peakHours.peakHourCount || 1)) * 100)}%` }}
                    >
                      <span className="text-[11px] text-white font-bold">{hour.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!trendsLoading && trends && (
          <div className="erp-card p-6">
            <h2 className="text-lg font-bold text-white mb-1">Weekly Trends</h2>
            <p className="text-xs text-gray-500 mb-4">
              Busiest day: <span className="font-bold text-emerald-600">{trends.busiestDay}</span> ({trends.busiestDayCount} check-ins)
            </p>
            <div className="space-y-2.5">
              {trends.weeklyDistribution.map((day) => (
                <div key={day.dayOfWeek} className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-gray-400 w-24">{day.dayName}</span>
                  <div className="flex-1 bg-white/5 rounded-full h-5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-600 h-5 rounded-full flex items-center justify-end px-2"
                      style={{ width: `${Math.max(8, (day.count / (trends.busiestDayCount || 1)) * 100)}%` }}
                    >
                      <span className="text-[11px] text-white font-bold">{day.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
