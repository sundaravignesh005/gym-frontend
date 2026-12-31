'use client';

import { useState } from 'react';
import { 
  useGetAssessmentsQuery, 
  useUpdateAssessmentMutation,
  useGetMembersQuery, 
  useGetTrainersQuery 
} from '@/store/features/gym/gymApi';
import { Clipboard, User, Edit, X, Save } from 'lucide-react';

export default function AssessmentsPage() {
  const { data: assessmentsData, isLoading } = useGetAssessmentsQuery();
  const { data: membersData } = useGetMembersQuery();
  const { data: trainersData } = useGetTrainersQuery();
  const [updateAssessment] = useUpdateAssessmentMutation();
  
  const assessments = assessmentsData?.data || [];
  const members = membersData?.data || [];
  const trainers = trainersData?.data || [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  const handleEdit = (assessment: any) => {
    setEditingId(assessment._id);
    setFormData({
      type: assessment.type || 'INITIAL',
      measurements: {
        weight: assessment.measurements?.weight || '',
        height: assessment.measurements?.height || '',
        bodyFatPercentage: assessment.measurements?.bodyFatPercentage || '',
        muscleMass: assessment.measurements?.muscleMass || '',
        chest: assessment.measurements?.chest || '',
        waist: assessment.measurements?.waist || '',
        hips: assessment.measurements?.hips || '',
        arms: assessment.measurements?.arms || '',
        thighs: assessment.measurements?.thighs || '',
      },
      fitnessTests: {
        pushUps: assessment.fitnessTests?.pushUps || '',
        sitUps: assessment.fitnessTests?.sitUps || '',
        plankDuration: assessment.fitnessTests?.plankDuration || '',
        vo2Max: assessment.fitnessTests?.vo2Max || '',
        flexibilityScore: assessment.fitnessTests?.flexibilityScore || '',
        gripStrength: assessment.fitnessTests?.gripStrength || '',
      },
      fitnessGoals: assessment.fitnessGoals?.join(', ') || '',
      currentFitnessLevel: assessment.currentFitnessLevel || 'BEGINNER',
      healthRisks: assessment.healthRisks?.join(', ') || '',
      recommendations: assessment.recommendations || '',
      trainerNotes: assessment.trainerNotes || '',
    });
  };

  const handleSubmit = async (assessmentId: string) => {
    try {
      const payload = {
        ...formData,
        fitnessGoals: formData.fitnessGoals.split(',').map((g: string) => g.trim()).filter(Boolean),
        healthRisks: formData.healthRisks.split(',').map((r: string) => r.trim()).filter(Boolean),
      };
      
      console.log('Submitting assessment update:', assessmentId, payload);
      await updateAssessment({ id: assessmentId, data: payload }).unwrap();
      alert('Assessment updated! Trainer assigned and PT package created.');
      setEditingId(null);
    } catch (error: any) {
      console.error('Assessment update error:', error);
      alert(error?.data?.message || 'Failed to update assessment');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Clipboard className="w-8 h-8 text-[#84cc16]" />
            Fitness Assessments
          </h1>
          <p className="text-gray-600 mt-1">Track member fitness progress</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading assessments...</div>
      ) : assessments.length === 0 ? (
        <div className="bg-[#121214] rounded-lg shadow p-12">
          <div className="text-center">
            <Clipboard className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-900">No assessments found</p>
            <p className="text-gray-500">Members will get auto-assessments on signup</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {assessments.map((assessment) => {
            const member = typeof assessment.member === 'object' ? assessment.member : null;
            const trainer = typeof assessment.trainer === 'object' ? assessment.trainer : null;
            const isEditing = editingId === assessment._id;

            return (
              <div key={assessment._id} className="bg-[#121214] rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{assessment.assessmentCode}</h3>
                    <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                      <User className="h-3 w-3" />
                      {member?.fullName || 'N/A'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-[#84cc16]/20 text-blue-800">
                      {assessment.type}
                    </span>
                    {!trainer && !isEditing && (
                      <button
                        onClick={() => handleEdit(assessment)}
                        className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1"
                      >
                        <Edit className="h-4 w-4" />
                        Complete
                      </button>
                    )}
                    {isEditing && (
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-1"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {!isEditing ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {assessment.measurements?.weight && (
                        <div>
                          <p className="text-gray-500">Weight</p>
                          <p className="font-semibold text-gray-900">{assessment.measurements.weight} kg</p>
                        </div>
                      )}
                      {assessment.measurements?.bmi && (
                        <div>
                          <p className="text-gray-500">BMI</p>
                          <p className="font-semibold text-gray-900">{assessment.measurements.bmi}</p>
                        </div>
                      )}
                      {assessment.measurements?.bodyFatPercentage && (
                        <div>
                          <p className="text-gray-500">Body Fat</p>
                          <p className="font-semibold text-gray-900">{assessment.measurements.bodyFatPercentage}%</p>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-500">Date</p>
                        <p className="font-semibold text-gray-900">{new Date(assessment.date).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {assessment.trainerNotes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-md">
                        <p className="text-sm text-gray-700">{assessment.trainerNotes}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <form className="space-y-4">
                    {/* Measurements */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Measurements</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <input
                          type="number"
                          placeholder="Weight (kg)"
                          className="border rounded px-3 py-2"
                          value={formData.measurements?.weight}
                          onChange={(e) => setFormData({ ...formData, measurements: { ...formData.measurements, weight: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Height (cm)"
                          className="border rounded px-3 py-2"
                          value={formData.measurements?.height}
                          onChange={(e) => setFormData({ ...formData, measurements: { ...formData.measurements, height: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Body Fat %"
                          className="border rounded px-3 py-2"
                          value={formData.measurements?.bodyFatPercentage}
                          onChange={(e) => setFormData({ ...formData, measurements: { ...formData.measurements, bodyFatPercentage: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Chest (cm)"
                          className="border rounded px-3 py-2"
                          value={formData.measurements?.chest}
                          onChange={(e) => setFormData({ ...formData, measurements: { ...formData.measurements, chest: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Waist (cm)"
                          className="border rounded px-3 py-2"
                          value={formData.measurements?.waist}
                          onChange={(e) => setFormData({ ...formData, measurements: { ...formData.measurements, waist: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Hips (cm)"
                          className="border rounded px-3 py-2"
                          value={formData.measurements?.hips}
                          onChange={(e) => setFormData({ ...formData, measurements: { ...formData.measurements, hips: e.target.value }})}
                        />
                      </div>
                    </div>

                    {/* Fitness Tests */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Fitness Tests</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <input
                          type="number"
                          placeholder="Push-ups"
                          className="border rounded px-3 py-2"
                          value={formData.fitnessTests?.pushUps}
                          onChange={(e) => setFormData({ ...formData, fitnessTests: { ...formData.fitnessTests, pushUps: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Sit-ups"
                          className="border rounded px-3 py-2"
                          value={formData.fitnessTests?.sitUps}
                          onChange={(e) => setFormData({ ...formData, fitnessTests: { ...formData.fitnessTests, sitUps: e.target.value }})}
                        />
                        <input
                          type="number"
                          placeholder="Plank (seconds)"
                          className="border rounded px-3 py-2"
                          value={formData.fitnessTests?.plankDuration}
                          onChange={(e) => setFormData({ ...formData, fitnessTests: { ...formData.fitnessTests, plankDuration: e.target.value }})}
                        />
                      </div>
                    </div>

                    {/* Goals & Level */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fitness Goals (comma-separated)</label>
                        <input
                          type="text"
                          placeholder="e.g., Weight Loss, Muscle Gain"
                          className="w-full border rounded px-3 py-2"
                          value={formData.fitnessGoals}
                          onChange={(e) => setFormData({ ...formData, fitnessGoals: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fitness Level</label>
                        <select
                          className="w-full border rounded px-3 py-2"
                          value={formData.currentFitnessLevel}
                          onChange={(e) => setFormData({ ...formData, currentFitnessLevel: e.target.value })}
                        >
                          <option value="BEGINNER">Beginner</option>
                          <option value="INTERMEDIATE">Intermediate</option>
                          <option value="ADVANCED">Advanced</option>
                        </select>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Trainer Notes</label>
                      <textarea
                        className="w-full border rounded px-3 py-2"
                        rows={3}
                        value={formData.trainerNotes}
                        onChange={(e) => setFormData({ ...formData, trainerNotes: e.target.value })}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSubmit(assessment._id)}
                      className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save & Assign Trainer
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
