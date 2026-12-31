'use client';

import { useState } from 'react';
import { 
  useGetBookingsQuery, 
  useCreateBookingMutation,
  useCancelBookingMutation,
  useCompleteBookingMutation,
  useGetMembersQuery,
  useGetTrainersQuery,
} from '@/store/features/gym/gymApi';
import { Calendar, Clock, User, Dumbbell, Plus, X, CheckCircle } from 'lucide-react';

export default function BookingsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('');
  
  const [newBooking, setNewBooking] = useState({
    member: '',
    trainer: '',
    type: 'PT_SESSION' as const,
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    notes: '',
  });

  const { data: bookingsData, isLoading } = useGetBookingsQuery({ status: filterStatus });
  const { data: membersData } = useGetMembersQuery({ status: 'ACTIVE', limit: 100 });
  const { data: trainersData } = useGetTrainersQuery({ status: 'ACTIVE' });
  
  const [createBooking, { isLoading: isCreating }] = useCreateBookingMutation();
  const [cancelBooking] = useCancelBookingMutation();
  const [completeBooking] = useCompleteBookingMutation();

  const bookings = bookingsData?.data || [];
  const members = membersData?.data || [];
  const trainers = trainersData?.data || [];

  const handleCreateBooking = async () => {
    try {
      await createBooking(newBooking).unwrap();
      alert('Booking created successfully!');
      setIsCreateDialogOpen(false);
      setNewBooking({
        member: '',
        trainer: '',
        type: 'PT_SESSION',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00',
        notes: '',
      });
    } catch (error: any) {
      alert('Error creating booking: ' + (error?.data?.message || 'Unknown error'));
    }
  };

  const handleCancelBooking = async (id: string) => {
    const reason = prompt('Enter cancellation reason:');
    if (!reason) return;

    try {
      await cancelBooking({ id, reason, cancelledBy: 'ADMIN' }).unwrap();
      alert('Booking cancelled');
    } catch (error: any) {
      alert('Error: ' + (error?.data?.message || 'Unknown error'));
    }
  };

  const handleCompleteBooking = async (id: string) => {
    try {
      await completeBooking({ id }).unwrap();
      alert('Booking marked as completed');
    } catch (error: any) {
      alert('Error: ' + (error?.data?.message || 'Unknown error'));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-[#84cc16]/20 text-blue-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'NO_SHOW': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-8 h-8 text-[#84cc16]" />
            Bookings
          </h1>
          <p className="text-gray-600 mt-1">Manage PT sessions and class bookings</p>
        </div>
        <button
          onClick={() => setIsCreateDialogOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Booking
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
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="NO_SHOW">No Show</option>
        </select>
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="bg-[#121214] rounded-lg shadow p-12">
          <div className="text-center">
            <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-900">No bookings found</p>
            <p className="text-gray-500">Create your first booking to get started</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => {
            const member = typeof booking.member === 'object' ? booking.member : null;
            const trainer = typeof booking.trainer === 'object' ? booking.trainer : null;

            return (
              <div key={booking._id} className="bg-[#121214] rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{booking.bookingCode}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {member?.fullName || 'N/A'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Dumbbell className="h-3 w-3" />
                        {trainer?.fullName || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                      {booking.type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(booking.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>{booking.startTime} - {booking.endTime}</span>
                    </div>
                    <div>Duration: {booking.duration} min</div>
                  </div>

                  {(booking.status === 'CONFIRMED' || booking.status === 'PENDING') && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCompleteBooking(booking._id)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Complete
                      </button>
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                {booking.notes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-700">{booking.notes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Dialog */}
      {isCreateDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#121214] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Create New Booking</h2>
              <p className="text-gray-600 mt-1">Schedule a PT session or class booking</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Member *</label>
                  <select
                    value={newBooking.member}
                    onChange={(e) => setNewBooking({ ...newBooking, member: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select member</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.fullName} ({member.memberCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trainer *</label>
                  <select
                    value={newBooking.trainer}
                    onChange={(e) => setNewBooking({ ...newBooking, trainer: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select trainer</option>
                    {trainers.map((trainer) => (
                      <option key={trainer._id} value={trainer._id}>
                        {trainer.fullName} ({trainer.trainerCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                  <select
                    value={newBooking.type}
                    onChange={(e) => setNewBooking({ ...newBooking, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="PT_SESSION">PT Session</option>
                    <option value="GROUP_CLASS">Group Class</option>
                    <option value="ASSESSMENT">Assessment</option>
                    <option value="CONSULTATION">Consultation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={newBooking.date}
                    onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <input
                    type="time"
                    value={newBooking.startTime}
                    onChange={(e) => setNewBooking({ ...newBooking, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                  <input
                    type="time"
                    value={newBooking.endTime}
                    onChange={(e) => setNewBooking({ ...newBooking, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={newBooking.notes}
                  onChange={(e) => setNewBooking({ ...newBooking, notes: e.target.value })}
                  placeholder="Additional notes..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setIsCreateDialogOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBooking}
                disabled={isCreating}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isCreating ? 'Creating...' : 'Create Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
