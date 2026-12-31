'use client';

import { Wallet, Download } from 'lucide-react';
import { useGetSalariesQuery } from '@/store/features/gym/gymExtensionApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function TrainerSalaryPage() {
  const { data, isLoading } = useGetSalariesQuery();
  const salaries = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-glow">
            <Wallet className="h-5 w-5" />
          </span>
          My Salary &amp; Payslips
        </h1>
        <p className="erp-page-subtitle">View your personal monthly salary statements and download PDF payslips</p>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading salary records...</div>
        ) : salaries.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No salary records processed yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Payslip #</th>
                  <th>Period</th>
                  <th>Basic</th>
                  <th>Allowances + Bonus</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                  <th className="text-right">Payslip</th>
                </tr>
              </thead>
              <tbody>
                {salaries.map((s: any) => (
                  <tr key={s._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {s.payslipNumber}
                      </span>
                    </td>
                    <td className="font-semibold text-gray-200">
                      {MONTHS[(s.month || 1) - 1]} {s.year}
                    </td>
                    <td className="tabular-nums">₹{(s.basicSalary || 0).toLocaleString('en-IN')}</td>
                    <td className="tabular-nums text-emerald-600">
                      +₹{((s.allowances || 0) + (s.bonus || 0)).toLocaleString('en-IN')}
                    </td>
                    <td className="tabular-nums text-rose-600">
                      -₹{(s.deductions || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="font-extrabold text-white tabular-nums">
                      ₹{(s.netSalary || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                          s.status === 'PAID'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() =>
                          downloadAuthenticatedPdf(`/gym/salaries/${s._id}/payslip`, `${s.payslipNumber}.pdf`).catch((e) =>
                            alert(e.message)
                          )
                        }
                        className="erp-btn-secondary py-1.5 px-3 text-xs"
                      >
                        <Download className="h-3.5 w-3.5 text-[#84cc16]" />
                        PDF
                      </button>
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
