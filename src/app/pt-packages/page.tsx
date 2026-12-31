'use client';

import { useState } from 'react';
import { useGetPTPackagesQuery, useGetMembersQuery, useGetTrainersQuery, useCreatePTPackageMutation } from '@/store/features/gym/gymApi';
import { Package, Plus, User, Dumbbell, Calendar, TrendingUp } from 'lucide-react';

export default function PTPackagesPage() {
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  const [newPackage, setNewPackage] = useState({
    member: '',
    trainer: '',
    packageName: '',
    totalSessions: 10,
    price: 0,
    startDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
  });

  const { data: packagesData, isLoading } = useGetPTPackagesQuery({ status: filterStatus });
  const { data: membersData, isLoading: membersLoading } = useGetMembersQuery({ status: 'ACTIVE', limit: 100 });
  const { data: trainersData, isLoading: trainersLoading } = useGetTrainersQuery({ status: 'ACTIVE' });
  const [createPackage, { isLoading: isCreating }] = useCreatePTPackageMutation();

  const packages = packagesData?.data || [];
  const members = membersData?.data || [];
  const trainers = trainersData?.data || [];

  console.log('Members:', members.length, members);
  console.log('Trainers:', trainers.length, trainers);

  const handleCreatePackage = async () => {
    try {
      await createPackage(newPackage).unwrap();
      alert('PT Package created successfully!');
      setIsCreateDialogOpen(false);
    } catch (error: any) {
      alert('Error: ' + (error?.data?.message || 'Unknown error'));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'EXHAUSTED': return 'bg-orange-100 text-orange-800';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="w-8 h-8 text-[#84cc16]" />
            PT Packages
          </h1>
          <p className="text-gray-600 mt-1">Manage personal training packages</p>
        </div>
        <button
          onClick={() => setIsCreateDialogOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Package
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#121214] rounded-lg shadow p-4">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="EXHAUSTED">Exhausted</option>
          <option value="EXPIRED">Expired</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Packages List */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading packages...</div>
      ) : packages.length === 0 ? (
        <div className="bg-[#121214] rounded-lg shadow p-12">
          <div className="text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-900">No PT packages found</p>
            <p className="text-gray-500">Create your first package to get started</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((pkg) => {
            const member = typeof pkg.member === 'object' ? pkg.member : null;
            const trainer = typeof pkg.trainer === 'object' ? pkg.trainer : null;

            return (
              <div key={pkg._id} className="bg-[#121214] rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{pkg.packageCode}</h3>
                    <p className="text-sm text-gray-600 mt-1">{pkg.packageName}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(pkg.status)}`}>
                    {pkg.status}
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <User className="h-4 w-4" />
                    <span>{member?.fullName || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Dumbbell className="h-4 w-4" />
                    <span>{trainer?.fullName || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>Expires: {new Date(pkg.expiryDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-500">Total</p>
                      <p className="text-lg font-bold text-gray-900">{pkg.totalSessions}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Completed</p>
                      <p className="text-lg font-bold text-green-600">{pkg.completedSessions}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Remaining</p>
                      <p className="text-lg font-bold text-[#84cc16]">{pkg.remainingSessions}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${(pkg.completedSessions / pkg.totalSessions) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Price</span>
                    <span className="text-lg font-bold text-gray-900">₹{pkg.price}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Dialog */}
      {isCreateDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#121214] rounded-lg max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Create PT Package</h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Member *</label>
                  <select
                    value={newPackage.member}
                    onChange={(e) => setNewPackage({ ...newPackage, member: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={membersLoading}
                  >
                    <option value="">
                      {membersLoading ? 'Loading members...' : members.length === 0 ? 'No members found' : 'Select member'}
                    </option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.fullName} ({m.memberCode})
                      </option>
                    ))}
                  </select>
                  {members.length === 0 && !membersLoading && (
                    <p className="text-xs text-red-600 mt-1">Please create members first at /members</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trainer *</label>
                  <select
                    value={newPackage.trainer}
                    onChange={(e) => setNewPackage({ ...newPackage, trainer: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    disabled={trainersLoading}
                  >
                    <option value="">
                      {trainersLoading ? 'Loading trainers...' : trainers.length === 0 ? 'No trainers found' : 'Select trainer'}
                    </option>
                    {trainers.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.fullName} ({t.trainerCode})
                      </option>
                    ))}
                  </select>
                  {trainers.length === 0 && !trainersLoading && (
                    <p className="text-xs text-red-600 mt-1">Please create trainers first</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Package Name *</label>
                <input
                  type="text"
                  value={newPackage.packageName}
                  onChange={(e) => setNewPackage({ ...newPackage, packageName: e.target.value })}
                  placeholder="e.g., 10 Session Package"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Sessions *</label>
                  <input
                    type="number"
                    value={newPackage.totalSessions}
                    onChange={(e) => setNewPackage({ ...newPackage, totalSessions: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    value={newPackage.price}
                    onChange={(e) => setNewPackage({ ...newPackage, price: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={newPackage.startDate}
                    onChange={(e) => setNewPackage({ ...newPackage, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    value={newPackage.expiryDate}
                    onChange={(e) => setNewPackage({ ...newPackage, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setIsCreateDialogOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePackage}
                disabled={isCreating}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isCreating ? 'Creating...' : 'Create Package'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
