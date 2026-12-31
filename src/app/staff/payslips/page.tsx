'use client';

import { Receipt, Download } from 'lucide-react';
import { useGetSalariesQuery } from '@/store/features/gym/gymExtensionApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function StaffPayslipsPage() {
  const { data, isLoading } = useGetSalariesQuery();
  const payslips = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <Receipt className="h-5 w-5" />
          </span>
          My Payslips
        </h1>
        <p className="erp-page-subtitle">Download official PDF payslips for your salary statements</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="col-span-full erp-card p-10 text-center text-sm text-gray-500">
            Loading payslips...
          </div>
        ) : payslips.length === 0 ? (
          <div className="col-span-full erp-card p-12 text-center text-sm text-gray-500">
            No payslips available yet.
          </div>
        ) : (
          payslips.map((p: any) => (
            <div key={p._id} className="erp-card-hover overflow-hidden flex flex-col">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#84cc16] to-emerald-500" />
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-white text-lg">
                        {MONTHS[(p.month || 1) - 1]} {p.year}
                      </p>
                      <p className="text-xs font-mono font-semibold text-[#84cc16] mt-0.5">{p.payslipNumber}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                        p.status === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-3xl font-extrabold text-white mt-4 tabular-nums">
                    ₹{(p.netSalary || 0).toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Attendance: {p.presentDays || 0}/{p.workingDays || 26} working days
                  </p>
                </div>

                <button
                  onClick={() =>
                    downloadAuthenticatedPdf(`/gym/salaries/${p._id}/payslip`, `${p.payslipNumber}.pdf`).catch((e) =>
                      alert(e.message)
                    )
                  }
                  className="erp-btn-primary w-full"
                >
                  <Download className="h-4 w-4" />
                  Download PDF Payslip
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
