'use client';

import { useState } from 'react';
import { useGetMembershipsQuery, useRenewMembershipMutation } from '@/store/features/gym/gymApi';
import { RefreshCw, Calendar, AlertCircle, Phone, CreditCard } from 'lucide-react';

export default function RenewalsPage() {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'expired'>('upcoming');
  const [selectedMembership, setSelectedMembership] = useState<any>(null);
  const [showRenewalModal, setShowRenewalModal] = useState(false);

  const { data: membershipsData, isLoading } = useGetMembershipsQuery({});
  const [renewMembership, { isLoading: isRenewing }] = useRenewMembershipMutation();

  const memberships = membershipsData?.data || [];

  // Filter upcoming expirations (within 7 days)
  const upcomingExpirations = memberships.filter((m: any) => {
    if (m.status !== 'ACTIVE') return false;
    const daysUntilExpiry = Math.ceil(
      (new Date(m.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysUntilExpiry >= 0 && daysUntilExpiry <= 7;
  });

  // Filter expired memberships
  const expiredMemberships = memberships.filter((m: any) => m.status === 'EXPIRED');

  const currentList = activeTab === 'upcoming' ? upcomingExpirations : expiredMemberships;

  const handleRenewClick = (membership: any) => {
    setSelectedMembership(membership);
    setShowRenewalModal(true);
  };

  const handleRenewalSubmit = async () => {
    if (!selectedMembership) return;

    try {
      await renewMembership({
        id: selectedMembership._id,
        data: {
          planId: selectedMembership.plan._id,
          startDate: new Date().toISOString(),
        },
      }).unwrap();
      
      alert('Membership renewed successfully!');
      setShowRenewalModal(false);
      setSelectedMembership(null);
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to renew membership');
    }
  };

  const getDaysUntilExpiry = (endDate: string) => {
    return Math.ceil(
      (new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <RefreshCw className="w-8 h-8 text-[#84cc16]" />
          Membership Renewals
        </h1>
        <p className="text-gray-600 mt-1">Manage upcoming and expired memberships</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-orange-50 rounded-lg shadow p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 font-medium">Expiring Soon</p>
              <p className="text-3xl font-bold text-orange-700 mt-2">
                {upcomingExpirations.length}
              </p>
              <p className="text-sm text-gray-600 mt-1">Within 7 days</p>
            </div>
            <AlertCircle className="w-12 h-12 text-orange-500" />
          </div>
        </div>

        <div className="bg-red-50 rounded-lg shadow p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">Expired</p>
              <p className="text-3xl font-bold text-red-700 mt-2">
                {expiredMemberships.length}
              </p>
              <p className="text-sm text-gray-600 mt-1">Needs renewal</p>
            </div>
            <Calendar className="w-12 h-12 text-red-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-[#121214] rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`
                flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === 'upcoming'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              <AlertCircle className="w-5 h-5" />
              Expiring Soon ({upcomingExpirations.length})
            </button>
            <button
              onClick={() => setActiveTab('expired')}
              className={`
                flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === 'expired'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              <Calendar className="w-5 h-5" />
              Expired ({expiredMemberships.length})
            </button>
          </nav>
        </div>

        {/* List */}
        <div className="p-6">
          {currentList.length === 0 ? (
            <div className="text-center py-12">
              <RefreshCw className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {activeTab === 'upcoming' 
                  ? 'No memberships expiring soon'
                  : 'No expired memberships'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {currentList.map((membership: any) => {
                const daysLeft = getDaysUntilExpiry(membership.endDate);
                const isExpired = daysLeft < 0;

                return (
                  <div
                    key={membership._id}
                    className={`border rounded-lg p-6 ${
                      isExpired ? 'border-red-300 bg-red-50' : 'border-orange-300 bg-orange-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        {/* Member Info */}
                        <div className="flex items-center gap-4 mb-4">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">
                              {membership.member?.firstName} {membership.member?.lastName}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {membership.member?.memberCode}
                            </p>
                          </div>
                        </div>

                        {/* Membership Details Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-gray-600 flex items-center gap-1">
                              <CreditCard className="w-3 h-3" />
                              Membership
                            </p>
                            <p className="font-medium text-sm mt-1">
                              {membership.membershipNumber}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-gray-600">Plan</p>
                            <p className="font-medium text-sm mt-1">
                              {membership.plan?.planName || 'N/A'}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-gray-600 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              Phone
                            </p>
                            <p className="font-medium text-sm mt-1">
                              {membership.member?.phone}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-gray-600 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Expiry Date
                            </p>
                            <p className="font-medium text-sm mt-1">
                              {new Date(membership.endDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Days Status */}
                        <div className="mt-4">
                          {isExpired ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-200 text-red-800">
                              <AlertCircle className="w-3 h-3" />
                              Expired {Math.abs(daysLeft)} days ago
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-orange-200 text-orange-800">
                              <AlertCircle className="w-3 h-3" />
                              {daysLeft === 0 ? 'Expires today' : `Expires in ${daysLeft} days`}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Renew Button */}
                      <button
                        onClick={() => handleRenewClick(membership)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 ${
                          isExpired
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-orange-600 hover:bg-orange-700 text-white'
                        }`}
                      >
                        <RefreshCw className="w-4 h-4" />
                        Renew Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Renewal Modal */}
      {showRenewalModal && selectedMembership && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#121214] rounded-lg shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Renew Membership</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <p className="text-sm text-gray-600">Member</p>
                <p className="font-medium">
                  {selectedMembership.member?.firstName} {selectedMembership.member?.lastName}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Current Plan</p>
                <p className="font-medium">{selectedMembership.plan?.planName}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Current Expiry</p>
                <p className="font-medium">
                  {new Date(selectedMembership.endDate).toLocaleDateString()}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">New Start Date</p>
                <p className="font-medium">{new Date().toLocaleDateString()}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">New Expiry Date</p>
                <p className="font-medium">
                  {new Date(
                    new Date().getTime() + 
                    (selectedMembership.plan?.durationInDays || 30) * 24 * 60 * 60 * 1000
                  ).toLocaleDateString()}
                </p>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600">Amount</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{selectedMembership.plan?.price || 0}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRenewalModal(false);
                  setSelectedMembership(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isRenewing}
              >
                Cancel
              </button>
              <button
                onClick={handleRenewalSubmit}
                disabled={isRenewing}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isRenewing ? 'Processing...' : 'Confirm Renewal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
