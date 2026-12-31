'use client';

import { useState } from 'react';
import { useGetMembersQuery, useGetTodayWorkoutQuery, useGetWorkoutSessionsQuery, useCompleteWorkoutSessionMutation } from '@/store/features/gym/gymApi';
import { Dumbbell, CheckCircle, Clock, Flame, Calendar, History } from 'lucide-react';

export default function TodayWorkoutPage() {
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [feedback, setFeedback] = useState('');
  const [exerciseUpdates, setExerciseUpdates] = useState<{ [key: number]: any }>({});
  const [viewMode, setViewMode] = useState<'today' | 'history'>('today');

  const { data: membersData } = useGetMembersQuery({ status: 'ACTIVE', limit: 100 });
  const { data: workoutData, isLoading } = useGetTodayWorkoutQuery(selectedMember, {
    skip: !selectedMember || viewMode !== 'today',
  });
  const { data: sessionsData, isLoading: sessionsLoading } = useGetWorkoutSessionsQuery(
    { member: selectedMember },
    { skip: !selectedMember || viewMode !== 'history' }
  );
  const [completeWorkout, { isLoading: isCompleting }] = useCompleteWorkoutSessionMutation();

  const workout = workoutData?.data;
  const sessions = sessionsData?.data || [];
  const members = membersData?.data || [];

  const handleExerciseUpdate = (index: number, field: string, value: any) => {
    setExerciseUpdates((prev) => ({
      ...prev,
      [index]: {
        ...prev[index],
        [field]: value,
      },
    }));
  };

  const handleCompleteWorkout = async () => {
    if (!workout) return;

    // Merge exercise updates
    const updatedExercises = workout.exercises.map((ex, idx) => ({
      ...ex,
      ...exerciseUpdates[idx],
      completed: true,
    }));

    try {
      await completeWorkout({
        id: workout._id,
        data: {
          exercises: updatedExercises,
          memberFeedback: feedback,
          endTime: new Date().toISOString(),
        },
      }).unwrap();
      
      alert('Workout completed successfully!');
      setFeedback('');
      setExerciseUpdates({});
    } catch (error: any) {
      alert('Error completing workout: ' + (error?.data?.message || 'Unknown error'));
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Dumbbell className="w-8 h-8 text-[#84cc16]" />
            Workouts
          </h1>
          <p className="text-gray-600 mt-1">Track today's workout or view history</p>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="bg-[#121214] rounded-lg shadow p-4">
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setViewMode('today')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
              viewMode === 'today'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Dumbbell className="h-5 w-5" />
            Today's Workout
          </button>
          <button
            onClick={() => setViewMode('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
              viewMode === 'history'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <History className="h-5 w-5" />
            Workout History
          </button>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">Select Member</h2>
          <select
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Select member</option>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.fullName} ({member.memberCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TODAY'S WORKOUT VIEW */}
      {viewMode === 'today' && (
        <>
          {isLoading && <div className="text-center py-8 text-gray-500">Loading workout...</div>}

          {!isLoading && selectedMember && !workout && (
            <div className="bg-[#121214] rounded-lg shadow p-12">
              <div className="text-center">
                <Dumbbell className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900">No workout scheduled for today</p>
                <p className="text-gray-500">Create a workout session for this member</p>
              </div>
            </div>
          )}

          {workout && (
            <div className="space-y-6">
              {/* Workout Header */}
              <div className="bg-[#121214] rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{workout.sessionCode}</h2>
                    <p className="text-gray-600 mt-1">
                      {new Date(workout.date).toLocaleDateString()} • Status:{' '}
                      <span
                        className={`px-2 py-1 rounded text-sm font-medium ${
                          workout.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {workout.status}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-4 text-sm text-gray-600">
                    {workout.startTime && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>Start: {new Date(workout.startTime).toLocaleTimeString()}</span>
                      </div>
                    )}
                    {workout.caloriesBurned && (
                      <div className="flex items-center gap-2">
                        <Flame className="h-4 w-4 text-orange-500" />
                        <span>{workout.caloriesBurned} cal</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Exercises */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Dumbbell className="h-5 w-5" />
                  Exercises
                </h2>

                {workout.exercises.map((exercise, index) => {
                  const ex = typeof exercise.exercise === 'object' ? exercise.exercise : null;
                  const updates = exerciseUpdates[index] || {};

                  return (
                    <div key={index} className="bg-[#121214] rounded-lg shadow p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{ex?.name || 'Exercise'}</h3>
                          {ex?.category && <p className="text-sm text-gray-500">{ex.category}</p>}
                        </div>
                        {exercise.completed && (
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            Completed
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Sets</label>
                          <input
                            type="number"
                            value={updates.sets ?? exercise.sets}
                            onChange={(e) => handleExerciseUpdate(index, 'sets', parseInt(e.target.value))}
                            disabled={workout.status === 'COMPLETED'}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Reps</label>
                          <input
                            type="number"
                            value={updates.reps ?? exercise.reps}
                            onChange={(e) => handleExerciseUpdate(index, 'reps', parseInt(e.target.value))}
                            disabled={workout.status === 'COMPLETED'}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100"
                          />
                        </div>
                        {exercise.weight !== undefined && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                            <input
                              type="number"
                              step="0.5"
                              value={updates.weight ?? exercise.weight}
                              onChange={(e) => handleExerciseUpdate(index, 'weight', parseFloat(e.target.value))}
                              disabled={workout.status === 'COMPLETED'}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100"
                            />
                          </div>
                        )}
                        {exercise.duration !== undefined && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                            <input
                              type="number"
                              value={updates.duration ?? exercise.duration}
                              onChange={(e) => handleExerciseUpdate(index, 'duration', parseInt(e.target.value))}
                              disabled={workout.status === 'COMPLETED'}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg disabled:bg-gray-100"
                            />
                          </div>
                        )}
                      </div>

                      {exercise.notes && (
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                          <p className="text-sm text-gray-600">{exercise.notes}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Feedback */}
              {workout.status !== 'COMPLETED' && (
                <div className="bg-[#121214] rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Workout Feedback</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Member Feedback</label>
                      <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="How did the workout feel? Any difficulties?"
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <button
                      onClick={handleCompleteWorkout}
                      disabled={isCompleting}
                      className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                    >
                      {isCompleting ? 'Completing...' : 'Complete Workout'}
                    </button>
                  </div>
                </div>
              )}

              {/* Completed Feedback */}
              {workout.status === 'COMPLETED' && workout.memberFeedback && (
                <div className="bg-[#121214] rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Workout Feedback</h3>
                  <p className="text-gray-700">{workout.memberFeedback}</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* WORKOUT HISTORY VIEW */}
      {viewMode === 'history' && (
        <>
          {!selectedMember ? (
            <div className="bg-[#121214] rounded-lg shadow p-12 text-center">
              <History className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-900">Select a member to view history</p>
            </div>
          ) : sessionsLoading ? (
            <div className="text-center py-8 text-gray-500">Loading workout history...</div>
          ) : (
            <div className="bg-[#121214] rounded-lg shadow">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-900">Workout History</h2>
                <p className="text-gray-600">Total sessions: {sessions.length}</p>
              </div>

              {sessions.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <History className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  No workout sessions found
                </div>
              ) : (
                <div className="divide-y">
                  {sessions.map((session: any) => (
                    <div key={session._id} className="p-6 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{session.sessionCode}</h3>
                          <p className="text-sm text-gray-600">
                            {new Date(session.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              session.status === 'COMPLETED'
                                ? 'bg-green-100 text-green-700'
                                : session.status === 'IN_PROGRESS'
                                ? 'bg-[#84cc16]/20 text-[#84cc16]'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {session.status}
                          </span>
                          {session.duration && (
                            <span className="text-sm text-gray-600 flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {session.duration} min
                            </span>
                          )}
                          {session.caloriesBurned && (
                            <span className="text-sm text-gray-600 flex items-center gap-1">
                              <Flame className="h-4 w-4 text-orange-500" />
                              {session.caloriesBurned} cal
                            </span>
                          )}
                        </div>
                      </div>

                      {session.exercises && session.exercises.length > 0 && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            Exercises ({session.exercises.length})
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {session.exercises.slice(0, 6).map((ex: any, idx: number) => (
                              <div key={idx} className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                                {typeof ex.exercise === 'object' ? ex.exercise.name : 'Exercise'}{' '}
                                - {ex.sets}×{ex.reps}
                              </div>
                            ))}
                            {session.exercises.length > 6 && (
                              <div className="text-xs text-gray-500 px-2 py-1">
                                +{session.exercises.length - 6} more
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {session.memberFeedback && (
                        <div className="mt-3 text-sm text-gray-600 bg-[#84cc16]/10 p-3 rounded">
                          <span className="font-medium">Feedback:</span> {session.memberFeedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
