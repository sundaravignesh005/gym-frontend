'use client';

import { useState } from 'react';
import {
  useGetPaymentsQuery,
  useCreatePaymentMutation,
  useGetMembersQuery,
  useGetMembershipsQuery,
  useGetInvoicesQuery,
} from '@/store/features/gym/gymApi';
import { IndianRupee, Plus, Search, Calendar, X, CreditCard, TrendingUp, RefreshCcw } from 'lucide-react';

const PAYMENT_MODES = [
  'CASH',
  'UPI',
  'GOOGLE_PAY',
  'PHONEPE',
  'DEBIT_CARD',
  'CREDIT_CARD',
  'BANK_TRANSFER',
  'PAYMENT_GATEWAY',
];

const PAYMENT_TYPES = [
  { value: 'FULL', label: 'Full Payment' },
  { value: 'PARTIAL', label: 'Partial Payment' },
  { value: 'ADVANCE', label: 'Advance Payment' },
  { value: 'REMAINING_BALANCE', label: 'Remaining Balance' },
  { value: 'REFUND', label: 'Refund' },
];

export default function PaymentsPage() {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [modeFilter, setModeFilter] = useState('');

  const { data: paymentsData, isLoading } = useGetPaymentsQuery();
  const { data: membersData } = useGetMembersQuery();
  const { data: membershipsData } = useGetMembershipsQuery();
  const { data: invoicesData } = useGetInvoicesQuery();
  const [createPayment, { isLoading: isCreating }] = useCreatePaymentMutation();

  const payments = paymentsData?.data || [];
  const members = membersData?.data || [];
  const memberships = membershipsData?.data || [];
  const invoices = invoicesData?.data || [];

  const filteredPayments = payments.filter((p: any) => {
    const matchesSearch =
      p.paymentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.member?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.member?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.transactionId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMode = !modeFilter || p.paymentMode === modeFilter;
    return matchesSearch && matchesMode;
  });

  const [formData, setFormData] = useState({
    member: '',
    membership: '',
    invoice: '',
    amount: '',
    paymentMode: 'CASH',
    paymentType: 'FULL',
    transactionId: '',
    notes: '',
  });

  const memberMemberships = memberships.filter(
    (m: any) => (m.member?._id || m.member) === formData.member
  );
  const memberInvoices = invoices.filter(
    (inv: any) => (inv.member?._id || inv.member) === formData.member && inv.status !== 'CANCELLED'
  );

  const resetForm = () => {
    setFormData({
      member: '',
      membership: '',
      invoice: '',
      amount: '',
      paymentMode: 'CASH',
      paymentType: 'FULL',
      transactionId: '',
      notes: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        member: formData.member,
        amount: Number(formData.amount),
        paymentMode: formData.paymentMode,
        paymentType: formData.paymentType,
      };
      if (formData.membership) payload.membership = formData.membership;
      if (formData.invoice) payload.invoice = formData.invoice;
      if (formData.transactionId) payload.transactionId = formData.transactionId;
      if (formData.notes) payload.notes = formData.notes;

      await createPayment(payload).unwrap();
      setShowModal(false);
      resetForm();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to record payment');
    }
  };

  const totalCollected = filteredPayments
    .filter((p: any) => p.paymentType !== 'REFUND' && p.status === 'COMPLETED')
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

  const refundTotal = filteredPayments
    .filter((p: any) => p.paymentType === 'REFUND')
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-glow">
              <IndianRupee className="w-5 h-5" />
            </span>
            Payment Ledger
          </h1>
          <p className="erp-page-subtitle">
            Centralized collections across UPI, cards, cash, partial balances, and invoice settlements
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="erp-btn-primary">
          <Plus className="w-4 h-4" />
          Record Payment
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Collected Total</p>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
            ₹{totalCollected.toLocaleString()}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Transactions</p>
            <CreditCard className="w-4 h-4 text-[#84cc16]" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">{filteredPayments.length}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-rose-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Refunds Issued</p>
            <RefreshCcw className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 mt-1 tabular-nums">
            ₹{refundTotal.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="erp-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by receipt #, transaction ID, or member..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="erp-input pl-10"
          />
        </div>
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="erp-select sm:w-56"
        >
          <option value="">All Payment Methods</option>
          {PAYMENT_MODES.map((m) => (
            <option key={m} value={m}>
              {m.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Payments Table */}
      <div className="erp-table-wrap">
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Member</th>
                <th>Linked Invoice / Plan</th>
                <th>Amount</th>
                <th>Method &amp; Type</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    Loading payment ledger...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    No matching transactions found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment: any) => (
                  <tr key={payment._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {payment.paymentNumber}
                      </span>
                      {payment.transactionId && (
                        <p className="text-[11px] font-mono text-gray-500 mt-1">
                          TXN: {payment.transactionId}
                        </p>
                      )}
                    </td>
                    <td>
                      <p className="font-semibold text-white">
                        {payment.member?.firstName} {payment.member?.lastName}
                      </p>
                      <p className="text-xs text-gray-500 font-mono">{payment.member?.memberCode}</p>
                    </td>
                    <td className="text-xs text-gray-400">
                      <p className="font-medium text-gray-200">{payment.invoice?.invoiceNumber || 'Direct Receipt'}</p>
                      {payment.membership?.membershipNumber && (
                        <p className="text-gray-500">{payment.membership.membershipNumber}</p>
                      )}
                    </td>
                    <td className="tabular-nums">
                      <span
                        className={`font-bold ${
                          payment.paymentType === 'REFUND' ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {payment.paymentType === 'REFUND' ? '-' : ''}₹{(payment.amount || 0).toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-gray-300">
                        {payment.paymentMode?.replace(/_/g, ' ')}
                      </span>
                      <p className="text-[11px] text-gray-500 mt-1">{payment.paymentType}</p>
                    </td>
                    <td className="text-xs text-gray-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-500" />
                        {new Date(payment.paymentDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          payment.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : payment.status === 'REFUNDED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-white">Record Payment Transaction</h2>
                <p className="text-xs text-gray-500 mt-0.5">Supports partial settlements and invoice links</p>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5"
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
                  onChange={(e) =>
                    setFormData({ ...formData, member: e.target.value, membership: '', invoice: '' })
                  }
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

              {formData.member && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="erp-label">Link Invoice</label>
                    <select
                      value={formData.invoice}
                      onChange={(e) => {
                        const inv = memberInvoices.find((x: any) => x._id === e.target.value);
                        setFormData({
                          ...formData,
                          invoice: e.target.value,
                          amount: inv && (inv.pendingAmount ?? 0) > 0 ? String(inv.pendingAmount) : formData.amount,
                        });
                      }}
                      className="erp-input"
                    >
                      <option value="">None</option>
                      {memberInvoices.map((inv: any) => (
                        <option key={inv._id} value={inv._id}>
                          {inv.invoiceNumber} (Due: ₹{inv.pendingAmount ?? 0})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="erp-label">Link Membership</label>
                    <select
                      value={formData.membership}
                      onChange={(e) => setFormData({ ...formData, membership: e.target.value })}
                      className="erp-input"
                    >
                      <option value="">None</option>
                      {memberMemberships.map((m: any) => (
                        <option key={m._id} value={m._id}>
                          {m.membershipNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="erp-label">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Payment Type *</label>
                  <select
                    value={formData.paymentType}
                    onChange={(e) => setFormData({ ...formData, paymentType: e.target.value })}
                    className="erp-input"
                  >
                    {PAYMENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Payment Method *</label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                    className="erp-input"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Transaction ID / Ref</label>
                  <input
                    type="text"
                    value={formData.transactionId}
                    onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                    placeholder="UPI ref or auth code"
                    className="erp-input"
                  />
                </div>
              </div>
              <div>
                <label className="erp-label">Notes</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="erp-input"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="erp-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={isCreating} className="erp-btn-primary">
                  {isCreating ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
