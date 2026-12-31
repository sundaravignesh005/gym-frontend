'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useGetMembershipsQuery,
  useGetMembersQuery,
  useGetMembershipPlansQuery,
  useCreateMembershipMutation,
  useRenewMembershipMutation,
} from '@/store/features/gym/gymApi';
import {
  useFreezeMembershipMutation,
  useUnfreezeMembershipMutation,
  useSendExpiryNotificationsMutation,
} from '@/store/features/gym/gymExtensionApi';
import {
  ClipboardList,
  Plus,
  Search,
  RefreshCw,
  Snowflake,
  Play,
  Bell,
  X,
  Calendar,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const STATUS_BADGES: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  PENDING: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  EXPIRED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  FROZEN: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  CANCELLED: 'bg-white/5 text-gray-400 border-white/10',
};

export default function MembershipsPage() {
  const [showModal, setShowModal] = useState(false);
  const [renewTarget, setRenewTarget] = useState<any>(null);
  const [renewPlanId, setRenewPlanId] = useState('');
  const [renewPaidAmount, setRenewPaidAmount] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data: membershipsData, isLoading } = useGetMembershipsQuery();
  const { data: membersData } = useGetMembersQuery();
  const { data: plansData } = useGetMembershipPlansQuery();

  const [createMembership, { isLoading: isCreating }] = useCreateMembershipMutation();
  const [renewMembership, { isLoading: isRenewing }] = useRenewMembershipMutation();
  const [freezeMembership] = useFreezeMembershipMutation();
  const [unfreezeMembership] = useUnfreezeMembershipMutation();
  const [sendExpiryNotifications, { isLoading: isNotifying }] = useSendExpiryNotificationsMutation();

  const memberships = membershipsData?.data || [];
  const members = membersData?.data || [];
  const plans = plansData?.data || [];

  const filteredMemberships = memberships.filter((m: any) => {
    const matchesSearch =
      m.member?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.member?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.membershipNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const [formData, setFormData] = useState({
    member: '',
    plan: '',
    startDate: new Date().toISOString().split('T')[0],
    registrationFee: '',
    discount: '0',
    paidAmount: '',
    paymentMode: 'CASH',
    notes: '',
  });

  const selectedPlan = plans.find((p: any) => p._id === formData.plan);

  const calculateEndDate = () => {
    if (!formData.startDate || !selectedPlan) return '';
    const start = new Date(formData.startDate);
    const duration = selectedPlan.duration?.value || 1;
    const unit = selectedPlan.duration?.unit || 'MONTHS';
    if (unit === 'DAYS') start.setDate(start.getDate() + duration);
    else if (unit === 'MONTHS') start.setMonth(start.getMonth() + duration);
    else if (unit === 'YEARS') start.setFullYear(start.getFullYear() + duration);
    return start.toISOString().split('T')[0];
  };

  const totalAmount = Math.max(
    0,
    (selectedPlan?.price || 0) + (Number(formData.registrationFee) || 0) - (Number(formData.discount) || 0)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMembership({
        member: formData.member,
        plan: formData.plan,
        startDate: formData.startDate,
        registrationFee: Number(formData.registrationFee) || 0,
        discount: Number(formData.discount) || 0,
        paidAmount: Number(formData.paidAmount) || 0,
        paymentMode: formData.paymentMode,
        notes: formData.notes || undefined,
      } as any).unwrap();
      setShowModal(false);
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to assign membership');
    }
  };

  const handleFreeze = async (id: string) => {
    const reason = prompt('Enter reason for freezing membership:', 'Member travel / medical hold');
    if (reason === null) return;
    try {
      await freezeMembership({ id, reason }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to freeze membership');
    }
  };

  const handleUnfreeze = async (id: string) => {
    try {
      await unfreezeMembership(id).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to unfreeze membership');
    }
  };

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewTarget) return;
    try {
      await renewMembership({
        id: renewTarget._id,
        data: {
          planId: renewPlanId || renewTarget.plan?._id,
          paidAmount: Number(renewPaidAmount || 0),
          startDate: new Date().toISOString(),
        },
      }).unwrap();
      setRenewTarget(null);
    } catch (err: any) {
      alert(err?.data?.message || 'Renewal failed');
    }
  };

  const handleSendExpiryAlerts = async () => {
    try {
      const res = await sendExpiryNotifications({ days: 7 }).unwrap();
      alert(res.message || 'Notifications sent');
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to send notifications');
    }
  };

  const activeCount = memberships.filter((m: any) => m.status === 'ACTIVE').length;
  const frozenCount = memberships.filter((m: any) => m.status === 'FROZEN').length;
  const pendingBalanceTotal = memberships.reduce((sum: number, m: any) => sum + (m.balanceAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <ClipboardList className="h-5 w-5" />
            </span>
            Membership Management
          </h1>
          <p className="erp-page-subtitle">
            Manage active, pending, frozen, and expired gym memberships with automated billing
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={handleSendExpiryAlerts} disabled={isNotifying} className="erp-btn-secondary">
            <Bell className="w-4 h-4 text-amber-600" />
            {isNotifying ? 'Sending Alerts...' : 'Send 7-Day Expiry Alerts'}
          </button>
          <button onClick={() => setShowModal(true)} className="erp-btn-primary">
            <Plus className="w-4 h-4" />
            Assign Membership
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Records</p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">{memberships.length}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Active Memberships</p>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">{activeCount}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-sky-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Frozen Holds</p>
            <Snowflake className="h-4 w-4 text-sky-500" />
          </div>
          <p className="text-2xl font-extrabold text-sky-600 mt-1 tabular-nums">{frozenCount}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-amber-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Pending Dues</p>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">
            ₹{pendingBalanceTotal.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="erp-card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by member name or membership #..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="erp-input pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 bg-white/5 p-1 rounded-xl w-full md:w-auto">
          {['ALL', 'ACTIVE', 'PENDING', 'FROZEN', 'EXPIRED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#121214] text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="erp-table-wrap">
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Membership #</th>
                <th>Member</th>
                <th>Plan</th>
                <th>Duration</th>
                <th>Financials</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    Loading memberships...
                  </td>
                </tr>
              ) : filteredMemberships.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    No matching membership records found.
                  </td>
                </tr>
              ) : (
                filteredMemberships.map((m: any) => (
                  <tr key={m._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {m.membershipNumber}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/members/${m.member?._id}`}
                        className="font-semibold text-white hover:text-[#84cc16] transition"
                      >
                        {m.member?.firstName} {m.member?.lastName}
                      </Link>
                      <p className="text-xs text-gray-500">{m.member?.memberCode}</p>
                    </td>
                    <td>
                      <p className="font-medium text-gray-200">{m.plan?.planName || 'Plan'}</p>
                      <p className="text-xs text-gray-500">
                        {m.plan?.duration?.value} {m.plan?.duration?.unit}
                      </p>
                    </td>
                    <td className="text-xs text-gray-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-500" />
                        <span>
                          {new Date(m.startDate).toLocaleDateString()} –{' '}
                          <span className="font-semibold text-gray-200">
                            {new Date(m.endDate).toLocaleDateString()}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="tabular-nums">
                      <p className="font-bold text-white">₹{(m.totalAmount || 0).toLocaleString()}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-emerald-600 font-medium">Paid: ₹{m.paidAmount || 0}</span>
                        {(m.balanceAmount || 0) > 0 && (
                          <span className="text-amber-600 font-semibold">Due: ₹{m.balanceAmount}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          STATUS_BADGES[m.status] || STATUS_BADGES.CANCELLED
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {m.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleFreeze(m._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition"
                            title="Freeze membership"
                          >
                            <Snowflake className="w-3.5 h-3.5" />
                            Freeze
                          </button>
                        )}
                        {m.status === 'FROZEN' && (
                          <button
                            onClick={() => handleUnfreeze(m._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                          >
                            <Play className="w-3.5 h-3.5" />
                            Resume
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setRenewTarget(m);
                            setRenewPlanId(m.plan?._id || '');
                            setRenewPaidAmount(String(m.plan?.price || 0));
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#84cc16]/10 text-[#84cc16] hover:bg-[#84cc16]/20 border border-[#84cc16]/20 transition"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Renew
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Membership Modal */}
      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-white">Assign Membership Plan</h2>
                <p className="text-xs text-gray-500 mt-0.5">Enroll an existing member into a plan</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="erp-label">Member *</label>
                <select
                  required
                  value={formData.member}
                  onChange={(e) => setFormData({ ...formData, member: e.target.value })}
                  className="erp-input"
                >
                  <option value="">Choose member...</option>
                  {members.map((m: any) => (
                    <option key={m._id} value={m._id}>
                      {m.firstName} {m.lastName} ({m.memberCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="erp-label">Membership Plan *</label>
                <select
                  required
                  value={formData.plan}
                  onChange={(e) => {
                    const plan = plans.find((p: any) => p._id === e.target.value);
                    setFormData({
                      ...formData,
                      plan: e.target.value,
                      registrationFee: String(plan?.registrationFee || 0),
                      paidAmount: String((plan?.price || 0) + (plan?.registrationFee || 0)),
                    });
                  }}
                  className="erp-input"
                >
                  <option value="">Choose plan...</option>
                  {plans.map((p: any) => (
                    <option key={p._id} value={p._id}>
                      {p.planName} — ₹{p.price} ({p.duration?.value} {p.duration?.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="erp-label">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Calculated Expiry</label>
                  <input type="text" readOnly value={calculateEndDate() || 'Select a plan'} className="erp-input" />
                </div>
                <div>
                  <label className="erp-label">Registration Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.registrationFee}
                    onChange={(e) => setFormData({ ...formData, registrationFee: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Amount Paid (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Payment Method</label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                    className="erp-input"
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="GOOGLE_PAY">Google Pay</option>
                    <option value="PHONEPE">PhonePe</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="DEBIT_CARD">Debit Card</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 text-white px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-slate-300">Net Total Payable</span>
                <span className="text-lg font-extrabold tabular-nums">₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isCreating} className="erp-btn-primary">
                  {isCreating ? 'Creating...' : 'Create Membership'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Renew Modal */}
      {renewTarget && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h2 className="text-lg font-bold text-white">
                Renew {renewTarget.member?.firstName} {renewTarget.member?.lastName}
              </h2>
              <button onClick={() => setRenewTarget(null)} className="text-gray-500 hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRenewSubmit} className="space-y-4">
              <div>
                <label className="erp-label">Renewal Plan</label>
                <select
                  value={renewPlanId}
                  onChange={(e) => {
                    setRenewPlanId(e.target.value);
                    const p = plans.find((x: any) => x._id === e.target.value);
                    if (p) setRenewPaidAmount(String(p.price));
                  }}
                  className="erp-input"
                >
                  {plans.map((p: any) => (
                    <option key={p._id} value={p._id}>
                      {p.planName} — ₹{p.price}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="erp-label">Amount Paid (₹)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={renewPaidAmount}
                  onChange={(e) => setRenewPaidAmount(e.target.value)}
                  className="erp-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setRenewTarget(null)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isRenewing} className="erp-btn-primary">
                  {isRenewing ? 'Renewing...' : 'Confirm Renewal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
