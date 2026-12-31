'use client';

import { useState } from 'react';
import { UserCheck, LogIn, LogOut, Calendar } from 'lucide-react';
import { useGetMyTrainerMembersQuery } from '@/store/features/gym/gymExtensionApi';
import { useGetAttendancesQuery, useCheckInMutation, useCheckOutMutation } from '@/store/features/gym/gymApi';

export default function TrainerMemberAttendancePage() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const { data: membersData } = useGetMyTrainerMembersQuery();
  const { data: attendanceData, isLoading } = useGetAttendancesQuery({
    entityType: 'MEMBER',
    date: selectedDate,
  });
  const [checkIn, { isLoading: isCheckingIn }] = useCheckInMutation();
  const [checkOut, { isLoading: isCheckingOut }] = useCheckOutMutation();

  const members = membersData?.data || [];
  const attendances = attendanceData?.data || [];

  const getActiveRecord = (memberId: string) =>
    attendances.find((a: any) => (a.member?._id || a.member) === memberId && !a.checkOutTime);

  const handleCheckIn = async (memberId: string) => {
    try {
      await checkIn({ entityType: 'MEMBER', member: memberId }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to record check-in');
    }
  };

  const handleCheckOut = async (attId: string) => {
    try {
      await checkOut(attId).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to record check-out');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <UserCheck className="h-5 w-5" />
            </span>
            Assigned Member Attendance
          </h1>
          <p className="erp-page-subtitle">Record authorized session check-ins and check-outs for your roster</p>
        </div>
        <div className="flex items-center gap-2 bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2 shadow-card">
          <Calendar className="w-4 h-4 text-[#84cc16]" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm font-medium text-gray-200 outline-none bg-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="erp-card p-6 space-y-4">
          <h2 className="font-bold text-white border-b border-white/5 pb-3">Assigned Roster</h2>
          {members.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No assigned members.</p>
          ) : (
            <div className="space-y-2.5">
              {members.map((m: any) => {
                const active = getActiveRecord(m._id);
                return (
                  <div
                    key={m._id}
                    className="flex items-center justify-between rounded-xl border border-white/10/80 bg-white/[0.02]/50 p-3.5"
                  >
                    <div>
                      <p className="font-semibold text-sm text-white">
                        {m.firstName} {m.lastName}
                      </p>
                      <p className="text-xs text-gray-500 font-mono">
                        {m.memberCode} • {m.phone}
                      </p>
                    </div>
                    {active ? (
                      <button
                        onClick={() => handleCheckOut(active._id)}
                        disabled={isCheckingOut}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Check Out
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCheckIn(m._id)}
                        disabled={isCheckingIn}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        Check In
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="erp-card p-6 space-y-4">
          <h2 className="font-bold text-white border-b border-white/5 pb-3">
            Session Log ({selectedDate})
          </h2>
          {isLoading ? (
            <p className="text-sm text-gray-500 py-6 text-center">Loading logs...</p>
          ) : attendances.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No attendance logged for this date.</p>
          ) : (
            <div className="space-y-2.5">
              {attendances.map((a: any) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between rounded-xl border border-white/10/80 p-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {a.member?.firstName} {a.member?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 tabular-nums mt-0.5">
                      In: {new Date(a.checkInTime).toLocaleTimeString()}
                      {a.checkOutTime ? ` • Out: ${new Date(a.checkOutTime).toLocaleTimeString()}` : ' • Active'}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
                    {a.status}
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
