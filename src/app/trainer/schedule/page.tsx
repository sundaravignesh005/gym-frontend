'use client';

import { Calendar } from 'lucide-react';
import { useGetMyTrainerScheduleQuery } from '@/store/features/gym/gymExtensionApi';

export default function TrainerSchedulePage() {
  const { data, isLoading } = useGetMyTrainerScheduleQuery();
  const bookings = data?.data?.bookings || [];
  const schedules = data?.data?.schedules || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <Calendar className="h-5 w-5" />
          </span>
          My Schedule
        </h1>
        <p className="erp-page-subtitle">Assigned personal training bookings and scheduled workout sessions</p>
      </div>

      {isLoading ? (
        <div className="erp-card p-12 text-center text-sm text-gray-500">Loading schedules...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="erp-card p-6 space-y-4">
            <h2 className="font-bold text-white border-b border-white/5 pb-3">
              PT &amp; Assessment Bookings ({bookings.length})
            </h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No bookings assigned.</p>
            ) : (
              <div className="space-y-2.5">
                {bookings.map((b: any) => (
                  <div
                    key={b._id}
                    className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 text-sm flex justify-between items-center"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {b.member?.firstName} {b.member?.lastName}{' '}
                        <span className="font-mono text-xs text-[#84cc16]">({b.bookingCode})</span>
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {new Date(b.date).toLocaleDateString()} • {b.startTime} – {b.endTime} •{' '}
                        {b.type?.replace(/_/g, ' ')}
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

          <div className="erp-card p-6 space-y-4">
            <h2 className="font-bold text-white border-b border-white/5 pb-3">
              Assigned Schedules ({schedules.length})
            </h2>
            {schedules.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No workout schedules assigned.</p>
            ) : (
              <div className="space-y-2.5">
                {schedules.map((s: any) => (
                  <div
                    key={s._id}
                    className="rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5 text-sm flex justify-between items-center"
                  >
                    <div>
                      <p className="font-semibold text-white">{s.workoutName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {s.member?.firstName} {s.member?.lastName} • {new Date(s.scheduledDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="rounded-full bg-white/5 text-gray-300 px-2.5 py-0.5 text-xs font-semibold">
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
