'use client';

import { Users, Mail, Phone } from 'lucide-react';
import { useGetMyTrainerMembersQuery } from '@/store/features/gym/gymExtensionApi';

export default function TrainerMembersPage() {
  const { data, isLoading } = useGetMyTrainerMembersQuery();
  const members = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <Users className="h-5 w-5" />
          </span>
          My Assigned Members
        </h1>
        <p className="erp-page-subtitle">Members currently assigned to your personal coaching roster</p>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading assigned members...</div>
        ) : members.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            No members are currently assigned to you.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Contact</th>
                  <th>Fitness Level &amp; Goals</th>
                  <th>Health Metrics</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m: any) => (
                  <tr key={m._id}>
                    <td>
                      <p className="font-semibold text-white">
                        {m.firstName} {m.lastName}
                      </p>
                      <p className="text-xs font-mono text-[#84cc16]">{m.memberCode}</p>
                    </td>
                    <td className="text-xs text-gray-400 space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-gray-500" /> {m.email}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-gray-500" /> {m.phone}
                      </p>
                    </td>
                    <td className="text-xs">
                      <p className="font-semibold text-gray-200">{m.fitnessProfile?.fitnessLevel || 'N/A'}</p>
                      <p className="text-gray-500 mt-0.5">
                        {(m.fitnessProfile?.fitnessGoals || []).map((g: string) => g.replace(/_/g, ' ')).join(', ') || 'General Fitness'}
                      </p>
                    </td>
                    <td className="text-xs text-gray-400 tabular-nums">
                      {m.healthMetrics?.weightKg
                        ? `${m.healthMetrics.weightKg} kg • BMI ${m.healthMetrics.bmi || '—'}`
                        : 'Not assessed'}
                    </td>
                    <td>
                      <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
