'use client';

import { Wallet } from 'lucide-react';
import { useGetStaffDashboardQuery, useGetSalariesQuery } from '@/store/features/gym/gymExtensionApi';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function StaffSalaryPage() {
  const { data: dashData } = useGetStaffDashboardQuery();
  const { data: salData, isLoading } = useGetSalariesQuery();

  const staff = dashData?.data?.staff;
  const salaries = salData?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-glow">
            <Wallet className="h-5 w-5" />
          </span>
          My Salary Details
        </h1>
        <p className="erp-page-subtitle">Personal compensation structure and monthly payout history</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Salary Type</p>
          <p className="text-xl font-extrabold text-white mt-1">{staff?.salaryType || 'MONTHLY'}</p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Basic Salary</p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
            ₹{(staff?.basicSalary || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-indigo-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Allowances</p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
            ₹{(staff?.allowances || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Gross Monthly</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
            ₹{((staff?.basicSalary || 0) + (staff?.allowances || 0)).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading salary history...</div>
        ) : salaries.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">No monthly salary payouts processed yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Basic</th>
                  <th>Allowances</th>
                  <th>Bonus</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {salaries.map((s: any) => (
                  <tr key={s._id}>
                    <td className="font-semibold text-white">
                      {MONTHS[(s.month || 1) - 1]} {s.year}
                    </td>
                    <td className="tabular-nums">₹{(s.basicSalary || 0).toLocaleString('en-IN')}</td>
                    <td className="tabular-nums">₹{(s.allowances || 0).toLocaleString('en-IN')}</td>
                    <td className="tabular-nums text-emerald-600">+₹{s.bonus || 0}</td>
                    <td className="tabular-nums text-rose-600">-₹{s.deductions || 0}</td>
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
