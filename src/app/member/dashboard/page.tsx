'use client';

import Link from 'next/link';
import {
  CreditCard,
  UserCheck,
  IndianRupee,
  Dumbbell,
  Calendar,
  FileText,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { useGetMemberDashboardQuery } from '@/store/features/gym/gymExtensionApi';

export default function MemberDashboardPage() {
  const { data, isLoading } = useGetMemberDashboardQuery();
  const dash = data?.data;
  const member = dash?.member;
  const ms = dash?.activeMembership;
  const trainer = dash?.assignedTrainer;
  const lastPay = dash?.lastPayment;

  if (isLoading) {
    return (
      <div className="erp-card p-12 text-center text-gray-500 max-w-6xl mx-auto">
        Loading your fitness membership portal...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Executive Member Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071127] via-[#0d1c3d] to-[#1a224e] p-6 sm:p-8 text-white shadow-elevated">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#84cc16]/100/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-24 h-48 w-48 rounded-full bg-[#84cc16]/100/20 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#121214]/10 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-sm mb-3">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Member Portal • ID <span className="font-mono text-white">{member?.memberCode || 'MEM'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {member?.firstName} {member?.lastName}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 flex flex-wrap items-center gap-2">
              <span>Account Status:</span>
              <span className="inline-flex rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-semibold">
                {member?.status || 'ACTIVE'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/member/membership" className="erp-btn-secondary bg-[#121214]/10 text-white border-white/15 hover:bg-[#121214]/20">
              View Membership
            </Link>
            <Link href="/member/invoices" className="erp-btn-primary">
              <FileText className="h-4 w-4" />
              Download Invoices
            </Link>
          </div>
        </div>
      </div>

      {/* Key Member Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/member/membership" className="erp-kpi-card border-t-4 border-t-blue-600 group">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Membership Plan</p>
            <CreditCard className="h-5 w-5 text-[#84cc16] group-hover:scale-110 transition" />
          </div>
          <p className="text-lg font-extrabold text-white mt-2">{ms?.plan?.planName || 'No Active Plan'}</p>
          <p className="text-xs text-gray-500 mt-2">
            Status: <span className="font-semibold text-gray-200">{ms?.status || 'NONE'}</span>
          </p>
        </Link>

        <Link href="/member/renewals" className="erp-kpi-card border-t-4 border-t-amber-500 group">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Remaining Days</p>
            <Calendar className="h-5 w-5 text-amber-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            {ms ? `${ms.daysRemaining ?? 0} days` : '—'}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            {ms
              ? `${new Date(ms.startDate).toLocaleDateString()} → ${new Date(ms.endDate).toLocaleDateString()}`
              : 'Not enrolled'}
          </p>
        </Link>

        <Link href="/member/payments" className="erp-kpi-card border-t-4 border-t-emerald-500 group">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Payment Status</p>
            <IndianRupee className="h-5 w-5 text-emerald-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-lg font-extrabold text-white mt-2">
            {(dash?.paymentStatus || 'NO_DUES').replace(/_/g, ' ')}
          </p>
          <p className="text-xs text-gray-500 mt-2 tabular-nums">
            {lastPay
              ? `Last: ₹${lastPay.amount} on ${new Date(lastPay.paymentDate).toLocaleDateString()}`
              : 'No payments yet'}
          </p>
        </Link>

        <Link href="/member/trainer" className="erp-kpi-card border-t-4 border-t-indigo-600 group">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Assigned Trainer</p>
            <Dumbbell className="h-5 w-5 text-indigo-600 group-hover:scale-110 transition" />
          </div>
          <p className="text-lg font-extrabold text-white mt-2">
            {trainer ? `${trainer.firstName} ${trainer.lastName}` : 'Not Assigned'}
          </p>
          <p className="text-xs text-gray-500 mt-2 font-mono">
            {trainer ? trainer.trainerCode : 'Contact front desk'}
          </p>
        </Link>
      </div>

      {/* Recent Attendance & Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="erp-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="font-bold text-white flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#84cc16]" />
              Recent Attendance
            </h2>
            <Link href="/member/attendance" className="inline-flex items-center gap-1 text-xs font-semibold text-[#84cc16] hover:underline">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {(dash?.recentAttendance || []).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No check-ins recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {dash.recentAttendance.slice(0, 6).map((a: any) => (
                <div
                  key={a._id}
                  className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 flex justify-between items-center text-sm"
                >
                  <div>
                    <p className="font-semibold text-white">{new Date(a.date).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-500 tabular-nums mt-0.5">
                      In: {new Date(a.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {a.checkOutTime &&
                        ` • Out: ${new Date(a.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#84cc16]/10 text-[#84cc16] px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                    {a.duration ? `${a.duration} min` : 'Checked In'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="erp-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="font-bold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600" />
              Recent Invoices
            </h2>
            <Link href="/member/invoices" className="inline-flex items-center gap-1 text-xs font-semibold text-[#84cc16] hover:underline">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {(dash?.invoices || []).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No invoices issued yet.</p>
          ) : (
            <div className="space-y-2.5">
              {dash.invoices.slice(0, 5).map((inv: any) => (
                <div
                  key={inv._id}
                  className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 flex justify-between items-center text-sm"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#84cc16]">{inv.invoiceNumber}</p>
                    <p className="text-xs text-gray-500 tabular-nums mt-0.5">
                      {new Date(inv.invoiceDate).toLocaleDateString()} • Total: ₹{(inv.totalAmount ?? inv.total ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                      inv.status === 'PAID'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : inv.status === 'PARTIALLY_PAID'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {inv.status.replace(/_/g, ' ')}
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
