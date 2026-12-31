'use client';

import { useState } from 'react';
import {
  useGetAttendancesQuery,
  useGetMembersQuery,
  useGetTrainersQuery,
  useCheckInMutation,
  useCheckOutMutation,
} from '@/store/features/gym/gymApi';
import { useGetStaffQuery } from '@/store/features/gym/gymExtensionApi';
import { UserCheck, Search, LogIn, LogOut, Calendar, Clock, Users, Dumbbell, Briefcase } from 'lucide-react';

type EntityTab = 'MEMBER' | 'TRAINER' | 'STAFF';

export default function AttendancePage() {
  const [activeTab, setActiveTab] = useState<EntityTab>('MEMBER');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: attendanceData, isLoading } = useGetAttendancesQuery({
    entityType: activeTab,
    date: selectedDate,
  });
  const { data: membersData } = useGetMembersQuery();
  const { data: trainersData } = useGetTrainersQuery();
  const { data: staffData } = useGetStaffQuery();

  const [checkIn, { isLoading: isCheckingIn }] = useCheckInMutation();
  const [checkOut, { isLoading: isCheckingOut }] = useCheckOutMutation();

  const attendances = attendanceData?.data || [];
  const members = membersData?.data || [];
  const trainers = trainersData?.data || [];
  const staffList = staffData?.data || [];

  const directory = activeTab === 'MEMBER' ? members : activeTab === 'TRAINER' ? trainers : staffList;

  const filteredDirectory = directory.filter((item: any) => {
    const code = item.memberCode || item.trainerCode || item.employeeCode || '';
    const fullName = `${item.firstName || ''} ${item.lastName || ''}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.phone || '').includes(searchTerm)
    );
  });

  const handleCheckIn = async (entityId: string) => {
    try {
      const payload: any = { entityType: activeTab };
      if (activeTab === 'MEMBER') payload.member = entityId;
      if (activeTab === 'TRAINER') payload.trainer = entityId;
      if (activeTab === 'STAFF') payload.staff = entityId;
      await checkIn(payload).unwrap();
      setSearchTerm('');
    } catch (err: any) {
      alert(err?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async (attendanceId: string) => {
    try {
      await checkOut(attendanceId).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Check-out failed');
    }
  };

  const isCheckedIn = (id: string) => {
    return attendances.some((a: any) => {
      const ref = a.member?._id || a.member || a.trainer?._id || a.trainer || a.staff?._id || a.staff;
      return ref === id && !a.checkOutTime;
    });
  };

  const insideCount = attendances.filter((a: any) => !a.checkOutTime).length;
  const checkedOutCount = attendances.filter((a: any) => a.checkOutTime).length;
  const lateCount = attendances.filter((a: any) => a.status === 'LATE').length;

  const tabs: { key: EntityTab; label: string; icon: any }[] = [
    { key: 'MEMBER', label: 'Members', icon: Users },
    { key: 'TRAINER', label: 'Trainers', icon: Dumbbell },
    { key: 'STAFF', label: 'Staff', icon: Briefcase },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-glow">
              <UserCheck className="w-5 h-5" />
            </span>
            Attendance Control Desk
          </h1>
          <p className="erp-page-subtitle">
            Real-time check-in/check-out desk across gym members, trainers, and operations staff
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2 shadow-card">
          <Calendar className="w-4 h-4 text-blue-600" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm font-medium text-slate-800 outline-none bg-transparent"
          />
        </div>
      </div>

      {/* Segmented Role Tabs */}
      <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 gap-1">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => {
              setActiveTab(key);
              setSearchTerm('');
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === key
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className={`w-4 h-4 ${activeTab === key ? 'text-blue-600' : 'text-slate-400'}`} />
            {label}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Currently Checked In</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1 tabular-nums">{insideCount}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Completed Shifts / Visits</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-1 tabular-nums">{checkedOutCount}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Late Arrivals</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1 tabular-nums">{lateCount}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Logs Today</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">{attendances.length}</p>
        </div>
      </div>

      {/* Quick Check-In Directory */}
      <div className="erp-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Quick {activeTab.toLowerCase()} check-in</h2>
            <p className="text-xs text-slate-500">Search directory by name, ID code, or phone number</p>
          </div>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${activeTab.toLowerCase()} name, code or phone...`}
            className="erp-input pl-10"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
          {filteredDirectory.slice(0, 18).map((person: any) => {
            const active = isCheckedIn(person._id);
            const code = person.memberCode || person.trainerCode || person.employeeCode;
            return (
              <div
                key={person._id}
                className="flex items-center justify-between border border-slate-200/80 rounded-xl p-3 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition"
              >
                <div className="min-w-0 pr-2">
                  <p className="font-semibold text-slate-900 text-sm truncate">
                    {person.firstName} {person.lastName}
                  </p>
                  <p className="text-xs text-slate-500 font-mono truncate">
                    {code} {person.phone ? `• ${person.phone}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => handleCheckIn(person._id)}
                  disabled={isCheckingIn || active}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {active ? 'Inside' : 'Check In'}
                </button>
              </div>
            );
          })}
          {filteredDirectory.length === 0 && (
            <p className="col-span-full text-center text-sm text-slate-400 py-4">
              No matching {activeTab.toLowerCase()} records found.
            </p>
          )}
        </div>
      </div>

      {/* Attendance Log Table */}
      <div className="erp-table-wrap">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {activeTab} Log — {new Date(selectedDate).toLocaleDateString()}
          </h3>
          <span className="text-xs font-medium text-slate-500">{attendances.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th>Duration</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    Loading logs...
                  </td>
                </tr>
              ) : attendances.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    No {activeTab.toLowerCase()} attendance logged for this date.
                  </td>
                </tr>
              ) : (
                attendances.map((a: any) => {
                  const person = a.member || a.trainer || a.staff;
                  return (
                    <tr key={a._id}>
                      <td>
                        <p className="font-semibold text-slate-900">
                          {person?.firstName} {person?.lastName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          {person?.memberCode || person?.trainerCode || person?.employeeCode}
                        </p>
                      </td>
                      <td className="tabular-nums text-slate-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-500" />
                          {new Date(a.checkInTime).toLocaleTimeString()}
                        </span>
                      </td>
                      <td className="tabular-nums text-slate-600">
                        {a.checkOutTime ? (
                          new Date(a.checkOutTime).toLocaleTimeString()
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                            Active Session
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums text-slate-700 font-medium">
                        {a.duration ? `${a.duration} mins` : '—'}
                      </td>
                      <td>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            a.status === 'LATE'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="text-right">
                        {!a.checkOutTime && (
                          <button
                            onClick={() => handleCheckOut(a._id)}
                            disabled={isCheckingOut}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Check Out
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
