'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useGetWorkoutTemplatesQuery,
  useCreateWorkoutTemplateMutation,
  useUpdateWorkoutTemplateMutation,
  useDeleteWorkoutTemplateMutation,
  useDuplicateWorkoutTemplateMutation,
  useGetExercisesQuery,
  useGetTrainersQuery,
  WorkoutTemplate,
} from '@/store/features/gym/gymApi';
import { Dumbbell, Plus, Edit, Copy, Archive, Trash2, Search, Filter } from 'lucide-react';

export default function WorkoutTemplatesPage() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: templatesData, isLoading } = useGetWorkoutTemplatesQuery({
    category: categoryFilter || undefined,
    difficulty: difficultyFilter || undefined,
    search: searchTerm || undefined,
    status: 'ACTIVE',
  });

  const { data: exercisesData } = useGetExercisesQuery();
  const { data: trainersData } = useGetTrainersQuery();
  const [createTemplate] = useCreateWorkoutTemplateMutation();
  const [updateTemplate] = useUpdateWorkoutTemplateMutation();
  const [deleteTemplate] = useDeleteWorkoutTemplateMutation();
  const [duplicateTemplate] = useDuplicateWorkoutTemplateMutation();

  const templates = templatesData?.data || [];
  const exercises = exercisesData?.data || [];
  const trainers = trainersData?.data || [];

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    category: WorkoutTemplate['category'];
    difficulty: WorkoutTemplate['difficulty'];
    estimatedDuration: number;
    createdBy: string;
    exercises: any[];
  }>({
    name: '',
    description: '',
    category: 'STRENGTH',
    difficulty: 'BEGINNER',
    estimatedDuration: 60,
    createdBy: '',
    exercises: [] as any[],
  });

  const categories = [
    'STRENGTH', 'CARDIO', 'FLEXIBILITY', 'FUNCTIONAL', 'HIIT',
    'CROSSFIT', 'BODYBUILDING', 'POWERLIFTING', 'WEIGHT_LOSS',
    'MUSCLE_GAIN', 'ENDURANCE', 'GENERAL_FITNESS'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await updateTemplate({ id: editingTemplate._id, data: formData }).unwrap();
        alert('Template updated successfully!');
      } else {
        await createTemplate(formData).unwrap();
        alert('Template created successfully!');
      }
      setShowModal(false);
      resetForm();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to save template');
    }
  };

  const handleEdit = (template: any) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      category: template.category,
      difficulty: template.difficulty,
      estimatedDuration: template.estimatedDuration,
      createdBy: typeof template.createdBy === 'object' ? template.createdBy._id : template.createdBy,
      exercises: template.exercises || [],
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this template?')) {
      try {
        await deleteTemplate(id).unwrap();
        alert('Template deleted successfully!');
      } catch (error: any) {
        alert(error?.data?.message || 'Failed to delete template');
      }
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await duplicateTemplate({ id }).unwrap();
      alert('Template duplicated successfully!');
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to duplicate template');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'STRENGTH',
      difficulty: 'BEGINNER',
      estimatedDuration: 60,
      createdBy: '',
      exercises: [],
    });
    setEditingTemplate(null);
  };

  const addExercise = () => {
    setFormData({
      ...formData,
      exercises: [
        ...formData.exercises,
        { exercise: '', order: formData.exercises.length + 1, sets: 3, reps: '10', rest: '60 seconds' },
      ],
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

  const getCategoryColor = (category: string) => {
    const colors: any = {
      STRENGTH: 'bg-[#84cc16]/20 text-[#84cc16]',
      CARDIO: 'bg-red-100 text-red-700',
      FLEXIBILITY: 'bg-green-100 text-green-700',
      HIIT: 'bg-orange-100 text-orange-700',
      FUNCTIONAL: 'bg-purple-100 text-purple-700',
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Dumbbell className="w-8 h-8 text-[#84cc16]" />
            Workout Templates
          </h1>
          <p className="text-gray-600 mt-1">Create reusable workout routines</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Template
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#121214] rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
            ))}
          </select>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading templates...</div>
      ) : templates.length === 0 ? (
        <div className="bg-[#121214] rounded-lg shadow p-12 text-center">
          <Dumbbell className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-900">No templates found</p>
          <p className="text-gray-500">Create your first workout template</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template: any) => (
            <div key={template._id} className="bg-[#121214] rounded-lg shadow hover:shadow-lg transition-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(template.category)}`}>
                  {template.category}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4">{template.description || 'No description'}</p>

              <div className="space-y-2 text-sm text-gray-700 mb-4">
                <div className="flex items-center justify-between">
                  <span>Duration:</span>
                  <span className="font-medium">{template.estimatedDuration} min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Exercises:</span>
                  <span className="font-medium">{template.exercises?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Level:</span>
                  <span className="font-medium">{template.difficulty}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(template)}
                  className="flex-1 bg-[#84cc16]/10 hover:bg-[#84cc16]/20 text-[#84cc16] px-3 py-2 rounded-lg flex items-center justify-center gap-1 text-sm"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDuplicate(template._id)}
                  className="flex-1 bg-green-50 hover:bg-green-100 text-green-600 px-3 py-2 rounded-lg flex items-center justify-center gap-1 text-sm"
                >
                  <Copy className="h-4 w-4" />
                  Duplicate
                </button>
                <button
                  onClick={() => handleDelete(template._id)}
                  className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg flex items-center justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#121214] rounded-lg shadow-xl w-full max-w-3xl my-8">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">{editingTemplate ? 'Edit' : 'Create'} Template</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Template Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="e.g., Upper Body Strength"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes) *</label>
                    <input
                      type="number"
                      required
                      value={formData.estimatedDuration}
                      onChange={(e) => setFormData({ ...formData, estimatedDuration: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as WorkoutTemplate['category'] })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty *</label>
                    <select
                      required
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as WorkoutTemplate['difficulty'] })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Created By *</label>
                    <select
                      required
                      value={formData.createdBy}
                      onChange={(e) => setFormData({ ...formData, createdBy: e.target.value })}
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

                {/* Exercises */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">Exercises</label>
                    <button
                      type="button"
                      onClick={addExercise}
                      className="text-[#84cc16] hover:text-[#84cc16] text-sm flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Exercise
                    </button>
                  </div>

                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {formData.exercises.map((ex: any, idx: number) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                        <div className="grid grid-cols-5 gap-2">
                          <select
                            value={ex.exercise}
                            onChange={(e) => updateExercise(idx, 'exercise', e.target.value)}
                            className="col-span-2 px-2 py-1 border border-gray-300 rounded text-sm"
                          >
                            <option value="">Select Exercise</option>
                            {exercises.map((exercise: any) => (
                              <option key={exercise._id} value={exercise._id}>{exercise.name}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Sets"
                            value={ex.sets}
                            onChange={(e) => updateExercise(idx, 'sets', Number(e.target.value))}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Reps"
                            value={ex.reps}
                            onChange={(e) => updateExercise(idx, 'reps', e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => removeExercise(idx)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 rounded"
                          >
                            <Trash2 className="h-4 w-4 mx-auto" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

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
                    {editingTemplate ? 'Update' : 'Create'} Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
