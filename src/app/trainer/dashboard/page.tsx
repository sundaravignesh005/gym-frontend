'use client';

import Link from 'next/link';
import {
  Users,
  Calendar,
  UserCheck,
  Wallet,
  Clock,
  Activity,
  Dumbbell,
  ArrowUpRight,
} from 'lucide-react';
import { useGetTrainerDashboardQuery } from '@/store/features/gym/gymExtensionApi';

export default function TrainerDashboardPage() {
  const { data, isLoading } = useGetTrainerDashboardQuery();
  const dash = data?.data;
  const summary = dash?.summary || {};

  if (isLoading) {
    return (
      <div className="erp-card p-12 text-center text-gray-500 max-w-6xl mx-auto">
        Loading trainer command center...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Executive Role Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071127] via-[#0c1b3a] to-[#0f2b46] p-6 sm:p-8 text-white shadow-elevated">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#84cc16]/100/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-20 h-48 w-48 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#121214]/10 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-sm mb-3">
              <Dumbbell className="h-3.5 w-3.5 text-emerald-400" />
              Trainer Portal • {dash?.trainer?.trainerCode || 'Coach'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {dash?.trainer?.firstName} {dash?.trainer?.lastName}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              Manage assigned athletes, record session attendance, and track your schedule &amp; payroll
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/trainer/attendance" className="erp-btn-secondary bg-[#121214]/10 text-white border-white/15 hover:bg-[#121214]/20">
              My Check-In
            </Link>
            <Link href="/trainer/member-attendance" className="erp-btn-primary">
              Mark Member Attendance
            </Link>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/trainer/members" className="erp-kpi-card border-t-4 border-t-blue-600 group">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Assigned Members</p>
            <Users className="h-5 w-5 text-[#84cc16] group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2 tabular-nums">
            {summary.totalAssignedMembers || 0}
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#84cc16] mt-2">
            View roster <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link href="/trainer/schedule" className="erp-kpi-card border-t-4 border-t-indigo-600 group">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Today&apos;s Sessions</p>
            <Calendar className="h-5 w-5 text-indigo-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2 tabular-nums">
            {summary.todaysSessionsCount || 0}
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 mt-2">
            Open schedule <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link href="/trainer/attendance" className="erp-kpi-card border-t-4 border-t-emerald-500 group">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">My Attendance</p>
            <UserCheck className="h-5 w-5 text-emerald-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2 tabular-nums">
            {summary.monthlyAttendanceDays || 0} days
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Today:{' '}
            <span className="font-semibold text-emerald-700">
              {(summary.todayAttendanceStatus || 'NOT_CHECKED_IN').replace(/_/g, ' ')}
            </span>
          </p>
        </Link>

        <Link href="/trainer/salary" className="erp-kpi-card border-t-4 border-t-amber-500 group">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Latest Compensation</p>
            <Wallet className="h-5 w-5 text-amber-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2 tabular-nums">
            ₹{(summary.latestSalary?.netSalary || dash?.trainer?.basicSalary || dash?.trainer?.salary || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-500 mt-2">{summary.latestSalary?.status || 'Monthly Base'}</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Schedules */}
        <div className="erp-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#84cc16]" />
              Upcoming Schedules &amp; Bookings
            </h2>
            <Link href="/trainer/schedule" className="text-xs font-semibold text-[#84cc16] hover:underline">
              View all
            </Link>
          </div>
          {(dash?.upcomingBookings || []).length === 0 && (dash?.upcomingSchedules || []).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No upcoming sessions scheduled.</p>
          ) : (
            <div className="space-y-2.5">
              {(dash?.upcomingBookings || []).slice(0, 5).map((b: any) => (
                <div
                  key={b._id}
                  className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 flex justify-between items-center text-sm"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {b.member?.firstName} {b.member?.lastName} ({b.type?.replace(/_/g, ' ')})
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(b.date).toLocaleDateString()} • {b.startTime} – {b.endTime}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#84cc16]/10 text-[#84cc16] border border-blue-200 px-2.5 py-0.5 text-xs font-semibold">
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activities */}
        <div className="erp-card p-6 space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h2 className="font-bold text-white flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-600" />
              Recent Activities
            </h2>
          </div>
          {(dash?.recentActivities || []).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No recent activities recorded.</p>
          ) : (
            <div className="space-y-2.5">
              {dash.recentActivities.map((act: any, i: number) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/10/80 bg-white/[0.02]/60 p-3.5 flex justify-between items-center text-sm"
                >
                  <div>
                    <p className="font-semibold text-white">{act.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{new Date(act.date).toLocaleString()}</p>
                  </div>
                  <span className="rounded-full bg-[#84cc16]/10 text-[#84cc16] px-2.5 py-0.5 text-xs font-semibold">
                    {act.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
