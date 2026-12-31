'use client';

import { useState } from 'react';
import { CalendarOff, Plus, X } from 'lucide-react';
import {
  useGetLeavesQuery,
  useCreateLeaveMutation,
  useGetStaffDashboardQuery,
} from '@/store/features/gym/gymExtensionApi';

export default function StaffLeavesPage() {
  const [showModal, setShowModal] = useState(false);
  const { data: leavesData, isLoading } = useGetLeavesQuery();
  const { data: dashData } = useGetStaffDashboardQuery();
  const [createLeave, { isLoading: isSubmitting }] = useCreateLeaveMutation();

  const leaves = leavesData?.data || [];
  const balance = dashData?.data?.leaveBalance || { casual: 12, sick: 8, annual: 15 };

  const [form, setForm] = useState({
    leaveType: 'CASUAL',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createLeave(form).unwrap();
      setShowModal(false);
      setForm({
        leaveType: 'CASUAL',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        reason: '',
      });
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to submit leave request');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-glow">
              <CalendarOff className="h-5 w-5" />
            </span>
            Leave Management
          </h1>
          <p className="erp-page-subtitle">View personal leave balances and submit time-off requests</p>
        </div>
        <button onClick={() => setShowModal(true)} className="erp-btn-primary">
          <Plus className="h-4 w-4" />
          Apply Leave
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Casual Leave Balance</p>
          <p className="text-3xl font-extrabold text-[#84cc16] mt-1 tabular-nums">{balance.casual ?? 0} days</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Sick Leave Balance</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1 tabular-nums">{balance.sick ?? 0} days</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-indigo-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Annual Leave Balance</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1 tabular-nums">{balance.annual ?? 0} days</p>
        </div>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading leave history...</div>
        ) : leaves.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No leave requests submitted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Leave Code</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l: any) => (
                  <tr key={l._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {l.leaveCode}
                      </span>
                    </td>
                    <td className="font-semibold text-gray-200">{l.leaveType}</td>
                    <td className="text-xs text-gray-400">
                      {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                    </td>
                    <td className="tabular-nums font-bold text-white">{l.days}</td>
                    <td className="text-gray-400 text-xs max-w-xs truncate">{l.reason}</td>
                    <td>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                          l.status === 'APPROVED'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : l.status === 'REJECTED'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h2 className="text-lg font-bold text-white">Submit Leave Request</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-300">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="erp-label">Leave Type</label>
                <select
                  value={form.leaveType}
                  onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
                  className="erp-input"
                >
                  <option value="CASUAL">Casual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="ANNUAL">Annual Leave</option>
                  <option value="UNPAID">Unpaid Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="erp-label">Start Date</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">End Date</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="erp-input"
                  />
                </div>
              </div>
              <div>
                <label className="erp-label">Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="erp-btn-primary">
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
