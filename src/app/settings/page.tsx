'use client';

import { useState, useEffect } from 'react';
import { Settings, Shield, History, Save, Plus, KeyRound, Building2, X } from 'lucide-react';
import {
  useGetGymSettingsQuery,
  useUpdateGymSettingsMutation,
} from '@/store/features/gym/gymExtensionApi';
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useGetAuditLogsQuery,
} from '@/store/features/auth/authApi';

export default function SettingsPage() {
  const [tab, setTab] = useState<'gym' | 'users' | 'audit'>('gym');
  const { data: settingsData } = useGetGymSettingsQuery();
  const [updateSettings, { isLoading: isSavingSettings }] = useUpdateGymSettingsMutation();

  const { data: usersData } = useGetUsersQuery();
  const [createUser, { isLoading: isCreatingUser }] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const { data: auditData } = useGetAuditLogsQuery({ limit: 50 }, { skip: tab !== 'audit' });

  const settings = settingsData?.data;
  const users = usersData?.data || [];
  const auditLogs = auditData?.data || [];

  const [gymForm, setGymForm] = useState({
    gymName: '',
    tagline: '',
    email: '',
    phone: '',
    address: '',
    gstNumber: '',
    defaultTaxRate: '18',
    activateOnPartialPayment: true,
    expiryReminderDays: '7',
  });
  const [newBranch, setNewBranch] = useState({ name: '', code: '', city: '' });

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'STAFF',
    password: '',
  });
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    if (settings) {
      setGymForm({
        gymName: settings.gymName || '',
        tagline: settings.tagline || '',
        email: settings.email || '',
        phone: settings.phone || '',
        address: settings.address || '',
        gstNumber: settings.gstNumber || '',
        defaultTaxRate: String(settings.defaultTaxRate ?? 18),
        activateOnPartialPayment: settings.activateOnPartialPayment !== false,
        expiryReminderDays: String(settings.expiryReminderDays ?? 7),
      });
    }
  }, [settings]);

  const handleSaveGym = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        ...gymForm,
        defaultTaxRate: Number(gymForm.defaultTaxRate) || 0,
        expiryReminderDays: Number(gymForm.expiryReminderDays) || 7,
      }).unwrap();
      alert('Gym settings updated successfully');
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to save settings');
    }
  };

  const handleAddBranch = async () => {
    if (!newBranch.name || !newBranch.code) return;
    const branches = [...(settings?.branches || []), { ...newBranch, isActive: true }];
    try {
      await updateSettings({ branches }).unwrap();
      setNewBranch({ name: '', code: '', city: '' });
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to add branch');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createUser(newUserForm).unwrap();
      alert(
        `User created!${res.data.generatedPassword ? ` Temp password: ${res.data.generatedPassword}` : ''}`
      );
      setShowUserModal(false);
      setNewUserForm({ name: '', email: '', phone: '', role: 'STAFF', password: '' });
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to create user');
    }
  };

  const handleToggleUserStatus = async (u: any) => {
    const nextStatus = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateUser({ id: u._id, data: { status: nextStatus } }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to update status');
    }
  };

  const handleResetPassword = async (u: any) => {
    if (!confirm(`Generate a new temporary password for ${u.email}?`)) return;
    try {
      const res = await updateUser({ id: u._id, data: { resetPassword: true } }).unwrap();
      alert(`New temporary password for ${u.email}: ${res.data.generatedPassword}`);
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-navy-900 text-white shadow-card">
            <Settings className="w-5 h-5" />
          </span>
          System Settings &amp; Access Control
        </h1>
        <p className="erp-page-subtitle">
          Configure gym company profile, GST billing policies, branches, RBAC accounts, and security audit logs
        </p>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-2xl bg-slate-200/70 gap-1">
        <button
          onClick={() => setTab('gym')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
            tab === 'gym' ? 'bg-[#121214] text-white shadow-sm' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Building2 className={`h-4 w-4 ${tab === 'gym' ? 'text-[#84cc16]' : 'text-gray-500'}`} />
          Gym &amp; Branches
        </button>
        <button
          onClick={() => setTab('users')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
            tab === 'users' ? 'bg-[#121214] text-white shadow-sm' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Shield className={`h-4 w-4 ${tab === 'users' ? 'text-[#84cc16]' : 'text-gray-500'}`} />
          Login Accounts ({users.length})
        </button>
        <button
          onClick={() => setTab('audit')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
            tab === 'audit' ? 'bg-[#121214] text-white shadow-sm' : 'text-gray-400 hover:text-white'
          }`}
        >
          <History className={`h-4 w-4 ${tab === 'audit' ? 'text-[#84cc16]' : 'text-gray-500'}`} />
          Audit Logs
        </button>
      </div>

      {tab === 'gym' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveGym} className="erp-card p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">Gym Company &amp; Billing Configuration</h2>
              <p className="text-xs text-gray-500 mt-0.5">Printed automatically on PDF invoices and payslips</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="erp-label">Gym Company Name</label>
                <input
                  type="text"
                  value={gymForm.gymName}
                  onChange={(e) => setGymForm({ ...gymForm, gymName: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">Tagline</label>
                <input
                  type="text"
                  value={gymForm.tagline}
                  onChange={(e) => setGymForm({ ...gymForm, tagline: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">Billing Email</label>
                <input
                  type="email"
                  value={gymForm.email}
                  onChange={(e) => setGymForm({ ...gymForm, email: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">Phone</label>
                <input
                  type="text"
                  value={gymForm.phone}
                  onChange={(e) => setGymForm({ ...gymForm, phone: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="md:col-span-2">
                <label className="erp-label">Address</label>
                <input
                  type="text"
                  value={gymForm.address}
                  onChange={(e) => setGymForm({ ...gymForm, address: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">GSTIN / Tax ID</label>
                <input
                  type="text"
                  value={gymForm.gstNumber}
                  onChange={(e) => setGymForm({ ...gymForm, gstNumber: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">Default Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={gymForm.defaultTaxRate}
                  onChange={(e) => setGymForm({ ...gymForm, defaultTaxRate: e.target.value })}
                  className="erp-input"
                />
              </div>
            </div>
            <label className="flex items-center gap-2.5 text-sm text-gray-300 bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={gymForm.activateOnPartialPayment}
                onChange={(e) => setGymForm({ ...gymForm, activateOnPartialPayment: e.target.checked })}
                className="rounded border-white/20 text-[#84cc16] focus:ring-blue-500"
              />
              Activate memberships automatically when a partial payment is received
            </label>
            <button type="submit" disabled={isSavingSettings} className="erp-btn-primary">
              <Save className="h-4 w-4" />
              {isSavingSettings ? 'Saving...' : 'Save Gym Settings'}
            </button>
          </form>

          {/* Branches */}
          <div className="erp-card p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-white">Gym Branches</h2>
              <p className="text-xs text-gray-500 mt-0.5">Manage multi-branch studio locations</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(settings?.branches || []).map((b: any, i: number) => (
                <div key={i} className="rounded-xl border border-white/10/80 bg-white/[0.02]/70 p-4 text-sm">
                  <p className="font-bold text-white">{b.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5 font-mono">
                    {b.code} • {b.city || 'Main'}
                  </p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2">
              <input
                type="text"
                placeholder="Branch Name"
                value={newBranch.name}
                onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                className="erp-input"
              />
              <input
                type="text"
                placeholder="Code (BR-002)"
                value={newBranch.code}
                onChange={(e) => setNewBranch({ ...newBranch, code: e.target.value })}
                className="erp-input"
              />
              <input
                type="text"
                placeholder="City"
                value={newBranch.city}
                onChange={(e) => setNewBranch({ ...newBranch, city: e.target.value })}
                className="erp-input"
              />
              <button type="button" onClick={handleAddBranch} className="erp-btn-dark">
                <Plus className="h-4 w-4" />
                Add Branch
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setShowUserModal(true)} className="erp-btn-primary">
              <Plus className="h-4 w-4" />
              Create Login Account
            </button>
          </div>

          <div className="erp-table-wrap">
            <div className="overflow-x-auto">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>User Code</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u: any) => (
                    <tr key={u._id}>
                      <td>
                        <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                          {u.userCode}
                        </span>
                      </td>
                      <td className="font-semibold text-white">{u.name}</td>
                      <td className="text-gray-400">{u.email}</td>
                      <td>
                        <span className="rounded-full bg-[#84cc16]/10 text-[#84cc16] border border-[#84cc16]/20 px-2.5 py-0.5 text-xs font-semibold">
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                            u.status === 'ACTIVE'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-white/5 text-gray-400 border-white/10'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleResetPassword(u)}
                            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#121214] px-2.5 py-1.5 text-xs font-semibold text-gray-300 hover:bg-white/[0.02]"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-amber-600" />
                            Reset Password
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(u)}
                            className="rounded-xl border border-white/10 bg-[#121214] px-2.5 py-1.5 text-xs font-semibold text-gray-300 hover:bg-white/[0.02]"
                          >
                            {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="erp-table-wrap">
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Resource</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log: any) => (
                  <tr key={log._id}>
                    <td className="text-xs text-gray-500 tabular-nums">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="font-medium text-gray-200">{log.actorEmail}</td>
                    <td>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-gray-300">
                        {log.actorRole}
                      </span>
                    </td>
                    <td className="font-semibold text-[#84cc16] text-xs font-mono">{log.action}</td>
                    <td className="text-xs text-gray-400">{log.resourceType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showUserModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h2 className="text-lg font-bold text-white">Create Login Account</h2>
              <button onClick={() => setShowUserModal(false)} className="text-gray-500 hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div>
                <label className="erp-label">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">Email *</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="erp-label">Phone</label>
                  <input
                    type="tel"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                    className="erp-input"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="TRAINER">TRAINER</option>
                    <option value="STAFF">STAFF</option>
                    <option value="MEMBER">MEMBER</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="erp-label">Temporary Password (optional)</label>
                <input
                  type="text"
                  placeholder="Auto-generated if left blank"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowUserModal(false)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isCreatingUser} className="erp-btn-primary">
                  {isCreatingUser ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
