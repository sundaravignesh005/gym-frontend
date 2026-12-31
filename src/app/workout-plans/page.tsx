'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useGetWorkoutPlansQuery,
  useCreateWorkoutPlanMutation,
  useActivateWorkoutPlanMutation,
  useGetMembersQuery,
  useGetTrainersQuery,
  useGetWorkoutTemplatesQuery,
  useGetExercisesQuery,
  WorkoutPlan,
} from '@/store/features/gym/gymApi';
import { Dumbbell, Plus, Calendar, User, TrendingUp, Edit, CheckCircle } from 'lucide-react';

type WorkoutDay = NonNullable<WorkoutPlan['exercises']>[number]['day'];

export default function WorkoutPlansPage() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [planType, setPlanType] = useState<'custom' | 'template'>('custom');
  const [selectedMember, setSelectedMember] = useState('');
  
  const { data: plansData, isLoading } = useGetWorkoutPlansQuery({});
  const { data: membersData } = useGetMembersQuery({ status: 'ACTIVE' });
  const { data: trainersData } = useGetTrainersQuery({ status: 'ACTIVE' });
  const { data: templatesData } = useGetWorkoutTemplatesQuery({});
  const { data: exercisesData } = useGetExercisesQuery({});
  
  const [createPlan] = useCreateWorkoutPlanMutation();
  const [activatePlan] = useActivateWorkoutPlanMutation();

  const plans = plansData?.data || [];
  const members = membersData?.data || [];
  const trainers = trainersData?.data || [];
  const templates = templatesData?.data || [];
  const exercises = exercisesData?.data || [];

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    member: '',
    assignedBy: '',
    level: 'BEGINNER' as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED',
    source: 'custom',
    template: '',
    exercises: [] as Array<{ exercise: string; day: WorkoutDay; sets: number; reps: string; rest: string }>,
    duration: { value: 4, unit: 'WEEKS' as 'DAYS' | 'WEEKS' | 'MONTHS' },
    frequency: 'WEEKLY',
    status: 'ACTIVE',
  });

  const categories = ['CHEST', 'BACK', 'LEGS', 'SHOULDERS', 'ARMS', 'CARDIO', 'FULL_BODY'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Transform data to match backend schema
      const payload = {
        planName: formData.name,
        description: formData.description,
        member: formData.member,
        trainer: formData.assignedBy,
        level: formData.level,
        duration: formData.duration,
        exercises: formData.exercises,
        status: formData.status as WorkoutPlan['status'],
      };
      
      await createPlan(payload).unwrap();
      alert('Workout plan created successfully!');
      setShowModal(false);
      resetForm();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to create workout plan');
    }
  };

  const handleActivate = async (planId: string) => {
    if (!confirm('Activate this workout plan?')) return;
    try {
      await activatePlan(planId).unwrap();
      alert('Plan activated!');
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to activate plan');
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t: any) => t._id === templateId);
    if (template) {
      setFormData({
        ...formData,
        template: templateId,
        name: template.name,
        description: template.description || '',
        exercises: template.exercises.map((ex: any) => ({
          exercise: typeof ex.exercise === 'object' ? ex.exercise._id : ex.exercise,
          day: 'MONDAY' as const,
          sets: ex.sets,
          reps: ex.reps,
          rest: ex.restTime,
        })),
      });
    }
  };

  const addExercise = () => {
    setFormData({
      ...formData,
      exercises: [...formData.exercises, { exercise: '', day: 'MONDAY', sets: 3, reps: '10', rest: '60 sec' }],
    });
  };

  const removeExercise = (index: number) => {
    setFormData({
      ...formData,
      exercises: formData.exercises.filter((_, i) => i !== index),
    });
  };

  const updateExercise = (index: number, field: string, value: any) => {
    const updated = [...formData.exercises];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, exercises: updated });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      member: '',
      assignedBy: '',
      level: 'BEGINNER',
      source: 'custom',
      template: '',
      exercises: [],
      duration: { value: 4, unit: 'WEEKS' },
      frequency: 'WEEKLY',
      status: 'ACTIVE',
    });
    setPlanType('custom');
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      ACTIVE: 'bg-green-100 text-green-700',
      INACTIVE: 'bg-gray-100 text-gray-700',
      COMPLETED: 'bg-[#84cc16]/20 text-[#84cc16]',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Dumbbell className="w-8 h-8 text-[#84cc16]" />
            Workout Plans
          </h1>
          <p className="text-gray-600 mt-1">Assign workout plans to members using templates or custom exercises</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Plan
        </button>
      </div>

      {/* Filter */}
      <div className="bg-[#121214] rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Member</label>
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
        </div>
      </div>

      {/* Plans Grid */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading workout plans...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans
            .filter((plan: any) => !selectedMember || (typeof plan.member === 'object' ? plan.member._id : plan.member) === selectedMember)
            .map((plan: any) => (
            <div
              key={plan._id}
              className="bg-[#121214] rounded-lg shadow hover:shadow-lg transition-shadow p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(plan.status)}`}>
                  {plan.status}
                </span>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {typeof plan.member === 'object' 
                    ? `${plan.member.firstName} ${plan.member.lastName}`
                    : 'Unknown Member'}
                </div>
                <div className="flex items-center gap-2">
                  <Dumbbell className="h-4 w-4" />
                  {plan.exercises?.length || 0} Exercises
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {typeof plan.duration === 'object' ? `${plan.duration.value} ${plan.duration.unit}` : `${plan.duration} weeks`} • {plan.frequency}
                </div>
                {plan.source === 'template' && (
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    From Template
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 flex gap-2">
                {plan.status !== 'ACTIVE' && (
                  <button
                    onClick={() => handleActivate(plan._id)}
                    className="flex-1 text-green-600 hover:text-green-700 text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Activate
                  </button>
                )}
                <button className="flex-1 text-[#84cc16] hover:text-[#84cc16] text-sm font-medium">
                  View Details →
                </button>
              </div>
            </div>
          ))}
          {plans.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              No workout plans found. Create one to get started!
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#121214] rounded-lg shadow-xl w-full max-w-2xl p-6 my-8">
            <h2 className="text-2xl font-bold mb-4">Create Workout Plan</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Plan Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Plan Source</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => { setPlanType('custom'); setFormData({ ...formData, source: 'custom', template: '' }); }}
                    className={`flex-1 py-2 px-4 rounded-lg border-2 ${
                      planType === 'custom'
                        ? 'border-blue-600 bg-[#84cc16]/10 text-[#84cc16]'
                        : 'border-gray-300 bg-[#121214] text-gray-700'
                    }`}
                  >
                    Custom Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPlanType('template'); setFormData({ ...formData, source: 'template' }); }}
                    className={`flex-1 py-2 px-4 rounded-lg border-2 ${
                      planType === 'template'
                        ? 'border-blue-600 bg-[#84cc16]/10 text-[#84cc16]'
                        : 'border-gray-300 bg-[#121214] text-gray-700'
                    }`}
                  >
                    From Template
                  </button>
                </div>
              </div>

              {/* Template Selection (if template mode) */}
              {planType === 'template' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Template *</label>
                  <select
                    required
                    value={formData.template}
                    onChange={(e) => handleTemplateSelect(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Choose a template</option>
                    {templates.map((template: any) => (
                      <option key={template._id} value={template._id}>
                        {template.name} - {template.category} ({template.exercises?.length || 0} exercises)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Plan Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Upper Body Strength"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Level *</label>
                  <select
                    required
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assigned By</label>
                  <select
                    value={formData.assignedBy}
                    onChange={(e) => setFormData({ ...formData, assignedBy: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Select Trainer</option>
                    {trainers.map((trainer: any) => (
                      <option key={trainer._id} value={trainer._id}>
                        {trainer.firstName} {trainer.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Plan description..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration *</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.duration.value}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        duration: { ...formData.duration, value: parseInt(e.target.value) } 
                      })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <select
                      value={formData.duration.unit}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        duration: { ...formData.duration, unit: e.target.value as any } 
                      })}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="DAYS">Days</option>
                      <option value="WEEKS">Weeks</option>
                      <option value="MONTHS">Months</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency *</label>
                  <select
                    required
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
              </div>

              {/* Exercises (custom mode) */}
              {planType === 'custom' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">Exercises</label>
                    <button
                      type="button"
                      onClick={addExercise}
                      className="text-[#84cc16] hover:text-[#84cc16] text-sm font-medium flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Exercise
                    </button>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {formData.exercises.map((ex, idx) => (
                      <div key={idx} className="grid grid-cols-13 gap-2 items-center bg-gray-50 p-2 rounded">
                        <select
                          value={ex.exercise}
                          onChange={(e) => updateExercise(idx, 'exercise', e.target.value)}
                          className="col-span-4 px-2 py-1 border border-gray-300 rounded text-sm"
                        >
                          <option value="">Select Exercise</option>
                          {exercises.map((exercise: any) => (
                            <option key={exercise._id} value={exercise._id}>
                              {exercise.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={ex.day}
                          onChange={(e) => updateExercise(idx, 'day', e.target.value)}
                          className="col-span-2 px-2 py-1 border border-gray-300 rounded text-sm"
                        >
                          <option value="MONDAY">Mon</option>
                          <option value="TUESDAY">Tue</option>
                          <option value="WEDNESDAY">Wed</option>
                          <option value="THURSDAY">Thu</option>
                          <option value="FRIDAY">Fri</option>
                          <option value="SATURDAY">Sat</option>
                          <option value="SUNDAY">Sun</option>
                        </select>
                        <input
                          type="number"
                          placeholder="Sets"
                          value={ex.sets}
                          onChange={(e) => updateExercise(idx, 'sets', parseInt(e.target.value))}
                          className="col-span-2 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Reps"
                          value={ex.reps}
                          onChange={(e) => updateExercise(idx, 'reps', e.target.value)}
                          className="col-span-2 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Rest"
                          value={ex.rest}
                          onChange={(e) => updateExercise(idx, 'rest', e.target.value)}
                          className="col-span-2 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeExercise(idx)}
                          className="col-span-1 text-red-600 hover:text-red-700 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {formData.exercises.length === 0 && (
                      <p className="text-center text-gray-500 text-sm py-4">No exercises added yet</p>
                    )}
                  </div>
                </div>
              )}

              {/* Template exercises (readonly) */}
              {planType === 'template' && formData.exercises.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Exercises ({formData.exercises.length})
                  </label>
                  <div className="max-h-40 overflow-y-auto bg-gray-50 p-3 rounded">
                    <div className="space-y-1 text-sm text-gray-600">
                      {formData.exercises.map((ex, idx) => (
                        <div key={idx}>
                          Exercise {idx + 1}: {ex.sets} sets × {ex.reps} reps (rest: {ex.rest})
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
