'use client';

import { useState } from 'react';
import {
  useGetTrainerRecommendationsQuery,
  useAssignTrainerToMemberMutation,
  useGetAssignmentHistoryQuery,
  TrainerRecommendation,
} from '@/store/features/gym/gymApi';
import { Sparkles, TrendingUp, Clock, Target, Zap, CheckCircle, XCircle, History } from 'lucide-react';

interface SmartTrainerMatchingProps {
  memberId: string;
  currentTrainerId?: string;
}

export default function SmartTrainerMatching({ memberId, currentTrainerId }: SmartTrainerMatchingProps) {
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerRecommendation | null>(null);

  const { data: recommendationsData, isLoading, refetch } = useGetTrainerRecommendationsQuery(memberId, {
    skip: !showRecommendations,
  });

  const { data: historyData } = useGetAssignmentHistoryQuery(memberId, {
    skip: !showHistory,
  });

  const [assignTrainer, { isLoading: isAssigning }] = useAssignTrainerToMemberMutation();

  const recommendations = recommendationsData?.data?.recommendations || [];
  const history = historyData?.data || [];

  const handleAssign = async (trainerId: string, reason: string = 'SMART_MATCH') => {
    try {
      await assignTrainer({
        memberId,
        trainerId,
        reason: reason as any,
        notes: selectedTrainer ? `Match score: ${selectedTrainer.matchScore}%` : undefined,
      }).unwrap();
      setShowRecommendations(false);
      setSelectedTrainer(null);
      alert('Trainer assigned successfully!');
    } catch (error) {
      console.error('Failed to assign trainer:', error);
      alert('Failed to assign trainer. Please try again.');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Fair Match';
  };

  return (
    <div className="bg-[#121214] rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Sparkles className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Smart Trainer Matching</h2>
            <p className="text-sm text-gray-600">AI-powered trainer recommendations</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => {
              setShowHistory(!showHistory);
              setShowRecommendations(false);
            }}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            History
          </button>
          <button
            onClick={() => {
              setShowRecommendations(!showRecommendations);
              setShowHistory(false);
              if (!showRecommendations) refetch();
            }}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {showRecommendations ? 'Hide' : 'Find Best Match'}
          </button>
        </div>
      </div>

      {/* Assignment History */}
      {showHistory && (
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Assignment History</h3>
          {history.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No assignment history yet
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((assignment: any) => (
                <div
                  key={assignment._id}
                  className={`p-4 border rounded-lg ${
                    assignment.isActive ? 'border-green-500 bg-green-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {assignment.trainer?.firstName} {assignment.trainer?.lastName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {assignment.trainer?.trainerCode} • {assignment.trainer?.email}
                      </p>
                      <div className="mt-2 flex items-center gap-4 text-sm">
                        <span className="text-gray-600">
                          Assigned: {new Date(assignment.assignedDate).toLocaleDateString()}
                        </span>
                        {assignment.unassignedDate && (
                          <span className="text-gray-600">
                            Unassigned: {new Date(assignment.unassignedDate).toLocaleDateString()}
                          </span>
                        )}
                        {assignment.matchingScore && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(assignment.matchingScore)}`}>
                            {assignment.matchingScore}% Match
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Reason: {assignment.assignmentReason.replace(/_/g, ' ')}
                      </p>
                    </div>
                    {assignment.isActive && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        Current
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recommendations */}
      {showRecommendations && (
        <div>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-purple-600 border-r-transparent"></div>
              <p className="mt-4 text-gray-600">Analyzing trainer compatibility...</p>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No trainers available for matching
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-purple-900">
                  <strong>Smart Matching Algorithm:</strong> Based on fitness goals (35%), experience level (25%), 
                  schedule compatibility (20%), training preferences (15%), and trainer workload (5%)
                </p>
              </div>

              {recommendations.map((rec: TrainerRecommendation, index: number) => (
                <div
                  key={rec.trainer._id}
                  className={`border-2 rounded-xl p-6 transition-all ${
                    rec.isCurrentTrainer
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-purple-300 hover:shadow-md'
                  }`}
                >
                  {/* Rank Badge */}
                  {index === 0 && !rec.isCurrentTrainer && (
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-full text-xs font-bold">
                        🏆 TOP MATCH
                      </span>
                    </div>
                  )}

                  {rec.isCurrentTrainer && (
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Currently Assigned Trainer</span>
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {rec.trainer.fullName}
                        </h3>
                        <span className="text-sm text-gray-500">{rec.trainer.trainerCode}</span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {rec.trainer.email} • {rec.trainer.phone}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-3">
                        {rec.trainer.specialization?.slice(0, 3).map((spec) => (
                          <span
                            key={spec}
                            className="px-2 py-1 bg-[#84cc16]/20 text-blue-800 rounded text-xs font-medium"
                          >
                            {spec}
                          </span>
                        ))}
                        {rec.trainer.experience && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                            {rec.trainer.experience} years exp
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Match Score */}
                    <div className="text-right">
                      <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${getScoreColor(rec.matchScore)}`}>
                        <div>
                          <p className="text-2xl font-bold">{rec.matchScore}</p>
                          <p className="text-xs">Score</p>
                        </div>
                      </div>
                      <p className={`text-xs font-medium mt-2 ${getScoreColor(rec.matchScore).split(' ')[0]}`}>
                        {getScoreLabel(rec.matchScore)}
                      </p>
                    </div>
                  </div>

                  {/* Score Breakdown */}
                  <div className="grid grid-cols-5 gap-3 mb-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Target className="w-5 h-5 text-purple-600" />
                      </div>
                      <p className="text-xs text-gray-600 mb-1">Goals</p>
                      <p className="text-sm font-bold text-gray-900">{Math.round(rec.scoreBreakdown.goalMatch)}%</p>
                      <p className="text-xs text-gray-500">35% weight</p>
                    </div>

                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <TrendingUp className="w-5 h-5 text-[#84cc16]" />
                      </div>
                      <p className="text-xs text-gray-600 mb-1">Experience</p>
                      <p className="text-sm font-bold text-gray-900">{Math.round(rec.scoreBreakdown.experienceMatch)}%</p>
                      <p className="text-xs text-gray-500">25% weight</p>
                    </div>

                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Clock className="w-5 h-5 text-green-600" />
                      </div>
                      <p className="text-xs text-gray-600 mb-1">Schedule</p>
                      <p className="text-sm font-bold text-gray-900">{Math.round(rec.scoreBreakdown.availabilityMatch)}%</p>
                      <p className="text-xs text-gray-500">20% weight</p>
                    </div>

                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Sparkles className="w-5 h-5 text-yellow-600" />
                      </div>
                      <p className="text-xs text-gray-600 mb-1">Style</p>
                      <p className="text-sm font-bold text-gray-900">{Math.round(rec.scoreBreakdown.preferenceMatch)}%</p>
                      <p className="text-xs text-gray-500">15% weight</p>
                    </div>

                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Zap className="w-5 h-5 text-orange-600" />
                      </div>
                      <p className="text-xs text-gray-600 mb-1">Workload</p>
                      <p className="text-sm font-bold text-gray-900">{Math.round(rec.scoreBreakdown.workloadScore)}%</p>
                      <p className="text-xs text-gray-500">5% weight</p>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <p className="text-xs font-semibold text-gray-700 mb-2">Why this match?</p>
                    <ul className="space-y-1">
                      {rec.explanation.map((reason, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="text-purple-600 mt-1">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Workload Info */}
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <span>
                      Current Members: <strong>{rec.trainer.currentMemberCount || 0}</strong> / {rec.trainer.maxMemberCapacity || 20}
                    </span>
                    <span>
                      Capacity: <strong>
                        {Math.round(((rec.trainer.currentMemberCount || 0) / (rec.trainer.maxMemberCapacity || 20)) * 100)}%
                      </strong>
                    </span>
                  </div>

                  {/* Action Button */}
                  {!rec.isCurrentTrainer && (
                    <button
                      onClick={() => {
                        setSelectedTrainer(rec);
                        if (window.confirm(`Assign ${rec.trainer.fullName} as trainer?\n\nMatch Score: ${rec.matchScore}%`)) {
                          handleAssign(rec.trainer._id, 'SMART_MATCH');
                        }
                      }}
                      disabled={isAssigning}
                      className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50"
                    >
                      {isAssigning ? 'Assigning...' : 'Assign This Trainer'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!showRecommendations && !showHistory && (
        <div className="text-center py-12">
          <Sparkles className="w-16 h-16 text-purple-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">
            Click <strong>"Find Best Match"</strong> to get AI-powered trainer recommendations
          </p>
          <p className="text-sm text-gray-500">
            Our algorithm analyzes fitness goals, experience level, availability, and more
          </p>
        </div>
      )}
    </div>
  );
}
