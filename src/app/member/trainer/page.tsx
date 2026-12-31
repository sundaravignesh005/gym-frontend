'use client';

import { Dumbbell, Mail, Phone, Award } from 'lucide-react';
import { useGetMyAssignedTrainerQuery } from '@/store/features/gym/gymExtensionApi';

export default function MemberTrainerPage() {
  const { data, isLoading } = useGetMyAssignedTrainerQuery();
  const trainer = data?.data;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <Dumbbell className="h-5 w-5" />
          </span>
          My Assigned Trainer
        </h1>
        <p className="erp-page-subtitle">Contact information and coaching credentials of your assigned trainer</p>
      </div>

      {isLoading ? (
        <div className="erp-card p-10 text-center text-sm text-gray-500">Loading trainer details...</div>
      ) : !trainer ? (
        <div className="erp-card p-12 text-center text-sm text-gray-500">
          No trainer has been assigned to your account yet. Contact the front desk for trainer matching.
        </div>
      ) : (
        <div className="erp-card overflow-hidden">
          <div className="h-2 w-full bg-gradient-to-r from-[#84cc16] to-emerald-500" />
          <div className="p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-white">
                  {trainer.firstName} {trainer.lastName}
                </h2>
                <p className="text-xs font-mono font-semibold text-[#84cc16] mt-1">{trainer.trainerCode}</p>
              </div>
              <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 text-xs font-semibold">
                {trainer.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
              <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.02] p-3.5 text-gray-300">
                <Mail className="h-4 w-4 text-[#84cc16] shrink-0" />
                <span>{trainer.email}</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.02] p-3.5 text-gray-300">
                <Phone className="h-4 w-4 text-[#84cc16] shrink-0" />
                <span>{trainer.phone}</span>
              </div>
              {trainer.qualification && (
                <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.02] p-3.5 text-gray-300">
                  <Award className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>{trainer.qualification}</span>
                </div>
              )}
              {trainer.experience !== undefined && (
                <div className="rounded-xl bg-white/[0.02] p-3.5 font-semibold text-gray-300">
                  Experience: {trainer.experience} years
                </div>
              )}
            </div>

            {Array.isArray(trainer.specialization) && trainer.specialization.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
                  Specializations
                </p>
                <div className="flex flex-wrap gap-2">
                  {trainer.specialization.map((s: string, i: number) => (
                    <span
                      key={i}
                      className="rounded-xl bg-[#84cc16]/10 text-[#84cc16] border border-blue-200 px-3 py-1 text-xs font-semibold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
