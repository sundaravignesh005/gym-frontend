'use client';

import { LogIn, LogOut, ClipboardList } from 'lucide-react';
import {
  useGetAttendancesQuery,
  useCheckInMutation,
  useCheckOutMutation,
} from '@/store/features/gym/gymApi';
import { useGetMonthlyEmployeeAttendanceSummaryQuery } from '@/store/features/gym/gymExtensionApi';

export default function TrainerMyAttendancePage() {
  const { data: attData, isLoading } = useGetAttendancesQuery({ entityType: 'TRAINER' });
  const { data: summaryData } = useGetMonthlyEmployeeAttendanceSummaryQuery({ entityType: 'TRAINER' });
  const [checkIn, { isLoading: checkingIn }] = useCheckInMutation();
  const [checkOut, { isLoading: checkingOut }] = useCheckOutMutation();

  const records = attData?.data || [];
  const summary = summaryData?.data || {};
  const todayStr = new Date().toISOString().split('T')[0];
  const openToday = records.find(
    (r: any) => new Date(r.date).toISOString().split('T')[0] === todayStr && !r.checkOutTime
  );

  const handleSelfCheckIn = async () => {
    try {
      await checkIn({ entityType: 'TRAINER' }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Check-in failed');
    }
  };

  const handleSelfCheckOut = async () => {
    if (!openToday) return;
    try {
      await checkOut(openToday._id).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Check-out failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <ClipboardList className="h-5 w-5" />
            </span>
            My Attendance
          </h1>
          <p className="erp-page-subtitle">Daily check-in, check-out, and monthly shift summary</p>
        </div>

        {openToday ? (
          <button onClick={handleSelfCheckOut} disabled={checkingOut} className="erp-btn-dark">
            <LogOut className="h-4 w-4 text-rose-400" />
            Check Out Now
          </button>
        ) : (
          <button onClick={handleSelfCheckIn} disabled={checkingIn} className="erp-btn-primary">
            <LogIn className="h-4 w-4" />
            Check In Now
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Days Present (This Month)</p>
          <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">{summary.totalDays || 0}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Late Arrivals</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1 tabular-nums">{summary.late || 0}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Hours Logged</p>
          <p className="text-3xl font-extrabold text-[#84cc16] mt-1 tabular-nums">{summary.totalHours || 0} hrs</p>
        </div>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading attendance logs...</div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No attendance history recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r: any) => (
                  <tr key={r._id}>
                    <td className="font-semibold text-white">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="tabular-nums text-gray-300">{new Date(r.checkInTime).toLocaleTimeString()}</td>
                    <td className="tabular-nums text-gray-400">
                      {r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : 'Active'}
                    </td>
                    <td className="tabular-nums text-gray-300 font-medium">
                      {r.duration ? `${r.duration} mins` : '—'}
                    </td>
                    <td>
                      <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
                        {r.status}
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
