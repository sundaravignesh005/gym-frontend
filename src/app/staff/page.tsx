'use client';

import { useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Edit,
  UserX,
  KeyRound,
  CheckCircle,
  XCircle,
  X,
  Mail,
  Phone,
} from 'lucide-react';
import {
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeactivateStaffMutation,
  useCreateStaffLoginMutation,
  useGetLeavesQuery,
  useReviewLeaveMutation,
} from '@/store/features/gym/gymExtensionApi';

export default function StaffManagementPage() {
  const [tab, setTab] = useState<'directory' | 'leaves'>('directory');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [createdCreds, setCreatedCreds] = useState<{ email: string; temporaryPassword: string } | null>(null);

  const { data: staffData, isLoading } = useGetStaffQuery({ search: search || undefined });
  const { data: leavesData } = useGetLeavesQuery();
  const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation();
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation();
  const [deactivateStaff] = useDeactivateStaffMutation();
  const [createLogin] = useCreateStaffLoginMutation();
  const [reviewLeave] = useReviewLeaveMutation();

  const staffList = staffData?.data || [];
  const leaves = leavesData?.data || [];

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', designation: '', department: 'Operations',
    joiningDate: new Date().toISOString().split('T')[0], salaryType: 'MONTHLY', basicSalary: '',
    allowances: '', employmentStatus: 'ACTIVE', street: '', city: '', createLogin: true,
  });

  const resetForm = () => {
    setForm({
      firstName: '', lastName: '', email: '', phone: '', designation: '', department: 'Operations',
      joiningDate: new Date().toISOString().split('T')[0], salaryType: 'MONTHLY', basicSalary: '',
      allowances: '', employmentStatus: 'ACTIVE', street: '', city: '', createLogin: true,
    });
    setEditing(null);
  };

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({
      firstName: s.firstName || '', lastName: s.lastName || '', email: s.email || '', phone: s.phone || '',
      designation: s.designation || '', department: s.department || 'Operations',
      joiningDate: s.joiningDate ? new Date(s.joiningDate).toISOString().split('T')[0] : '',
      salaryType: s.salaryType || 'MONTHLY', basicSalary: String(s.basicSalary ?? ''),
      allowances: String(s.allowances ?? ''), employmentStatus: s.employmentStatus || 'ACTIVE',
      street: s.address?.street || '', city: s.address?.city || '', createLogin: false,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone,
      designation: form.designation, department: form.department, joiningDate: form.joiningDate,
      salaryType: form.salaryType, basicSalary: Number(form.basicSalary) || 0,
      allowances: Number(form.allowances) || 0, employmentStatus: form.employmentStatus,
      address: { street: form.street, city: form.city, country: 'India' },
    };

    try {
      if (editing) {
        await updateStaff({ id: editing._id, data: payload }).unwrap();
      } else {
        const res = await createStaff({ ...payload, createLogin: form.createLogin }).unwrap();
        if (res.data?.loginCredentials) setCreatedCreds(res.data.loginCredentials);
      }
      setShowModal(false);
      resetForm();
    } catch (err: any) { alert(err?.data?.message || 'Failed'); }
  };

  const handleProvisionLogin = async (id: string) => {
    try {
      const res = await createLogin({ id }).unwrap();
      setCreatedCreds({ email: res.data.user.email, temporaryPassword: res.data.temporaryPassword });
    } catch (err: any) { alert(err?.data?.message || 'Failed'); }
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Deactivate staff member "${name}"?`)) return;
    try { await deactivateStaff(id).unwrap(); } catch (err: any) { alert(err?.data?.message || 'Failed'); }
  };

  const handleReviewLeave = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try { await reviewLeave({ id, status }).unwrap(); } catch (err: any) { alert(err?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <Briefcase className="h-5 w-5" />
            </span>
            Staff Management
          </h1>
          <p className="erp-page-subtitle">Manage employees, portal logins, and leave approvals</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="erp-btn-primary">
          <Plus className="h-4 w-4" />
          Add Staff
        </button>
      </div>

      <div className="flex gap-2 rounded-2xl border border-white/10/80 bg-[#121214] p-1.5 shadow-card w-fit">
        <button
          onClick={() => setTab('directory')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'directory' ? 'bg-gradient-to-r from-[#84cc16] to-emerald-500 text-white' : 'text-gray-400 hover:bg-white/[0.02]'}`}
        >
          Employees ({staffList.length})
        </button>
        <button
          onClick={() => setTab('leaves')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'leaves' ? 'bg-gradient-to-r from-[#84cc16] to-emerald-500 text-white' : 'text-gray-400 hover:bg-white/[0.02]'}`}
        >
          Leave Requests ({leaves.filter((l: any) => l.status === 'PENDING').length} Pending)
        </button>
      </div>

      {tab === 'directory' ? (
        <>
          <div className="erp-card p-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff by name, employee code, email, or designation..." className="erp-input pl-10" />
            </div>
          </div>

          <div className="erp-table-wrap">
            {isLoading ? (
              <div className="p-10 text-center text-gray-500 text-sm">Loading staff...</div>
            ) : staffList.length === 0 ? (
              <div className="p-12 text-center text-gray-500 text-sm">No staff members found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Role / Dept</th>
                      <th>Contact</th>
                      <th>Salary</th>
                      <th>Login</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((s: any) => (
                      <tr key={s._id}>
                        <td>
                          <p className="font-bold text-white">{s.firstName} {s.lastName}</p>
                          <p className="font-mono text-xs text-gray-500">{s.employeeCode}</p>
                        </td>
                        <td>
                          <p className="font-semibold text-gray-200">{s.designation}</p>
                          <p className="text-xs text-gray-500">{s.department}</p>
                        </td>
                        <td className="space-y-0.5 text-xs text-gray-400">
                          <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-gray-500" />{s.email}</p>
                          <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-gray-500" />{s.phone}</p>
                        </td>
                        <td>
                          <p className="font-bold tabular-nums">₹{(s.basicSalary || 0).toLocaleString('en-IN')}</p>
                          <p className="text-xs text-gray-500">+₹{(s.allowances || 0).toLocaleString('en-IN')} allow. ({s.salaryType})</p>
                        </td>
                        <td>
                          {s.user ? (
                            <span className="inline-block rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold">Active Login</span>
                          ) : (
                            <button onClick={() => handleProvisionLogin(s._id)} className="inline-flex items-center gap-1 rounded-xl bg-[#84cc16]/10 text-[#84cc16] px-2.5 py-1 text-xs font-semibold hover:bg-[#84cc16]/20">
                              <KeyRound className="h-3.5 w-3.5" /> Create Login
                            </button>
                          )}
                        </td>
                        <td>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.employmentStatus === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-gray-300'}`}>
                            {s.employmentStatus}
                          </span>
                        </td>
                        <td className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button onClick={() => openEdit(s)} className="rounded-xl border border-white/10 p-1.5 text-[#84cc16] hover:bg-[#84cc16]/10"><Edit className="h-4 w-4" /></button>
                            {s.employmentStatus === 'ACTIVE' && (
                              <button onClick={() => handleDeactivate(s._id, `${s.firstName} ${s.lastName}`)} className="rounded-xl border border-white/10 p-1.5 text-rose-600 hover:bg-rose-50"><UserX className="h-4 w-4" /></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="erp-table-wrap">
          {leaves.length === 0 ? (
            <div className="p-12 text-center text-gray-500 text-sm">No leave requests submitted.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Code</th><th>Employee</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th><th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l: any) => {
                    const emp = l.staff || l.trainer;
                    return (
                      <tr key={l._id}>
                        <td className="font-mono font-semibold text-[#84cc16]">{l.leaveCode}</td>
                        <td>{emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'} <span className="text-xs text-gray-500">({l.employeeType})</span></td>
                        <td>{l.leaveType}</td>
                        <td className="text-xs">{new Date(l.startDate).toLocaleDateString()} — {new Date(l.endDate).toLocaleDateString()} ({l.days}d)</td>
                        <td className="text-gray-300">{l.reason}</td>
                        <td>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${l.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : l.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                            {l.status}
                          </span>
                        </td>
                        <td className="text-right">
                          {l.status === 'PENDING' && (
                            <div className="inline-flex gap-1.5">
                              <button onClick={() => handleReviewLeave(l._id, 'APPROVED')} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"><CheckCircle className="h-3.5 w-3.5" />Approve</button>
                              <button onClick={() => handleReviewLeave(l._id, 'REJECTED')} className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"><XCircle className="h-3.5 w-3.5" />Reject</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{editing ? 'Edit Staff Member' : 'Add Staff Member'}</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="erp-label">First Name *</label><input type="text" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Last Name *</label><input type="text" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Email *</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Phone *</label><input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Designation *</label><input type="text" required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Department</label><input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Salary Type</label><select value={form.salaryType} onChange={(e) => setForm({ ...form, salaryType: e.target.value })} className="erp-select w-full"><option value="MONTHLY">Monthly</option><option value="HOURLY">Hourly</option><option value="FIXED">Fixed</option></select></div>
                <div><label className="erp-label">Basic Salary (₹)</label><input type="number" min="0" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Allowances (₹)</label><input type="number" min="0" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Joining Date</label><input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} className="erp-input" /></div>
              </div>
              {!editing && (
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={form.createLogin} onChange={(e) => setForm({ ...form, createLogin: e.target.checked })} className="rounded" />
                  Automatically generate Staff login account
                </label>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="erp-btn-secondary">Cancel</button>
                <button type="submit" disabled={isCreating || isUpdating} className="erp-btn-primary">{isCreating || isUpdating ? 'Saving...' : 'Save Staff'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {createdCreds && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Staff Login Credentials Generated</h3>
            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2 text-sm font-mono">
              <p><span className="text-gray-500">Email:</span> {createdCreds.email}</p>
              <p><span className="text-gray-500">Temp Password:</span> {createdCreds.temporaryPassword}</p>
            </div>
            <button onClick={() => setCreatedCreds(null)} className="erp-btn-primary w-full">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
