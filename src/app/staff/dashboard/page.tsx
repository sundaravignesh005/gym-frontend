'use client';

import Link from 'next/link';
import {
  Briefcase,
  UserCheck,
  CalendarOff,
  Wallet,
  LogIn,
  LogOut,
  Download,
  Clock,
} from 'lucide-react';
import { useGetStaffDashboardQuery } from '@/store/features/gym/gymExtensionApi';
import { useCheckInMutation, useCheckOutMutation } from '@/store/features/gym/gymApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function StaffDashboardPage() {
  const { data, isLoading } = useGetStaffDashboardQuery();
  const [checkIn, { isLoading: checkingIn }] = useCheckInMutation();
  const [checkOut, { isLoading: checkingOut }] = useCheckOutMutation();

  const dash = data?.data;
  const staff = dash?.staff;
  const todayAtt = dash?.todayAttendance;
  const monthly = dash?.monthlySummary || {};
  const balance = dash?.leaveBalance || {};

  const handleCheckIn = async () => {
    try {
      await checkIn({ entityType: 'STAFF' }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    if (!todayAtt?._id) return;
    try {
      await checkOut(todayAtt._id).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Check-out failed');
    }
  };

  if (isLoading) {
    return (
      <div className="erp-card p-12 text-center text-gray-500 max-w-6xl mx-auto">
        Loading staff workspace...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Executive Staff Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071127] via-[#0c1d3e] to-[#13294b] p-6 sm:p-8 text-white shadow-elevated">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#84cc16]/100/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-20 h-48 w-48 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#121214]/10 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-sm mb-3">
              <Briefcase className="h-3.5 w-3.5 text-sky-400" />
              Staff Portal • {staff?.employeeCode || 'EMP'} • {staff?.department || 'Operations'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {staff?.firstName} {staff?.lastName}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              {staff?.designation || 'Gym Operations Staff'} • Attendance, Leave Balance &amp; Payslips
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {dash?.todayStatus === 'NOT_CHECKED_IN' && (
              <button
                onClick={handleCheckIn}
                disabled={checkingIn}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition"
              >
                <LogIn className="h-4 w-4" />
                Check In Now
              </button>
            )}
            {dash?.todayStatus === 'CHECKED_IN' && (
              <button
                onClick={handleCheckOut}
                disabled={checkingOut}
                className="erp-btn-primary"
              >
                <LogOut className="h-4 w-4" />
                Check Out Now
              </button>
            )}
            <Link
              href="/staff/leaves"
              className="erp-btn-secondary bg-[#121214]/10 text-white border-white/15 hover:bg-[#121214]/20"
            >
              Apply Leave
            </Link>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Today&apos;s Status</p>
            <Clock className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-xl font-extrabold text-white mt-2">
            {(dash?.todayStatus || 'NOT_CHECKED_IN').replace(/_/g, ' ')}
          </p>
          <p className="text-xs text-gray-500 mt-2 tabular-nums">
            {todayAtt?.checkInTime
              ? `In: ${new Date(todayAtt.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : 'Not checked in yet'}
            {todayAtt?.checkOutTime
              ? ` • Out: ${new Date(todayAtt.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : ''}
          </p>
        </div>

        <Link href="/staff/attendance" className="erp-kpi-card border-t-4 border-t-blue-600">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Monthly Attendance</p>
            <UserCheck className="h-5 w-5 text-[#84cc16]" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">{monthly.totalDays || 0} days</p>
          <p className="text-xs text-gray-500 mt-2 tabular-nums">
            {monthly.lateDays || 0} late • {monthly.totalHours || 0} hrs logged
          </p>
        </Link>

        <Link href="/staff/leaves" className="erp-kpi-card border-t-4 border-t-amber-500">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Leave Balance</p>
            <CalendarOff className="h-5 w-5 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            {(balance.casual ?? 0) + (balance.sick ?? 0) + (balance.annual ?? 0)} days
          </p>
          <p className="text-xs text-gray-500 mt-2 tabular-nums">
            Casual {balance.casual ?? 0} • Sick {balance.sick ?? 0} • Annual {balance.annual ?? 0}
          </p>
        </Link>

        <Link href="/staff/salary" className="erp-kpi-card border-t-4 border-t-indigo-600">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Gross Compensation</p>
            <Wallet className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            ₹{((staff?.basicSalary || 0) + (staff?.allowances || 0)).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-500 mt-2">{staff?.salaryType || 'MONTHLY'}</p>
        </Link>
      </div>

      {/* Recent Payslips & Leave Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="erp-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="font-bold text-white">Recent Payslips</h2>
            <Link href="/staff/payslips" className="text-xs font-semibold text-[#84cc16] hover:underline">
              View all
            </Link>
          </div>
          {(dash?.recentPayslips || []).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No payslips issued yet.</p>
          ) : (
            <div className="space-y-2.5">
              {dash.recentPayslips.map((p: any) => (
                <div
                  key={p._id}
                  className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {MONTHS[(p.month || 1) - 1]} {p.year} —{' '}
                      <span className="font-mono text-xs text-[#84cc16]">{p.payslipNumber}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                      Net: ₹{(p.netSalary || 0).toLocaleString('en-IN')} • {p.status}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      downloadAuthenticatedPdf(`/gym/salaries/${p._id}/payslip`, `${p.payslipNumber}.pdf`).catch((e) =>
                        alert(e.message)
                      )
                    }
                    className="erp-btn-secondary py-1.5 px-3 text-xs"
                  >
                    <Download className="h-3.5 w-3.5 text-[#84cc16]" />
                    PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="erp-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="font-bold text-white">Recent Leave Requests</h2>
            <Link href="/staff/leaves" className="text-xs font-semibold text-[#84cc16] hover:underline">
              Apply / Manage
            </Link>
          </div>
          {(dash?.recentLeaves || []).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No leave requests submitted.</p>
          ) : (
            <div className="space-y-2.5">
              {dash.recentLeaves.slice(0, 5).map((l: any) => (
                <div
                  key={l._id}
                  className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {l.leaveType} ({l.days} day{l.days > 1 ? 's' : ''})
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                      l.status === 'APPROVED'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : l.status === 'REJECTED'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {l.status}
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
