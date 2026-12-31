'use client';

import { RefreshCw, Check } from 'lucide-react';
import { useGetMembershipsQuery, useGetMembershipPlansQuery } from '@/store/features/gym/gymApi';

export default function MemberRenewalsPage() {
  const { data: msData, isLoading } = useGetMembershipsQuery();
  const { data: plansData } = useGetMembershipPlansQuery();

  const memberships = msData?.data || [];
  const active = memberships.find((m: any) => m.status === 'ACTIVE') || memberships[0];
  const plans = (plansData?.data || []).filter((p: any) => p.isActive);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <RefreshCw className="h-5 w-5" />
          </span>
          Renewal Details
        </h1>
        <p className="erp-page-subtitle">Track expiry timeline and explore available renewal packages</p>
      </div>

      {isLoading ? (
        <div className="erp-card p-10 text-center text-sm text-gray-500">Loading renewal details...</div>
      ) : active ? (
        <div className="erp-card overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#84cc16] to-emerald-500" />
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Current Membership Standing</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="rounded-xl bg-white/[0.02] p-3.5">
                <p className="text-gray-500 text-xs">Plan</p>
                <p className="font-bold text-white mt-0.5">
                  {(typeof active.plan === 'object' ? active.plan?.planName : null) || 'Membership'}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.02] p-3.5">
                <p className="text-gray-500 text-xs">Expiry Date</p>
                <p className="font-bold text-white mt-0.5">{new Date(active.endDate).toLocaleDateString()}</p>
              </div>
              <div className="rounded-xl bg-[#84cc16]/10/70 p-3.5">
                <p className="text-[#84cc16] text-xs font-semibold">Remaining Days</p>
                <p className="font-extrabold text-[#84cc16] text-lg mt-0.5 tabular-nums">
                  {active.daysRemaining ?? 0} days
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.02] p-3.5">
                <p className="text-gray-500 text-xs">Status</p>
                <p className="font-bold text-white mt-0.5">{active.status}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              To renew or upgrade your membership, please contact the gym front desk.
            </p>
          </div>
        </div>
      ) : (
        <div className="erp-card p-8 text-sm text-gray-500">No active membership on file.</div>
      )}

      <div>
        <h2 className="text-lg font-bold text-white mb-4">Available Membership Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((p: any) => (
            <div key={p._id} className="erp-card-hover overflow-hidden flex flex-col">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#84cc16] to-emerald-500" />
              <div className="p-6 space-y-3 flex-1">
                <h3 className="font-bold text-white text-lg">{p.planName}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {p.duration?.value} {p.duration?.unit}
                </p>
                <p className="text-3xl font-extrabold text-[#84cc16] tabular-nums">
                  ₹{Number(p.price).toLocaleString('en-IN')}
                </p>
                {p.description && <p className="text-xs text-gray-400">{p.description}</p>}
                {Array.isArray(p.features) && p.features.length > 0 && (
                  <ul className="space-y-1.5 pt-2 border-t border-white/5">
                    {p.features.slice(0, 4).map((f: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-gray-400">
                        <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
