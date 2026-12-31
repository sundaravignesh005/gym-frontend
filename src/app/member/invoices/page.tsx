'use client';

import { FileText, Download, Printer } from 'lucide-react';
import { useGetInvoicesQuery } from '@/store/features/gym/gymApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';

export default function MemberInvoicesPage() {
  const { data, isLoading } = useGetInvoicesQuery();
  const invoices = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <FileText className="h-5 w-5" />
            </span>
            My Invoices
          </h1>
          <p className="erp-page-subtitle">View and download PDF copies of your gym invoices</p>
        </div>
        <button onClick={() => window.print()} className="erp-btn-secondary print:hidden">
          <Printer className="h-4 w-4" />
          Print Statement
        </button>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading invoices...</div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No invoices available yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Plan / Description</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Paid / Pending</th>
                  <th>Status</th>
                  <th className="text-right">Download</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv: any) => {
                  const total = inv.totalAmount ?? inv.total ?? 0;
                  const pending = inv.pendingAmount ?? Math.max(0, total - (inv.paidAmount || 0));
                  return (
                    <tr key={inv._id}>
                      <td>
                        <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                          {inv.invoiceNumber}
                        </span>
                      </td>
                      <td className="font-medium text-gray-200">
                        {inv.planName || inv.items?.[0]?.description || 'Membership'}
                      </td>
                      <td className="text-xs text-gray-400">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                      <td className="font-bold text-white tabular-nums">₹{total.toLocaleString('en-IN')}</td>
                      <td className="text-xs tabular-nums">
                        <span className="text-emerald-600 font-semibold">Paid: ₹{inv.paidAmount || 0}</span>
                        {pending > 0 && <span className="block text-rose-600 font-semibold">Due: ₹{pending}</span>}
                      </td>
                      <td>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                            inv.status === 'PAID'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : inv.status === 'PARTIALLY_PAID'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}
                        >
                          {inv.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() =>
                            downloadAuthenticatedPdf(`/gym/invoices/${inv._id}/pdf`, `${inv.invoiceNumber}.pdf`).catch((e) =>
                              alert(e.message)
                            )
                          }
                          className="erp-btn-primary py-1.5 px-3 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
