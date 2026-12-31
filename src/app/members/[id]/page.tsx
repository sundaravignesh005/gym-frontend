'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  useGetMemberByIdQuery,
  useGetMembershipsQuery,
  useGetAttendancesQuery,
  useGetPaymentsQuery,
} from '@/store/features/gym/gymApi';
import { Users, Calendar, CreditCard, Activity, ArrowLeft, Edit, Sparkles } from 'lucide-react';
import Link from 'next/link';
import SmartTrainerMatching from '@/components/gym/SmartTrainerMatching';

export default function MemberDetailPage() {
  const params = useParams();
  const memberId = params.id as string;
  const [activeTab, setActiveTab] = useState('overview');

  const { data: memberData, isLoading } = useGetMemberByIdQuery(memberId);
  const { data: membershipsData } = useGetMembershipsQuery({ member: memberId });
  const { data: attendanceData } = useGetAttendancesQuery({ member: memberId });
  const { data: paymentsData } = useGetPaymentsQuery();

  const member = memberData?.data;
  const memberships = membershipsData?.data || [];
  const attendances = attendanceData?.data || [];
  const payments = paymentsData?.data?.filter((p: any) => p.member?._id === memberId) || [];

  const calculateAge = (dob: string) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (isLoading) {
    return <div className="erp-card p-10 text-center text-slate-400">Loading member record...</div>;
  }

  if (!member) {
    return <div className="erp-card p-10 text-center text-slate-500">Member not found</div>;
  }

  const activeMembership = memberships.find((m: any) => m.status === 'ACTIVE');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/members"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Members
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="erp-page-title flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-glow">
                <Users className="w-5 h-5" />
              </span>
              {member.fullName || `${member.firstName} ${member.lastName}`}
            </h1>
            <p className="text-xs font-mono font-semibold text-slate-500 mt-1">{member.memberCode}</p>
          </div>
          <Link href={`/members/${memberId}/edit`} className="erp-btn-primary">
            <Edit className="w-4 h-4" />
            Edit Member
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Status</p>
          <p className={`text-xl font-extrabold mt-1 ${member.status === 'ACTIVE' ? 'text-emerald-600' : 'text-slate-600'}`}>
            {member.status}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Age</p>
          <p className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {calculateAge(member.dateOfBirth || '')} years
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-indigo-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Membership</p>
          <p className={`text-xl font-extrabold mt-1 ${activeMembership ? 'text-emerald-600' : 'text-amber-600'}`}>
            {activeMembership ? 'Active' : 'None'}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Visits</p>
          <p className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">{attendances.length}</p>
        </div>
      </div>

      {/* Tabs Container */}
      <div className="erp-card overflow-hidden">
        <div className="border-b border-slate-100 px-4 pt-3 overflow-x-auto">
          <nav className="flex gap-2" aria-label="Tabs">
            {[
              { id: 'overview', name: 'Overview', icon: Users },
              { id: 'trainer', name: 'Trainer Matching', icon: Sparkles },
              { id: 'memberships', name: 'Memberships', icon: CreditCard },
              { id: 'attendance', name: 'Attendance', icon: Calendar },
              { id: 'payments', name: 'Payments', icon: Activity },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 py-3 px-4 border-b-2 text-sm font-semibold whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{member.email}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{member.phone}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Gender</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{member.gender || 'N/A'}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Date of Birth</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {member.dateOfBirth ? new Date(member.dateOfBirth).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Joining Date</p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {new Date(member.joiningDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {member.address && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">Address</h3>
                  <p className="text-sm text-slate-700 rounded-xl bg-slate-50 p-4">
                    {member.address.street && `${member.address.street}, `}
                    {member.address.city && `${member.address.city}, `}
                    {member.address.state && `${member.address.state} `}
                    {member.address.pincode && `- ${member.address.pincode}`}
                  </p>
                </div>
              )}

              {member.emergencyContact && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-3">Emergency Contact</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="rounded-xl bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">Name</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{member.emergencyContact.name || 'N/A'}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">Phone</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{member.emergencyContact.phone || 'N/A'}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5">
                      <p className="text-xs text-slate-500">Relationship</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{member.emergencyContact.relationship || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'trainer' && (
            <SmartTrainerMatching
              memberId={memberId}
              currentTrainerId={member.assignedTrainer?._id || member.assignedTrainer}
            />
          )}

          {activeTab === 'memberships' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Membership History</h3>
              {memberships.length === 0 ? (
                <p className="text-sm text-slate-500">No memberships found</p>
              ) : (
                <div className="space-y-3">
                  {memberships.map((membership: any) => (
                    <div key={membership._id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-mono text-xs font-bold text-blue-600">{membership.membershipNumber}</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {membership.plan?.planName || 'Membership Plan'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(membership.startDate).toLocaleDateString()} –{' '}
                            {new Date(membership.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            membership.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : membership.status === 'EXPIRED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {membership.status}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-4 text-sm tabular-nums pt-3 border-t border-slate-100">
                        <div>
                          <p className="text-xs text-slate-500">Total</p>
                          <p className="font-bold text-slate-900">₹{membership.totalAmount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Paid</p>
                          <p className="font-bold text-emerald-600">₹{membership.paidAmount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Balance</p>
                          <p className="font-bold text-amber-600">₹{membership.balanceAmount}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">Attendance History</h3>
              {attendances.length === 0 ? (
                <p className="text-sm text-slate-500">No attendance records found</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {attendances.slice(0, 20).map((attendance: any) => (
                    <div key={attendance._id} className="flex justify-between items-center py-3">
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">
                          {new Date(attendance.date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-slate-500">
                          Check-in: {new Date(attendance.checkInTime).toLocaleTimeString()}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        {attendance.checkOutTime && (
                          <p className="text-slate-500">
                            Check-out: {new Date(attendance.checkOutTime).toLocaleTimeString()}
                          </p>
                        )}
                        {attendance.duration && (
                          <p className="font-semibold text-slate-800 mt-0.5">{attendance.duration} mins</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Payment History</h3>
              {payments.length === 0 ? (
                <p className="text-sm text-slate-500">No payment records found</p>
              ) : (
                <div className="space-y-3">
                  {payments.map((payment: any) => (
                    <div key={payment._id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-mono text-xs font-bold text-blue-600">{payment.paymentNumber}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {payment.status}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-4 text-sm tabular-nums pt-3 border-t border-slate-100">
                        <div>
                          <p className="text-xs text-slate-500">Amount</p>
                          <p className="font-bold text-slate-900">₹{payment.amount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Mode</p>
                          <p className="font-semibold text-slate-700">{payment.paymentMode}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Membership</p>
                          <p className="font-mono text-xs font-semibold text-slate-700">
                            {payment.membership?.membershipNumber || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
