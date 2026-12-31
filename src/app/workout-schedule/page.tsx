'use client';

import { useState } from 'react';
import {
  useGetWorkoutSchedulesQuery,
  useCreateWorkoutScheduleMutation,
  useUpdateWorkoutScheduleMutation,
  useRescheduleWorkoutMutation,
  useGenerateWeeklyScheduleMutation,
  useGetMembersQuery,
  useGetWorkoutPlansQuery,
} from '@/store/features/gym/gymApi';
import { Calendar, Plus, Clock, User, CheckCircle, XCircle, Edit } from 'lucide-react';

export default function WorkoutSchedulePage() {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState('');

  const { data: schedulesData, isLoading } = useGetWorkoutSchedulesQuery({
    fromDate: getWeekStart(selectedDate).toISOString().split('T')[0],
    toDate: getWeekEnd(selectedDate).toISOString().split('T')[0],
    member: selectedMember || undefined,
  });

  const { data: membersData } = useGetMembersQuery({ status: 'ACTIVE' });
  const { data: plansData } = useGetWorkoutPlansQuery({ status: 'ACTIVE' });
  
  const [createSchedule] = useCreateWorkoutScheduleMutation();
  const [rescheduleWorkout] = useRescheduleWorkoutMutation();
  const [generateWeekly] = useGenerateWeeklyScheduleMutation();

  const schedules = schedulesData?.data || [];
  const members = membersData?.data || [];
  const plans = plansData?.data || [];

  const [formData, setFormData] = useState({
    member: '',
    workoutPlan: '',
    scheduledDate: '',
    scheduledTime: { start: '09:00', end: '10:00' },
    notes: '',
  });

  function getWeekStart(date: Date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  function getWeekEnd(date: Date) {
    const start = getWeekStart(date);
    return new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  }

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const weekStart = getWeekStart(selectedDate);
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    return date;
  });

  const getSchedulesForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return schedules.filter((s: any) => s.scheduledDate?.split('T')[0] === dateStr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSchedule(formData).unwrap();
      alert('Workout scheduled successfully!');
      setShowCreateModal(false);
      resetForm();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to create schedule');
    }
  };

  const handleReschedule = async (scheduleId: string, newDate: string) => {
    try {
      await rescheduleWorkout({ id: scheduleId, newDate, reason: 'Rescheduled from workout calendar' }).unwrap();
      alert('Workout rescheduled!');
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to reschedule');
    }
  };

  const handleGenerateWeekly = async () => {
    if (!selectedMember) {
      alert('Please select a member first');
      return;
    }
    
    const memberPlans = plans.filter((p: any) => 
      (typeof p.member === 'object' ? p.member._id : p.member) === selectedMember && p.status === 'ACTIVE'
    );

    if (memberPlans.length === 0) {
      alert('No active workout plan found for this member');
      return;
    }

    try {
      await generateWeekly({
        workoutPlanId: memberPlans[0]._id,
        startDate: weekStart.toISOString().split('T')[0],
      }).unwrap();
      alert('Weekly schedule generated!');
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to generate schedule');
    }
  };

  const resetForm = () => {
    setFormData({
      member: '',
      workoutPlan: '',
      scheduledDate: '',
      scheduledTime: { start: '09:00', end: '10:00' },
      notes: '',
    });
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      SCHEDULED: 'bg-[#84cc16]/20 text-[#84cc16] border-blue-300',
      COMPLETED: 'bg-green-100 text-green-700 border-green-300',
      MISSED: 'bg-red-100 text-red-700 border-red-300',
      REST_DAY: 'bg-gray-100 text-gray-700 border-gray-300',
      CANCELLED: 'bg-orange-100 text-orange-700 border-orange-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'COMPLETED') return <CheckCircle className="h-4 w-4" />;
    if (status === 'MISSED') return <XCircle className="h-4 w-4" />;
    if (status === 'SCHEDULED') return <Clock className="h-4 w-4" />;
    return null;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-8 h-8 text-[#84cc16]" />
            Workout Schedule
          </h1>
          <p className="text-gray-600 mt-1">Manage member workout calendar</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGenerateWeekly}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <Calendar className="w-5 h-5" />
            Generate Weekly
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Schedule Workout
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#121214] rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Member Filter</label>
            <select
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Members</option>
              {members.map((member: any) => (
                <option key={member._id} value={member._id}>
                  {member.firstName} {member.lastName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 7 * 24 * 60 * 60 * 1000))}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
            >
              Previous Week
            </button>
            <button
              onClick={() => setSelectedDate(new Date())}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              Today
            </button>
            <button
              onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 7 * 24 * 60 * 60 * 1000))}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
            >
              Next Week
            </button>
          </div>
        </div>
      </div>

      {/* Weekly Calendar View */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading schedules...</div>
      ) : (
        <div className="bg-[#121214] rounded-lg shadow overflow-hidden">
          <div className="grid grid-cols-7 border-b">
            {weekDays.map((day, idx) => {
              const date = weekDates[idx];
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <div
                  key={day}
                  className={`p-4 text-center border-r last:border-r-0 ${isToday ? 'bg-[#84cc16]/10' : ''}`}
                >
                  <div className="font-semibold text-gray-900">{day}</div>
                  <div className={`text-sm ${isToday ? 'text-[#84cc16] font-bold' : 'text-gray-600'}`}>
                    {date.getDate()}/{date.getMonth() + 1}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-7">
            {weekDates.map((date, idx) => {
              const daySchedules = getSchedulesForDate(date);
              const isToday = date.toDateString() === new Date().toDateString();
              
              return (
                <div
                  key={idx}
                  className={`min-h-[200px] p-2 border-r border-b last:border-r-0 ${isToday ? 'bg-[#84cc16]/10' : 'bg-gray-50'}`}
                >
                  <div className="space-y-2">
                    {daySchedules.map((schedule: any) => (
                      <div
                        key={schedule._id}
                        className={`p-2 rounded border text-xs ${getStatusColor(schedule.status)}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">
                            {schedule.scheduledTime?.start || '09:00'}
                          </span>
                          {getStatusIcon(schedule.status)}
                        </div>
                        <div className="text-gray-700 font-medium">
                          {typeof schedule.member === 'object' 
                            ? `${schedule.member.firstName} ${schedule.member.lastName}`
                            : 'Unknown Member'}
                        </div>
                        <div className="text-gray-600 mt-1">
                          {typeof schedule.workoutPlan === 'object'
                            ? schedule.workoutPlan.name
                            : 'Workout Plan'}
                        </div>
                      </div>
                    ))}
                    {daySchedules.length === 0 && (
                      <div className="text-center text-gray-400 text-xs py-4">
                        No workouts scheduled
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Schedule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#121214] rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold mb-4">Schedule Workout</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Member *</label>
                <select
                  required
                  value={formData.member}
                  onChange={(e) => setFormData({ ...formData, member: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Select Member</option>
                  {members.map((member: any) => (
                    <option key={member._id} value={member._id}>
                      {member.firstName} {member.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workout Plan *</label>
                <select
                  required
                  value={formData.workoutPlan}
                  onChange={(e) => setFormData({ ...formData, workoutPlan: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Select Plan</option>
                  {plans.map((plan: any) => (
                    <option key={plan._id} value={plan._id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.scheduledTime.start}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      scheduledTime: { ...formData.scheduledTime, start: e.target.value } 
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time (Optional)</label>
                <input
                  type="time"
                  value={formData.scheduledTime.end}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    scheduledTime: { ...formData.scheduledTime, end: e.target.value } 
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowCreateModal(false); resetForm(); }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
