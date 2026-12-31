'use client';

import { useState } from 'react';
import {
  useGetExercisesQuery,
  useCreateExerciseMutation,
  useUpdateExerciseMutation,
  useDeleteExerciseMutation,
  useGetEquipmentQuery,
  Exercise,
} from '@/store/features/gym/gymApi';

const CATEGORIES = [
  'CARDIO',
  'STRENGTH',
  'FLEXIBILITY',
  'BALANCE',
  'FUNCTIONAL',
  'PLYOMETRIC',
  'CORE',
  'STRETCHING',
  'YOGA',
  'PILATES',
  'CROSSFIT',
];

const DIFFICULTY_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

const TARGET_MUSCLES = [
  'CHEST',
  'BACK',
  'SHOULDERS',
  'BICEPS',
  'TRICEPS',
  'FOREARMS',
  'ABS',
  'OBLIQUES',
  'LOWER_BACK',
  'QUADS',
  'HAMSTRINGS',
  'GLUTES',
  'CALVES',
  'FULL_BODY',
  'CARDIO',
] as const;

export default function ExercisesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  const { data: exercisesData, isLoading } = useGetExercisesQuery({
    search: searchTerm || undefined,
    category: categoryFilter || undefined,
    difficulty: difficultyFilter || undefined,
    targetMuscle: muscleFilter || undefined,
  });

  const { data: equipmentData } = useGetEquipmentQuery();
  const [createExercise, { isLoading: isCreating }] = useCreateExerciseMutation();
  const [updateExercise, { isLoading: isUpdating }] = useUpdateExerciseMutation();
  const [deleteExercise] = useDeleteExerciseMutation();

  const exercises = exercisesData?.data || [];
  const equipment = equipmentData?.data || [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const targetMuscles = formData.getAll('targetMuscles') as Exercise['targetMuscles'];
    const requiredEquipment = formData.getAll('requiredEquipment') as string[];
    const tips = (formData.get('tips') as string)
      ?.split('\n')
      .filter((t) => t.trim());
    const warnings = (formData.get('warnings') as string)
      ?.split('\n')
      .filter((w) => w.trim());
    const benefits = (formData.get('benefits') as string)
      ?.split('\n')
      .filter((b) => b.trim());

    const exerciseData = {
      name: formData.get('name') as string,
      category: formData.get('category') as Exercise['category'],
      targetMuscles,
      difficulty: formData.get('difficulty') as Exercise['difficulty'],
      instructions: formData.get('instructions') as string,
      videoUrl: formData.get('videoUrl') as string || undefined,
      imageUrl: formData.get('imageUrl') as string || undefined,
      requiredEquipment: requiredEquipment.filter((id) => id),
      caloriesBurnedPerMin: formData.get('caloriesBurnedPerMin')
        ? Number(formData.get('caloriesBurnedPerMin'))
        : undefined,
      duration: formData.get('duration') ? Number(formData.get('duration')) : undefined,
      sets: formData.get('sets') ? Number(formData.get('sets')) : undefined,
      reps: formData.get('reps') as string || undefined,
      restPeriod: formData.get('restPeriod') as string || undefined,
      tips: tips?.length ? tips : undefined,
      warnings: warnings?.length ? warnings : undefined,
      benefits: benefits?.length ? benefits : undefined,
    };

    try {
      if (editingExercise) {
        await updateExercise({ id: editingExercise._id, data: exerciseData }).unwrap();
      } else {
        await createExercise(exerciseData).unwrap();
      }
      setShowModal(false);
      setEditingExercise(null);
    } catch (error) {
      console.error('Failed to save exercise:', error);
    }
  };

  const handleEdit = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this exercise?')) {
      try {
        await deleteExercise(id).unwrap();
      } catch (error) {
        console.error('Failed to delete exercise:', error);
      }
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'BEGINNER':
        return 'bg-green-100 text-green-800';
      case 'INTERMEDIATE':
        return 'bg-yellow-100 text-yellow-800';
      case 'ADVANCED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      CARDIO: 'bg-[#84cc16]/20 text-blue-800',
      STRENGTH: 'bg-purple-100 text-purple-800',
      FLEXIBILITY: 'bg-pink-100 text-pink-800',
      BALANCE: 'bg-indigo-100 text-indigo-800',
      FUNCTIONAL: 'bg-orange-100 text-orange-800',
      CORE: 'bg-teal-100 text-teal-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Exercise Library</h1>
          <p className="text-gray-600 mt-2">
            Browse and manage exercises for workout plans
          </p>
        </div>

        {/* Filters & Search */}
        <div className="bg-[#121214] rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Exercises
              </label>
              <input
                type="text"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Levels</option>
                {DIFFICULTY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            {/* Muscle Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Muscle
              </label>
              <select
                value={muscleFilter}
                onChange={(e) => setMuscleFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Muscles</option>
                {TARGET_MUSCLES.map((muscle) => (
                  <option key={muscle} value={muscle}>
                    {muscle.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('');
                setDifficultyFilter('');
                setMuscleFilter('');
              }}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Clear Filters
            </button>
            <button
              onClick={() => {
                setEditingExercise(null);
                setShowModal(true);
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              + Add Exercise
            </button>
          </div>
        </div>

        {/* Exercise Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading exercises...</p>
          </div>
        ) : exercises.length === 0 ? (
          <div className="bg-[#121214] rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-500 text-lg">No exercises found</p>
            <p className="text-gray-400 text-sm mt-2">
              Try adjusting your filters or add a new exercise
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exercises.map((exercise) => (
              <div
                key={exercise._id}
                className="bg-[#121214] rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-200"
              >
                {/* Exercise Image/Icon */}
                <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-2xl flex items-center justify-center">
                  {exercise.imageUrl ? (
                    <img
                      src={exercise.imageUrl}
                      alt={exercise.name}
                      className="w-full h-full object-cover rounded-t-2xl"
                    />
                  ) : (
                    <div className="text-6xl">💪</div>
                  )}
                </div>

                {/* Exercise Info */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 flex-1">
                      {exercise.name}
                    </h3>
                    <span className="text-xs text-gray-500 ml-2">
                      {exercise.exerciseCode}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(exercise.category)}`}>
                      {exercise.category}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(exercise.difficulty)}`}>
                      {exercise.difficulty}
                    </span>
                  </div>

                  {/* Target Muscles */}
                  {exercise.targetMuscles && exercise.targetMuscles.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">Target Muscles:</p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.targetMuscles.slice(0, 3).map((muscle) => (
                          <span
                            key={muscle}
                            className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                          >
                            {muscle.replace(/_/g, ' ')}
                          </span>
                        ))}
                        {exercise.targetMuscles.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            +{exercise.targetMuscles.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Equipment */}
                  {exercise.requiredEquipment && exercise.requiredEquipment.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">Equipment:</p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.requiredEquipment.slice(0, 2).map((eq: any) => (
                          <span
                            key={eq._id}
                            className="px-2 py-1 bg-[#84cc16]/10 text-[#84cc16] rounded text-xs"
                          >
                            {eq.name}
                          </span>
                        ))}
                        {exercise.requiredEquipment.length > 2 && (
                          <span className="px-2 py-1 bg-[#84cc16]/10 text-[#84cc16] rounded text-xs">
                            +{exercise.requiredEquipment.length - 2}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    {exercise.sets && (
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-500">Sets</p>
                        <p className="text-sm font-semibold text-gray-900">{exercise.sets}</p>
                      </div>
                    )}
                    {exercise.reps && (
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-500">Reps</p>
                        <p className="text-sm font-semibold text-gray-900">{exercise.reps}</p>
                      </div>
                    )}
                    {exercise.caloriesBurnedPerMin && (
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-xs text-gray-500">Cal/min</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {exercise.caloriesBurnedPerMin}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Instructions Preview */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {exercise.instructions}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(exercise)}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(exercise._id)}
                      className="flex-1 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#121214] rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#121214] border-b border-gray-200 px-6 py-4 rounded-t-2xl">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingExercise ? 'Edit Exercise' : 'Add New Exercise'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Exercise Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={editingExercise?.name}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="category"
                    required
                    defaultValue={editingExercise?.category}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty *
                  </label>
                  <select
                    name="difficulty"
                    required
                    defaultValue={editingExercise?.difficulty}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Difficulty</option>
                    {DIFFICULTY_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Calories/Min
                  </label>
                  <input
                    type="number"
                    name="caloriesBurnedPerMin"
                    min="0"
                    step="0.1"
                    defaultValue={editingExercise?.caloriesBurnedPerMin}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Target Muscles */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Muscles
                </label>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                  {TARGET_MUSCLES.map((muscle) => (
                    <label key={muscle} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="targetMuscles"
                        value={muscle}
                        defaultChecked={editingExercise?.targetMuscles?.includes(muscle)}
                        className="rounded border-gray-300 text-[#84cc16] focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        {muscle.replace(/_/g, ' ')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Equipment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Required Equipment
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
                  {equipment.map((eq) => (
                    <label key={eq._id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="requiredEquipment"
                        value={eq._id}
                        defaultChecked={editingExercise?.requiredEquipment?.some(
                          (e: any) => e._id === eq._id
                        )}
                        className="rounded border-gray-300 text-[#84cc16] focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{eq.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instructions *
                </label>
                <textarea
                  name="instructions"
                  required
                  rows={4}
                  defaultValue={editingExercise?.instructions}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Detailed step-by-step instructions..."
                />
              </div>

              {/* Exercise Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sets</label>
                  <input
                    type="number"
                    name="sets"
                    min="1"
                    defaultValue={editingExercise?.sets}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reps</label>
                  <input
                    type="text"
                    name="reps"
                    placeholder="e.g., 10-12"
                    defaultValue={editingExercise?.reps}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (sec)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    min="1"
                    defaultValue={editingExercise?.duration}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rest Period
                  </label>
                  <input
                    type="text"
                    name="restPeriod"
                    placeholder="e.g., 60 sec"
                    defaultValue={editingExercise?.restPeriod}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Media URLs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video URL
                  </label>
                  <input
                    type="url"
                    name="videoUrl"
                    placeholder="https://..."
                    defaultValue={editingExercise?.videoUrl}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL
                  </label>
                  <input
                    type="url"
                    name="imageUrl"
                    placeholder="https://..."
                    defaultValue={editingExercise?.imageUrl}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Tips, Warnings, Benefits */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tips (one per line)
                  </label>
                  <textarea
                    name="tips"
                    rows={3}
                    defaultValue={editingExercise?.tips?.join('\n')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Tip 1&#10;Tip 2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Warnings (one per line)
                  </label>
                  <textarea
                    name="warnings"
                    rows={3}
                    defaultValue={editingExercise?.warnings?.join('\n')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Warning 1&#10;Warning 2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Benefits (one per line)
                  </label>
                  <textarea
                    name="benefits"
                    rows={3}
                    defaultValue={editingExercise?.benefits?.join('\n')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Benefit 1&#10;Benefit 2"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingExercise(null);
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isCreating || isUpdating
                    ? 'Saving...'
                    : editingExercise
                    ? 'Update Exercise'
                    : 'Create Exercise'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
