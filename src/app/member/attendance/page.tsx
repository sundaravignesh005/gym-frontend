'use client';

import { UserCheck, Clock } from 'lucide-react';
import { useGetAttendancesQuery } from '@/store/features/gym/gymApi';

export default function MemberAttendancePage() {
  const { data, isLoading } = useGetAttendancesQuery({ entityType: 'MEMBER' });
  const records = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <UserCheck className="h-5 w-5" />
          </span>
          My Attendance History
        </h1>
        <p className="erp-page-subtitle">Your recorded gym check-ins and workout session durations</p>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading attendance...</div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No attendance records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Entry Time</th>
                  <th>Exit Time</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r: any) => (
                  <tr key={r._id}>
                    <td className="font-semibold text-white">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="tabular-nums text-gray-300">
                      {new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="tabular-nums text-gray-400">
                      {r.checkOutTime
                        ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Inside Gym'}
                    </td>
                    <td className="tabular-nums font-medium text-gray-300">
                      {r.duration ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#84cc16]" />
                          {r.duration} mins
                        </span>
                      ) : (
                        '—'
                      )}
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
