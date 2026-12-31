'use client';

import { History } from 'lucide-react';
import { useGetMyTrainerScheduleQuery } from '@/store/features/gym/gymExtensionApi';

export default function TrainerSessionsPage() {
  const { data, isLoading } = useGetMyTrainerScheduleQuery();
  const sessions = data?.data?.sessions || [];
  const bookings = data?.data?.bookings || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <History className="h-5 w-5" />
          </span>
          Session History
        </h1>
        <p className="erp-page-subtitle">Completed training logs and scheduled PT appointments</p>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading sessions...</div>
        ) : sessions.length === 0 && bookings.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No session history recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Member</th>
                  <th>Date</th>
                  <th>Type / Notes</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s: any) => (
                  <tr key={s._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {s.sessionCode}
                      </span>
                    </td>
                    <td className="font-semibold text-white">
                      {s.member?.firstName} {s.member?.lastName}
                    </td>
                    <td className="text-xs text-gray-400">{new Date(s.date).toLocaleDateString()}</td>
                    <td className="text-xs text-gray-400">{s.trainerNotes || 'Workout Session'}</td>
                    <td>
                      <span className="rounded-full bg-white/5 text-gray-300 px-2.5 py-0.5 text-xs font-semibold">
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {bookings.map((b: any) => (
                  <tr key={b._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-indigo-600 bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {b.bookingCode}
                      </span>
                    </td>
                    <td className="font-semibold text-white">
                      {b.member?.firstName} {b.member?.lastName}
                    </td>
                    <td className="text-xs text-gray-400">{new Date(b.date).toLocaleDateString()}</td>
                    <td className="text-xs text-gray-400">
                      {b.type?.replace(/_/g, ' ')} ({b.startTime} – {b.endTime})
                    </td>
                    <td>
                      <span className="rounded-full bg-[#84cc16]/10 text-[#84cc16] px-2.5 py-0.5 text-xs font-semibold">
                        {b.status}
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
