'use client';

import { IndianRupee } from 'lucide-react';
import { useGetPaymentsQuery } from '@/store/features/gym/gymApi';

export default function MemberPaymentsPage() {
  const { data, isLoading } = useGetPaymentsQuery();
  const payments = data?.data || [];

  const totalPaid = payments
    .filter((p: any) => (p.status === 'COMPLETED' || p.status === 'SUCCESS') && p.paymentType !== 'REFUND')
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-glow">
            <IndianRupee className="h-5 w-5" />
          </span>
          Payment History
        </h1>
        <p className="erp-page-subtitle">View all your membership payments and transaction receipts</p>
      </div>

      <div className="erp-kpi-card border-t-4 border-t-emerald-500 max-w-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Amount Paid</p>
        <p className="text-3xl font-extrabold text-emerald-600 mt-1 tabular-nums">
          ₹{totalPaid.toLocaleString('en-IN')}
        </p>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading payment history...</div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No payments recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p: any) => (
                  <tr key={p._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {p.paymentNumber}
                      </span>
                    </td>
                    <td className="text-gray-300">{new Date(p.paymentDate).toLocaleDateString()}</td>
                    <td className="text-xs font-medium text-gray-400">
                      {(p.paymentType || 'FULL').replace(/_/g, ' ')}
                    </td>
                    <td className="text-xs font-medium text-gray-300">
                      {p.paymentMode?.replace(/_/g, ' ')}
                    </td>
                    <td className="font-extrabold text-white tabular-nums">
                      ₹{(p.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
