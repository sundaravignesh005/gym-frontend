'use client';

import { useState } from 'react';
import { Wallet, Plus, Download, CheckCircle, Calendar, X, Users } from 'lucide-react';
import {
  useGetSalariesQuery,
  useCreateSalaryMutation,
  useProcessMonthlySalariesMutation,
  useMarkSalaryPaidMutation,
  useGetStaffQuery,
} from '@/store/features/gym/gymExtensionApi';
import { useGetTrainersQuery } from '@/store/features/gym/gymApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SalariesPage() {
  const now = new Date();
  const [monthFilter, setMonthFilter] = useState(now.getMonth() + 1);
  const [yearFilter, setYearFilter] = useState(now.getFullYear());
  const [showAddModal, setShowAddModal] = useState(false);
  const [payTarget, setPayTarget] = useState<any>(null);
  const [payForm, setPayForm] = useState({ paymentMethod: 'BANK_TRANSFER', transactionRef: '', bonus: '', deductions: '' });

  const { data: salariesData, isLoading } = useGetSalariesQuery({
    month: monthFilter || undefined,
    year: yearFilter || undefined,
  });
  const { data: trainersData } = useGetTrainersQuery();
  const { data: staffData } = useGetStaffQuery();

  const [createSalary, { isLoading: isCreating }] = useCreateSalaryMutation();
  const [processMonthly, { isLoading: isProcessing }] = useProcessMonthlySalariesMutation();
  const [markPaid, { isLoading: isPaying }] = useMarkSalaryPaidMutation();

  const salaries = salariesData?.data || [];
  const trainers = trainersData?.data || [];
  const staffList = staffData?.data || [];

  const [form, setForm] = useState({
    employeeType: 'TRAINER',
    employeeId: '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    basicSalary: '',
    allowances: '0',
    bonus: '0',
    deductions: '0',
    attendanceAdjustments: '0',
  });

  const handleEmployeeSelect = (empType: string, id: string) => {
    const list = empType === 'TRAINER' ? trainers : staffList;
    const emp = list.find((e: any) => e._id === id);
    setForm((prev) => ({
      ...prev,
      employeeType: empType,
      employeeId: id,
      basicSalary: emp ? String(emp.basicSalary || emp.salary || 0) : '',
      allowances: emp ? String(emp.allowances || 0) : '0',
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        employeeType: form.employeeType,
        month: Number(form.month),
        year: Number(form.year),
        basicSalary: Number(form.basicSalary) || 0,
        allowances: Number(form.allowances) || 0,
        bonus: Number(form.bonus) || 0,
        deductions: Number(form.deductions) || 0,
        attendanceAdjustments: Number(form.attendanceAdjustments) || 0,
      };
      if (form.employeeType === 'TRAINER') payload.trainer = form.employeeId;
      else payload.staff = form.employeeId;

      await createSalary(payload).unwrap();
      setShowAddModal(false);
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to add salary record');
    }
  };

  const handleProcessMonthly = async () => {
    if (!confirm(`Generate monthly salary records for ${MONTHS[monthFilter - 1]} ${yearFilter}?`)) return;
    try {
      const res = await processMonthly({ month: monthFilter, year: yearFilter }).unwrap();
      alert(res.message);
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to process monthly salaries');
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    try {
      await markPaid({
        id: payTarget._id,
        data: {
          paymentMethod: payForm.paymentMethod,
          transactionRef: payForm.transactionRef || undefined,
          bonus: payForm.bonus !== '' ? Number(payForm.bonus) : undefined,
          deductions: payForm.deductions !== '' ? Number(payForm.deductions) : undefined,
        },
      }).unwrap();
      setPayTarget(null);
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to mark salary paid');
    }
  };

  const handleDownloadPayslip = async (s: any) => {
    try {
      await downloadAuthenticatedPdf(`/gym/salaries/${s._id}/payslip`, `${s.payslipNumber || s._id}.pdf`);
    } catch (err: any) {
      alert(err?.message || 'Failed to download payslip PDF');
    }
  };

  const totalPayroll = salaries.reduce((s: number, r: any) => s + (r.netSalary || 0), 0);
  const paidPayroll = salaries
    .filter((r: any) => r.status === 'PAID')
    .reduce((s: number, r: any) => s + (r.netSalary || 0), 0);
  const pendingPayroll = Math.max(0, totalPayroll - paidPayroll);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <Wallet className="w-5 h-5" />
            </span>
            Salary &amp; Payroll Management
          </h1>
          <p className="erp-page-subtitle">
            Process trainer and staff monthly payroll, attendance deductions, bonuses, and PDF payslips
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={handleProcessMonthly} disabled={isProcessing} className="erp-btn-secondary">
            <Calendar className="w-4 h-4 text-[#84cc16]" />
            {isProcessing ? 'Processing...' : 'Process Monthly Payroll'}
          </button>
          <button onClick={() => setShowAddModal(true)} className="erp-btn-primary">
            <Plus className="w-4 h-4" />
            Add Salary Record
          </button>
        </div>
      </div>

      {/* Filters & KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-slate-800 flex flex-col justify-center">
          <label className="erp-label mb-2">Payroll Period</label>
          <div className="flex gap-2">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(Number(e.target.value))}
              className="erp-select flex-1 py-2 text-xs font-semibold"
            >
              <option value={0}>All Months</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={yearFilter}
              onChange={(e) => setYearFilter(Number(e.target.value))}
              className="erp-input w-24 py-2 text-xs font-semibold tabular-nums"
            />
          </div>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Payroll</p>
            <Users className="w-4 h-4 text-[#84cc16]" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
            ₹{totalPayroll.toLocaleString()}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Disbursed</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
            ₹{paidPayroll.toLocaleString()}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Pending Approval</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">
            ₹{pendingPayroll.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="erp-table-wrap">
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Period</th>
                <th>Basic + Allowances</th>
                <th>Bonus / Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    Loading payroll records...
                  </td>
                </tr>
              ) : salaries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    No salary records for this period. Click &ldquo;Process Monthly Payroll&rdquo; to auto-generate.
                  </td>
                </tr>
              ) : (
                salaries.map((s: any) => (
                  <tr key={s._id}>
                    <td>
                      <p className="font-semibold text-white">{s.employeeName}</p>
                      <p className="text-xs text-gray-500">
                        <span className="font-mono text-[#84cc16]">{s.employeeCode}</span> • {s.designation || s.employeeType}
                      </p>
                    </td>
                    <td className="text-xs font-semibold text-gray-300">
                      {MONTHS[(s.month || 1) - 1]} {s.year}
                    </td>
                    <td className="tabular-nums text-xs text-gray-400">
                      <span className="font-semibold text-gray-200">₹{(s.basicSalary || 0).toLocaleString()}</span>
                      {(s.allowances || 0) > 0 && (
                        <span className="text-gray-500"> + ₹{s.allowances.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="tabular-nums text-xs">
                      <span className="text-emerald-600 font-medium">+₹{s.bonus || 0}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-rose-600 font-medium">
                        -₹{((s.deductions || 0) + (s.attendanceAdjustments || 0)).toLocaleString()}
                      </span>
                    </td>
                    <td className="font-extrabold text-white tabular-nums">
                      ₹{(s.netSalary || 0).toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          s.status === 'PAID'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleDownloadPayslip(s)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-white/10 bg-[#121214] text-gray-300 hover:bg-white/[0.02] transition"
                        >
                          <Download className="w-3.5 h-3.5 text-[#84cc16]" />
                          Payslip
                        </button>
                        {s.status !== 'PAID' && (
                          <button
                            onClick={() => {
                              setPayTarget(s);
                              setPayForm({
                                paymentMethod: 'BANK_TRANSFER',
                                transactionRef: '',
                                bonus: String(s.bonus || 0),
                                deductions: String(s.deductions || 0),
                              });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Pay Now
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Salary Record Modal */}
      {showAddModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-white">Add Salary Record</h2>
                <p className="text-xs text-gray-500 mt-0.5">Manually log compensation for a trainer or staff member</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="erp-label">Role Type</label>
                  <select
                    value={form.employeeType}
                    onChange={(e) => setForm({ ...form, employeeType: e.target.value, employeeId: '' })}
                    className="erp-input"
                  >
                    <option value="TRAINER">Trainer</option>
                    <option value="STAFF">Staff</option>
                  </select>
                </div>
                <div>
                  <label className="erp-label">Employee *</label>
                  <select
                    required
                    value={form.employeeId}
                    onChange={(e) => handleEmployeeSelect(form.employeeType, e.target.value)}
                    className="erp-input"
                  >
                    <option value="">Choose...</option>
                    {(form.employeeType === 'TRAINER' ? trainers : staffList).map((emp: any) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.firstName} {emp.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Month</label>
                  <select
                    value={form.month}
                    onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                    className="erp-input"
                  >
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Year</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Basic Salary (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.basicSalary}
                    onChange={(e) => setForm({ ...form, basicSalary: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Allowances (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.allowances}
                    onChange={(e) => setForm({ ...form, allowances: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Bonus (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.bonus}
                    onChange={(e) => setForm({ ...form, bonus: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Deductions (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.deductions}
                    onChange={(e) => setForm({ ...form, deductions: e.target.value })}
                    className="erp-input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isCreating} className="erp-btn-primary">
                  {isCreating ? 'Saving...' : 'Save Salary Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Salary Modal */}
      {payTarget && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-white">Disburse Salary</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {payTarget.employeeName} ({MONTHS[(payTarget.month || 1) - 1]} {payTarget.year})
                </p>
              </div>
              <button onClick={() => setPayTarget(null)} className="text-gray-500 hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePaySubmit} className="space-y-4">
              <div>
                <label className="erp-label">Payment Method</label>
                <select
                  value={payForm.paymentMethod}
                  onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                  className="erp-input"
                >
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="erp-label">Bonus Adjustment (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={payForm.bonus}
                    onChange={(e) => setPayForm({ ...payForm, bonus: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Deductions (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={payForm.deductions}
                    onChange={(e) => setPayForm({ ...payForm, deductions: e.target.value })}
                    className="erp-input"
                  />
                </div>
              </div>
              <div>
                <label className="erp-label">Bank / UTR Reference</label>
                <input
                  type="text"
                  value={payForm.transactionRef}
                  onChange={(e) => setPayForm({ ...payForm, transactionRef: e.target.value })}
                  placeholder="UTR / Reference ID"
                  className="erp-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setPayTarget(null)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isPaying} className="erp-btn-primary">
                  {isPaying ? 'Processing...' : 'Confirm Salary Paid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
