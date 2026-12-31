'use client';

import { CreditCard } from 'lucide-react';
import { useGetMembershipsQuery } from '@/store/features/gym/gymApi';

export default function MemberMembershipPage() {
  const { data, isLoading } = useGetMembershipsQuery();
  const memberships = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <CreditCard className="h-5 w-5" />
          </span>
          My Membership
        </h1>
        <p className="erp-page-subtitle">Current active subscription and historical membership plans</p>
      </div>

      {isLoading ? (
        <div className="erp-card p-10 text-center text-sm text-gray-500">Loading memberships...</div>
      ) : memberships.length === 0 ? (
        <div className="erp-card p-12 text-center text-sm text-gray-500">
          No memberships found for your account.
        </div>
      ) : (
        <div className="space-y-4">
          {memberships.map((m: any) => (
            <div key={m._id} className="erp-card overflow-hidden">
              <div
                className={`h-1.5 w-full ${
                  m.status === 'ACTIVE'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                    : m.status === 'FROZEN'
                    ? 'bg-gradient-to-r from-sky-500 to-cyan-500'
                    : 'bg-slate-300'
                }`}
              />
              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                      {m.membershipNumber}
                    </span>
                    <h2 className="text-xl font-extrabold text-white mt-2">
                      {m.plan?.planName || 'Gym Membership'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(m.startDate).toLocaleDateString()} → {new Date(m.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                      m.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : m.status === 'FROZEN'
                        ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                        : m.status === 'EXPIRED'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-4 border-t border-white/5 text-sm tabular-nums">
                  <div>
                    <p className="text-gray-500 text-xs">Total Amount</p>
                    <p className="font-bold text-white mt-0.5">₹{(m.totalAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Paid Amount</p>
                    <p className="font-bold text-emerald-600 mt-0.5">₹{(m.paidAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Pending Balance</p>
                    <p className="font-bold text-rose-600 mt-0.5">₹{(m.balanceAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Remaining Days</p>
                    <p className="font-bold text-[#84cc16] mt-0.5">
                      {m.status === 'ACTIVE' ? `${m.daysRemaining ?? 0} days` : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
