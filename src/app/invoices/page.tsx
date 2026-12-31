'use client';

import { useState } from 'react';
import {
  useGetInvoicesQuery,
  useGetInvoiceStatsQuery,
  useGetMembersQuery,
  useCreateInvoiceMutation,
  useMarkInvoiceAsPaidMutation,
} from '@/store/features/gym/gymApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';
import { FileText, Download, Printer, Plus, IndianRupee, X } from 'lucide-react';

const STATUS_BADGES: Record<string, string> = {
  PAID: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  PARTIALLY_PAID: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  SENT: 'bg-[#84cc16]/10 text-[#84cc16] border-blue-200',
  OVERDUE: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  DRAFT: 'bg-white/5 text-gray-300 border-white/10',
  CANCELLED: 'bg-white/5 text-gray-500 border-white/10',
};

export default function InvoicesPage() {
  const [filterStatus, setFilterStatus] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [payTarget, setPayTarget] = useState<any>(null);
  const [payForm, setPayForm] = useState({ paidAmount: '', paymentMode: 'UPI', transactionId: '' });

  const { data: invoicesData, isLoading } = useGetInvoicesQuery({ status: filterStatus || undefined });
  const { data: statsData } = useGetInvoiceStatsQuery();
  const { data: membersData } = useGetMembersQuery();
  const [createInvoice, { isLoading: isCreating }] = useCreateInvoiceMutation();
  const [markPaid, { isLoading: isPaying }] = useMarkInvoiceAsPaidMutation();

  const invoices = invoicesData?.data || [];
  const stats = (statsData?.data || {}) as any;
  const members = membersData?.data || [];

  const [newInv, setNewInv] = useState({
    member: '',
    description: 'Gym Membership / Services',
    unitPrice: '',
    discount: '0',
    taxRate: '18',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInvoice({
        member: newInv.member,
        dueDate: newInv.dueDate,
        taxRate: Number(newInv.taxRate) || 0,
        discount: Number(newInv.discount) || 0,
        status: 'SENT',
        items: [
          {
            description: newInv.description,
            itemType: 'OTHER',
            quantity: 1,
            unitPrice: Number(newInv.unitPrice) || 0,
            amount: Number(newInv.unitPrice) || 0,
          },
        ],
        notes: newInv.notes || undefined,
      }).unwrap();
      setShowCreateModal(false);
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to create invoice');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    try {
      await markPaid({
        id: payTarget._id,
        paidAmount: Number(payForm.paidAmount),
        paymentMode: payForm.paymentMode,
        transactionId: payForm.transactionId || undefined,
      }).unwrap();
      setPayTarget(null);
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to record invoice payment');
    }
  };

  const handleDownloadPdf = async (inv: any) => {
    try {
      await downloadAuthenticatedPdf(`/gym/invoices/${inv._id}/pdf`, `${inv.invoiceNumber}.pdf`);
    } catch (err: any) {
      alert(err?.message || 'Failed to download PDF');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <FileText className="w-5 h-5" />
            </span>
            Invoices &amp; Billing
          </h1>
          <p className="erp-page-subtitle">
            Generate GST-ready PDF invoices, track partial payments, and manage outstanding receivables
          </p>
        </div>
        <div className="flex gap-2.5 print:hidden">
          <button onClick={() => window.print()} className="erp-btn-secondary">
            <Printer className="w-4 h-4" />
            Print Ledger
          </button>
          <button onClick={() => setShowCreateModal(true)} className="erp-btn-primary">
            <Plus className="w-4 h-4" />
            Create Invoice
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Billed</p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
            ₹{(stats.totalRevenue || 0).toLocaleString()}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Collected</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
            ₹{(stats.paidAmount || 0).toLocaleString()}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Outstanding Due</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">
            ₹{(stats.pendingAmount || 0).toLocaleString()}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-indigo-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Invoice Count</p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">{stats.totalInvoices || 0}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="erp-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-white/5 p-1 rounded-xl">
          {[
            { value: '', label: 'All' },
            { value: 'PAID', label: 'Paid' },
            { value: 'PARTIALLY_PAID', label: 'Partially Paid' },
            { value: 'SENT', label: 'Unpaid / Sent' },
            { value: 'OVERDUE', label: 'Overdue' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterStatus(opt.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterStatus === opt.value
                  ? 'bg-[#121214] text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-500 font-medium">{invoices.length} invoices</span>
      </div>

      {/* Table */}
      <div className="erp-table-wrap">
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Member</th>
                <th>Total</th>
                <th>Paid / Balance</th>
                <th>Date &amp; Due</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    No invoices found matching this filter.
                  </td>
                </tr>
              ) : (
                invoices.map((inv: any) => {
                  const balance = Math.max(0, (inv.total || 0) - (inv.paidAmount || 0));
                  return (
                    <tr key={inv._id}>
                      <td>
                        <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                          {inv.invoiceNumber}
                        </span>
                      </td>
                      <td>
                        <p className="font-semibold text-white">
                          {inv.member?.firstName} {inv.member?.lastName}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">{inv.member?.memberCode}</p>
                      </td>
                      <td className="font-bold text-white tabular-nums">
                        ₹{(inv.total || 0).toLocaleString()}
                      </td>
                      <td className="tabular-nums text-xs">
                        <p className="text-emerald-600 font-semibold">Paid: ₹{(inv.paidAmount || 0).toLocaleString()}</p>
                        {balance > 0 && (
                          <p className="text-amber-600 font-semibold">Pending: ₹{balance.toLocaleString()}</p>
                        )}
                      </td>
                      <td className="text-xs text-gray-400">
                        <p>{new Date(inv.invoiceDate).toLocaleDateString()}</p>
                        <p className="text-gray-500">Due {new Date(inv.dueDate).toLocaleDateString()}</p>
                      </td>
                      <td>
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            STATUS_BADGES[inv.status] || STATUS_BADGES.DRAFT
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleDownloadPdf(inv)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-white/10 bg-[#121214] text-gray-300 hover:bg-white/[0.02] transition"
                          >
                            <Download className="w-3.5 h-3.5 text-[#84cc16]" />
                            PDF
                          </button>
                          {balance > 0 && inv.status !== 'CANCELLED' && (
                            <button
                              onClick={() => {
                                setPayTarget(inv);
                                setPayForm({ paidAmount: String(balance), paymentMode: 'UPI', transactionId: '' });
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition"
                            >
                              <IndianRupee className="w-3.5 h-3.5" />
                              Collect
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {showCreateModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-white">Generate New Invoice</h2>
                <p className="text-xs text-gray-500 mt-0.5">Issue an itemized invoice with tax calculation</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-500 hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="erp-label">Member *</label>
                <select
                  required
                  value={newInv.member}
                  onChange={(e) => setNewInv({ ...newInv, member: e.target.value })}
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
                <label className="erp-label">Line Item Description *</label>
                <input
                  type="text"
                  required
                  value={newInv.description}
                  onChange={(e) => setNewInv({ ...newInv, description: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="erp-label">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newInv.unitPrice}
                    onChange={(e) => setNewInv({ ...newInv, unitPrice: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newInv.discount}
                    onChange={(e) => setNewInv({ ...newInv, discount: e.target.value })}
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="erp-label">Tax (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newInv.taxRate}
                    onChange={(e) => setNewInv({ ...newInv, taxRate: e.target.value })}
                    className="erp-input"
                  />
                </div>
              </div>
              <div>
                <label className="erp-label">Due Date</label>
                <input
                  type="date"
                  required
                  value={newInv.dueDate}
                  onChange={(e) => setNewInv({ ...newInv, dueDate: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isCreating} className="erp-btn-primary">
                  {isCreating ? 'Creating...' : 'Create Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Collect Payment Modal */}
      {payTarget && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-white">Collect Payment • {payTarget.invoiceNumber}</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Remaining Balance: ₹{Math.max(0, payTarget.total - (payTarget.paidAmount || 0)).toLocaleString()}
                </p>
              </div>
              <button onClick={() => setPayTarget(null)} className="text-gray-500 hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="erp-label">Amount Paid Now (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  max={Math.max(1, payTarget.total - (payTarget.paidAmount || 0))}
                  value={payForm.paidAmount}
                  onChange={(e) => setPayForm({ ...payForm, paidAmount: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div>
                <label className="erp-label">Payment Method</label>
                <select
                  value={payForm.paymentMode}
                  onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}
                  className="erp-input"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="GOOGLE_PAY">Google Pay</option>
                  <option value="PHONEPE">PhonePe</option>
                  <option value="DEBIT_CARD">Debit Card</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="erp-label">Transaction ID</label>
                <input
                  type="text"
                  value={payForm.transactionId}
                  onChange={(e) => setPayForm({ ...payForm, transactionId: e.target.value })}
                  className="erp-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setPayTarget(null)} className="erp-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isPaying} className="erp-btn-primary">
                  {isPaying ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
