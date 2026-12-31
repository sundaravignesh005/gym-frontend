'use client';

import { useState } from 'react';
import {
  useGetMembersQuery,
  useGetWorkoutSessionsQuery,
} from '@/store/features/gym/gymApi';
import { TrendingUp, Award, Calendar, Dumbbell, Target } from 'lucide-react';

export default function ProgressTrackingPage() {
  const [selectedMember, setSelectedMember] = useState('');
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  const { data: membersData } = useGetMembersQuery({ status: 'ACTIVE' });
  const { data: sessionsData, isLoading } = useGetWorkoutSessionsQuery(
    { member: selectedMember },
    { skip: !selectedMember }
  );

  const members = membersData?.data || [];
  const sessions = sessionsData?.data || [];

  const getPersonalBests = () => {
    if (!sessions || sessions.length === 0) return [];
    
    const bests: any[] = [];
    const exerciseMap = new Map();

    sessions.forEach((session: any) => {
      session.exercises?.forEach((ex: any) => {
        const key = typeof ex.exercise === 'object' ? ex.exercise.name : 'Exercise';
        const maxWeight = ex.weight || 0;
        
        if (!exerciseMap.has(key) || maxWeight > exerciseMap.get(key).weight) {
          exerciseMap.set(key, {
            exercise: key,
            weight: maxWeight,
            reps: ex.reps || 0,
            date: session.date,
          });
        }
      });
    });

    return Array.from(exerciseMap.values()).slice(0, 5);
  };

  const getStats = () => {
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter((s: any) => s.status === 'COMPLETED').length;
    const totalDuration = sessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0);
    const avgDuration = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;

    return {
      totalSessions,
      completedSessions,
      avgDuration,
      completionRate: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0,
    };
  };

  const stats = getStats();
  const personalBests = getPersonalBests();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-[#84cc16]" />
            Progress Tracking
          </h1>
          <p className="text-gray-600 mt-1">Monitor workout performance and achievements</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#121214] rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Member *</label>
            <select
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Choose a member</option>
              {members.map((member: any) => (
                <option key={member._id} value={member._id}>
                  {member.firstName} {member.lastName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
            <div className="flex gap-2">
              {(['week', 'month', 'quarter', 'year'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-4 py-2 rounded-lg capitalize ${
                    dateRange === range
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!selectedMember ? (
        <div className="bg-[#121214] rounded-lg shadow p-12 text-center">
          <TrendingUp className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-900">Select a member to view progress</p>
          <p className="text-gray-500">Choose a member from the dropdown above</p>
        </div>
      ) : isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading progress data...</div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <div className="bg-[#121214] rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Total Sessions</span>
                <Calendar className="h-5 w-5 text-[#84cc16]" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalSessions}</p>
            </div>

            <div className="bg-[#121214] rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Completed</span>
                <Dumbbell className="h-5 w-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.completedSessions}</p>
            </div>

            <div className="bg-[#121214] rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Avg Duration</span>
                <Target className="h-5 w-5 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.avgDuration} min</p>
            </div>

            <div className="bg-[#121214] rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Completion Rate</span>
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.completionRate}%</p>
            </div>
          </div>

          {/* Personal Bests */}
          <div className="bg-[#121214] rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Award className="h-6 w-6 text-yellow-500" />
                Personal Bests
              </h2>
            </div>
            <div className="p-6">
              {personalBests.length === 0 ? (
                <p className="text-center text-gray-500 py-4">No personal bests recorded yet</p>
              ) : (
                <div className="space-y-3">
                  {personalBests.map((best: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">{best.exercise}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(best.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-[#84cc16]">{best.weight} kg</p>
                        <p className="text-sm text-gray-600">{best.reps} reps</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Sessions */}
          <div className="bg-[#121214] rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Recent Workout Sessions</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Workout</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exercises</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sessions.slice(0, 10).map((session: any) => (
                    <tr key={session._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(session.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {typeof session.workoutPlan === 'object' ? session.workoutPlan.name : 'Workout'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {session.duration || 0} min
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {session.exercises?.length || 0} exercises
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          session.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          session.status === 'IN_PROGRESS' ? 'bg-[#84cc16]/20 text-[#84cc16]' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {session.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sessions.length === 0 && (
                <div className="text-center py-8 text-gray-500">No workout sessions found</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
