import { baseApi } from '@/store/api/baseApi';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// MEMBER
export interface Member {
  _id: string;
  memberCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
  joiningDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  assignedTrainer?: any;
  user?: string;
  emergencyContact?: {
    name?: string;
    phone?: string;
    relationship?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MemberStats {
  totalMembers: number;
  byStatus: Record<string, number>;
}

// MEMBERSHIP PLAN
export interface MembershipPlan {
  _id: string;
  planCode: string;
  planName: string;
  duration: {
    value: number;
    unit: 'DAYS' | 'MONTHS' | 'YEARS';
  };
  price: number;
  registrationFee: number;
  discountEligible?: boolean;
  totalAmount: number;
  description?: string;
  benefits?: string[];
  isActive: boolean;
}

// MEMBERSHIP
export interface Membership {
  _id: string;
  membershipNumber: string;
  member: string | Member;
  plan: string | MembershipPlan;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING' | 'CANCELLED';
  amount: number;
  totalAmount: number;
  isPaid: boolean;
  paidAmount: number;
  balanceAmount: number;
  daysRemaining?: number;
  isExpired?: boolean;
}

export interface MembershipStats {
  totalMemberships: number;
  byStatus: Record<string, number>;
  expiringSoon: number;
}

export interface Attendance {
  _id: string;
  member: string | Member;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  duration?: number;
}

// TRAINER
export interface Trainer {
  _id: string;
  trainerCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  specialization?: string[];
  certifications?: string[];
  experience?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  skillCategories?: string[];
  expertiseLevel?: {
    beginners: boolean;
    intermediate: boolean;
    advanced: boolean;
  };
  preferredTrainingStyle?: string[];
  maxMemberCapacity?: number;
  trainingCategories?: string[];
  currentMemberCount?: number;
}

// TRAINER RECOMMENDATION
export interface TrainerRecommendation {
  trainer: Trainer;
  matchScore: number;
  scoreBreakdown: {
    goalMatch: number;
    experienceMatch: number;
    availabilityMatch: number;
    preferenceMatch: number;
    workloadScore: number;
  };
  weights: {
    goalMatch: number;
    experienceMatch: number;
    availabilityMatch: number;
    preferenceMatch: number;
    workloadScore: number;
  };
  explanation: string[];
  isCurrentTrainer: boolean;
}

export interface TrainerRecommendationResponse {
  member: {
    _id: string;
    memberCode: string;
    fullName: string;
    fitnessProfile?: any;
    currentTrainer?: string;
  };
  recommendations: TrainerRecommendation[];
  totalTrainers: number;
}

// TRAINER ASSIGNMENT
export interface TrainerAssignment {
  _id: string;
  member: string | Member;
  trainer: string | Trainer;
  assignedDate: string;
  unassignedDate?: string;
  isActive: boolean;
  matchingScore?: number;
  matchingDetails?: {
    goalMatch: number;
    experienceMatch: number;
    availabilityMatch: number;
    preferenceMatch: number;
    workloadScore: number;
  };
  assignmentReason: 'SMART_MATCH' | 'MANUAL' | 'MEMBER_REQUEST' | 'REASSIGNMENT';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutPlan {
  _id: string;
  planCode: string;
  planName: string;
  description?: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  member?: string | Member;
  trainer?: string | Trainer;
  duration?: {
    value: number;
    unit: 'DAYS' | 'WEEKS' | 'MONTHS';
  };
  exercises?: Array<{
    exercise: string | Exercise;
    day: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
    sets?: number;
    reps?: string;
    duration?: string;
    rest?: string;
    notes?: string;
    order?: number;
  }>;


  startDate?: string;
  endDate?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED' | 'DRAFT';
  createdAt?: string;
  updatedAt?: string;
}

// WORKOUT TEMPLATE
export interface WorkoutTemplate {
  _id: string;
  templateCode: string;
  name: string;
  description?: string;
  category: 'STRENGTH' | 'CARDIO' | 'FLEXIBILITY' | 'FUNCTIONAL' | 'HIIT' | 'CROSSFIT' | 'BODYBUILDING' | 'POWERLIFTING' | 'WEIGHT_LOSS' | 'MUSCLE_GAIN' | 'ENDURANCE' | 'GENERAL_FITNESS';
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  targetMuscleGroups?: Array<'CHEST' | 'BACK' | 'SHOULDERS' | 'BICEPS' | 'TRICEPS' | 'LEGS' | 'CORE' | 'FULL_BODY' | 'CARDIO'>;
  estimatedDuration: number;
  exercises: Array<{
    exercise: string | Exercise;
    order: number;
    sets?: number;
    reps?: string;
    duration?: string;
    rest?: string;
    targetWeight?: string;
    notes?: string;
    isWarmup?: boolean;
    isCooldown?: boolean;
  }>;
  createdBy: string | Trainer;
  isPublic?: boolean;
  usageCount?: number;
  status: 'ACTIVE' | 'ARCHIVED';
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

// WORKOUT SCHEDULE
export interface WorkoutSchedule {
  _id: string;
  scheduleCode: string;
  member: string | Member;
  trainer?: string | Trainer;
  workoutPlan: string | WorkoutPlan;
  workoutSession?: string;
  scheduledDate: string;
  scheduledTime?: {
    start: string;
    end: string;
  };
  dayOfWeek: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  workoutName: string;
  exercises?: Array<{
    exercise: string | Exercise;
    sets?: number;
    reps?: string;
    duration?: string;
    rest?: string;
    order: number;
  }>;
  status: 'SCHEDULED' | 'COMPLETED' | 'MISSED' | 'REST_DAY' | 'CANCELLED' | 'RESCHEDULED';
  isRestDay?: boolean;
  completionDate?: string;
  missedReason?: string;
  rescheduleReason?: string;
  rescheduledFrom?: string;
  rescheduledTo?: string;
  notes?: string;
  reminderSent?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// PAYMENT
export interface GymPayment {
  _id: string;
  paymentNumber: string;
  member: string | Member;
  membership: string | Membership;
  amount: number;
  paymentDate: string;
  paymentMode: 'CASH' | 'CARD' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'OTHER';
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
}

// EQUIPMENT
export interface Equipment {
  _id: string;
  equipmentCode: string;
  name: string;
  category: 'CARDIO' | 'STRENGTH' | 'FUNCTIONAL' | 'FREE_WEIGHTS' | 'OTHER';
  condition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_REPAIR' | 'OUT_OF_SERVICE';
  isAvailable: boolean;
}

// EXERCISE
export interface Exercise {
  _id: string;
  exerciseCode: string;
  name: string;
  category: 'CARDIO' | 'STRENGTH' | 'FLEXIBILITY' | 'BALANCE' | 'FUNCTIONAL' | 'PLYOMETRIC' | 'CORE' | 'STRETCHING' | 'YOGA' | 'PILATES' | 'CROSSFIT';
  targetMuscles: Array<'CHEST' | 'BACK' | 'SHOULDERS' | 'BICEPS' | 'TRICEPS' | 'FOREARMS' | 'ABS' | 'OBLIQUES' | 'LOWER_BACK' | 'QUADS' | 'HAMSTRINGS' | 'GLUTES' | 'CALVES' | 'FULL_BODY' | 'CARDIO'>;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  instructions: string;
  videoUrl?: string;
  imageUrl?: string;
  requiredEquipment?: Equipment[];
  alternatives?: Exercise[];
  caloriesBurnedPerMin?: number;
  duration?: number;
  sets?: number;
  reps?: string;
  restPeriod?: string;
  tips?: string[];
  warnings?: string[];
  benefits?: string[];
  isActive: boolean;
  createdBy?: Trainer;
  createdAt: string;
  updatedAt: string;
}

export type ExerciseInput = Omit<Partial<Exercise>, 'requiredEquipment'> & {
  requiredEquipment?: string[];
};

export interface ExerciseStats {
  total: number;
  byCategory: Array<{ _id: string; count: number }>;
  byDifficulty: Array<{ _id: string; count: number }>;
}

// WORKOUT SESSION
export interface WorkoutSession {
  _id: string;
  sessionCode: string;
  member: string | Member;
  trainer?: string | Trainer;
  workoutPlan?: string | WorkoutPlan;
  date: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  exercises: Array<{
    exercise: string | Exercise;
    sets: number;
    reps: number;
    weight?: number;
    duration?: number;
    restPeriod?: number;
    completed: boolean;
    notes?: string;
  }>;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
  caloriesBurned?: number;
  memberFeedback?: string;
  trainerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutProgress {
  exercise: string | Exercise;
  progressData: Array<{
    date: string;
    sets: number;
    reps: number;
    weight?: number;
    duration?: number;
  }>;
  personalBest?: {
    maxWeight?: number;
    maxReps?: number;
    longestDuration?: number;
    achievedAt: string;
  };
}
export interface Booking {
  _id: string;
  bookingCode: string;
  member: string | Member;
  trainer: string | Trainer;
  type: 'PT_SESSION' | 'GROUP_CLASS' | 'ASSESSMENT' | 'CONSULTATION';
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  ptPackage?: string;
  notes?: string;
  cancellationReason?: string;
  cancelledBy?: 'MEMBER' | 'TRAINER' | 'ADMIN';
  rescheduleCount: number;
  createdAt: string;
  updatedAt: string;
}

// PT PACKAGE
export interface PTPackage {
  _id: string;
  packageCode: string;
  member: string | Member;
  trainer: string | Trainer;
  packageName: string;
  totalSessions: number;
  completedSessions: number;
  remainingSessions: number;
  price: number;
  startDate: string;
  expiryDate: string;
  status: 'ACTIVE' | 'EXHAUSTED' | 'EXPIRED' | 'CANCELLED';
  sessions: Array<{
    booking?: string | Booking;
    date: string;
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    notes?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

// FITNESS ASSESSMENT
export interface FitnessAssessment {
  _id: string;
  assessmentCode: string;
  member: string | Member;
  trainer: string | Trainer;
  date: string;
  type: 'INITIAL' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  measurements: {
    weight?: number;
    height?: number;
    bmi?: number;
    bodyFatPercentage?: number;
    muscleMass?: number;
    chest?: number;
    waist?: number;
    hips?: number;
    arms?: number;
    thighs?: number;
  };
  fitnessTests: {
    pushUps?: number;
    sitUps?: number;
    plankDuration?: number;
    vo2Max?: number;
    flexibilityScore?: number;
    gripStrength?: number;
  };
  fitnessGoals?: string[];
  currentFitnessLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  healthRisks?: string[];
  recommendations?: string;
  trainerNotes?: string;
  nextAssessmentDate?: string;
  photos?: {
    front?: string;
    side?: string;
    back?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentProgress {
  current: FitnessAssessment;
  previous: FitnessAssessment | null;
  changes: {
    weight?: { old: number; new: number; difference: number; percentageChange: number };
    bmi?: { old: number; new: number; difference: number; percentageChange: number };
    bodyFat?: { old: number; new: number; difference: number; percentageChange: number };
    muscleMass?: { old: number; new: number; difference: number; percentageChange: number };
    chest?: { old: number; new: number; difference: number; percentageChange: number };
    waist?: { old: number; new: number; difference: number; percentageChange: number };
    hips?: { old: number; new: number; difference: number; percentageChange: number };
    arms?: { old: number; new: number; difference: number; percentageChange: number };
    thighs?: { old: number; new: number; difference: number; percentageChange: number };
    pushUps?: { old: number; new: number; difference: number; percentageChange: number };
    sitUps?: { old: number; new: number; difference: number; percentageChange: number };
    plankDuration?: { old: number; new: number; difference: number; percentageChange: number };
    vo2Max?: { old: number; new: number; difference: number; percentageChange: number };
  } | null;
}

// NOTIFICATION
export interface Notification {
  _id: string;
  recipient: string;
  recipientModel: 'Member' | 'Trainer';
  type: 'MEMBERSHIP_EXPIRY' | 'PAYMENT_REMINDER' | 'BOOKING_CONFIRMATION' | 'BOOKING_CANCELLATION' | 'WORKOUT_REMINDER' | 'ASSESSMENT_DUE' | 'TRAINER_ASSIGNMENT' | 'PT_SESSION_REMINDER' | 'PT_PACKAGE_EXPIRY' | 'ANNOUNCEMENT' | 'SYSTEM';
  title: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  isRead: boolean;
  sentAt: string;
  readAt?: string;
  relatedModel?: string;
  relatedId?: string;
  actionUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// INVOICE
export interface Invoice {
  _id: string;
  invoiceNumber: string;
  member: string | Member;
  invoiceDate: string;
  dueDate?: string;
  items: Array<{
    description: string;
    itemType: 'MEMBERSHIP' | 'PT_PACKAGE' | 'ASSESSMENT' | 'OTHER';
    relatedId?: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  discountReason?: string;
  totalAmount: number;
  status: 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  paidDate?: string;
  paidAmount?: number;
  pendingAmount?: number;
  planName?: string;
  paymentMode?: 'CASH' | 'CARD' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'OTHER';
  transactionId?: string;
  notes?: string;
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceStats {
  totalInvoices: number;
  totalRevenue: number;
  pendingRevenue: number;
  byStatus: Array<{ _id: string; count: number; totalAmount: number }>;
}

// ATTENDANCE ANALYTICS
export interface AttendanceStats {
  totalAttendance: number;
  checkInCount: number;
  checkOutCount: number;
  uniqueMembers: number;
  avgDailyAttendance: number;
  attendanceByDate: Array<{ _id: string; count: number }>;
}

export interface PeakHoursData {
  hourlyDistribution: Array<{ hour: number; timeRange: string; count: number }>;
  peakHour: string;
  peakHourCount: number;
}

export interface WeeklyTrends {
  weeklyDistribution: Array<{ dayOfWeek: number; dayName: string; count: number }>;
  busiestDay: string;
  busiestDayCount: number;
}

export const gymApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // MEMBERS
    getMembers: build.query<ApiEnvelope<Member[]>, { 
      search?: string; status?: string; page?: number; limit?: number 
    } | void>({
      query: (params) => ({ url: '/gym/members', params: params || undefined }),
      providesTags: (result) =>
        result?.data
          ? [...result.data.map(({ _id }) => ({ type: 'Member' as const, id: _id })), 'Member']
          : ['Member'],
    }),
    
    getMemberById: build.query<ApiEnvelope<Member>, string>({
      query: (id) => `/gym/members/${id}`,
      providesTags: (result, error, id) => [{ type: 'Member', id }],
    }),
    
    createMember: build.mutation<ApiEnvelope<Member>, Partial<Member>>({
      query: (body) => ({ url: '/gym/members', method: 'POST', body }),
      invalidatesTags: ['Member'],
    }),
    
    updateMember: build.mutation<ApiEnvelope<Member>, { id: string; data: Partial<Member> }>({
      query: ({ id, data }) => ({ url: `/gym/members/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Member', id }, 'Member'],
    }),
    
    deleteMember: build.mutation<ApiEnvelope<{ deleted: boolean }>, string>({
      query: (id) => ({ url: `/gym/members/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Member'],
    }),
    
    getMemberStats: build.query<ApiEnvelope<MemberStats>, void>({
      query: () => '/gym/members/stats',
      providesTags: ['Member'],
    }),

    
    getMembershipPlans: build.query<ApiEnvelope<MembershipPlan[]>, void>({
      query: () => '/gym/plans',
      providesTags: ['MembershipPlan'],
    }),
    
    createMembershipPlan: build.mutation<ApiEnvelope<MembershipPlan>, Partial<MembershipPlan>>({
      query: (body) => ({ url: '/gym/plans', method: 'POST', body }),
      invalidatesTags: ['MembershipPlan'],
    }),

    updateMembershipPlan: build.mutation<ApiEnvelope<MembershipPlan>, { id: string; data: Partial<MembershipPlan> }>({
      query: ({ id, data }) => ({ url: `/gym/plans/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['MembershipPlan'],
    }),

    deleteMembershipPlan: build.mutation<ApiEnvelope<{ deleted: boolean }>, string>({
      query: (id) => ({ url: `/gym/plans/${id}`, method: 'DELETE' }),
      invalidatesTags: ['MembershipPlan'],
    }),

    // MEMBERSHIPS
    getMemberships: build.query<ApiEnvelope<Membership[]>, { status?: string; member?: string } | void>({
      query: (params) => ({ url: '/gym/memberships', params: params || undefined }),
      providesTags: ['Membership'],
    }),
    
    createMembership: build.mutation<ApiEnvelope<Membership>, Partial<Membership>>({
      query: (body) => ({ url: '/gym/memberships', method: 'POST', body }),
      invalidatesTags: ['Membership', 'Member'],
    }),
    
    renewMembership: build.mutation<ApiEnvelope<Membership>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/memberships/${id}/renew`, method: 'PATCH', body: data }),
      invalidatesTags: ['Membership'],
    }),
    
    getMembershipStats: build.query<ApiEnvelope<MembershipStats>, void>({
      query: () => '/gym/memberships/stats',
      providesTags: ['Membership'],
    }),

    // ATTENDANCE
    getAttendances: build.query<ApiEnvelope<Attendance[]>, { entityType?: string; member?: string; trainer?: string; staff?: string; date?: string; fromDate?: string; toDate?: string } | void>({
      query: (params) => ({ url: '/gym/attendance', params: params || undefined }),
      providesTags: ['Attendance'],
    }),
    
    getTodayAttendance: build.query<ApiEnvelope<{ todayCount: number; memberCount?: number; trainerCount?: number; staffCount?: number }>, void>({
      query: () => '/gym/attendance/today',
      providesTags: ['Attendance'],
    }),
    
    checkIn: build.mutation<ApiEnvelope<Attendance>, { entityType?: string; member?: string; trainer?: string; staff?: string; status?: string; notes?: string }>({
      query: (body) => ({ url: '/gym/attendance/check-in', method: 'POST', body }),
      invalidatesTags: ['Attendance', 'Dashboard'],
    }),
    
    checkOut: build.mutation<ApiEnvelope<Attendance>, string>({
      query: (id) => ({ url: `/gym/attendance/${id}/check-out`, method: 'PATCH' }),
      invalidatesTags: ['Attendance', 'Dashboard'],
    }),

    // TRAINERS
    getTrainers: build.query<ApiEnvelope<Trainer[]>, { status?: string } | void>({
      query: (params) => ({ url: '/gym/trainers', params: params || undefined }),
      providesTags: ['Trainer'],
    }),
    
    createTrainer: build.mutation<ApiEnvelope<Trainer>, Partial<Trainer>>({
      query: (body) => ({ url: '/gym/trainers', method: 'POST', body }),
      invalidatesTags: ['Trainer'],
    }),

    // TRAINER MATCHING
    getTrainerRecommendations: build.query<ApiEnvelope<TrainerRecommendationResponse>, string>({
      query: (memberId) => `/gym/trainers/recommend/${memberId}`,
      providesTags: (result, error, memberId) => [{ type: 'Trainer', id: 'RECOMMEND' }],
    }),

    assignTrainerToMember: build.mutation<
      ApiEnvelope<TrainerAssignment>,
      { memberId: string; trainerId: string; reason?: string; notes?: string }
    >({
      query: (body) => ({ url: '/gym/trainers/assign', method: 'POST', body }),
      invalidatesTags: ['Trainer', 'Member'],
    }),

    getAssignmentHistory: build.query<ApiEnvelope<TrainerAssignment[]>, string>({
      query: (memberId) => `/gym/members/${memberId}/assignment-history`,
      providesTags: (result, error, memberId) => [{ type: 'Member', id: memberId }],
    }),

    getTrainerAssignments: build.query<ApiEnvelope<TrainerAssignment[]>, string>({
      query: (trainerId) => `/gym/trainers/${trainerId}/assignments`,
      providesTags: (result, error, trainerId) => [{ type: 'Trainer', id: trainerId }],
    }),

    // WORKOUT PLANS
    getWorkoutPlans: build.query<ApiEnvelope<WorkoutPlan[]>, {
      member?: string;
      trainer?: string;
      status?: string;
      level?: string;
      page?: number;
      limit?: number;
    } | void>({
      query: (params) => ({ url: '/gym/workout-plans', params: params || undefined }),
      providesTags: (result) =>
        result?.data
          ? [...result.data.map(({ _id }) => ({ type: 'WorkoutPlan' as const, id: _id })), 'WorkoutPlan']
          : ['WorkoutPlan'],
    }),
    
    getWorkoutPlanById: build.query<ApiEnvelope<WorkoutPlan>, string>({
      query: (id) => `/gym/workout-plans/${id}`,
      providesTags: (result, error, id) => [{ type: 'WorkoutPlan', id }],
    }),
    
    createWorkoutPlan: build.mutation<ApiEnvelope<WorkoutPlan>, Partial<WorkoutPlan>>({
      query: (body) => ({ url: '/gym/workout-plans', method: 'POST', body }),
      invalidatesTags: ['WorkoutPlan'],
    }),
    
    updateWorkoutPlan: build.mutation<ApiEnvelope<WorkoutPlan>, { id: string; data: Partial<WorkoutPlan> }>({
      query: ({ id, data }) => ({ url: `/gym/workout-plans/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'WorkoutPlan', id }, 'WorkoutPlan'],
    }),
    
    deleteWorkoutPlan: build.mutation<ApiEnvelope<null>, string>({
      query: (id) => ({ url: `/gym/workout-plans/${id}`, method: 'DELETE' }),
      invalidatesTags: ['WorkoutPlan'],
    }),
    
    activateWorkoutPlan: build.mutation<ApiEnvelope<WorkoutPlan>, string>({
      query: (id) => ({ url: `/gym/workout-plans/${id}/activate`, method: 'PATCH' }),
      invalidatesTags: (result, error, id) => [{ type: 'WorkoutPlan', id }, 'WorkoutPlan'],
    }),
    
    completeWorkoutPlan: build.mutation<ApiEnvelope<WorkoutPlan>, string>({
      query: (id) => ({ url: `/gym/workout-plans/${id}/complete`, method: 'PATCH' }),
      invalidatesTags: (result, error, id) => [{ type: 'WorkoutPlan', id }, 'WorkoutPlan'],
    }),
    
    getMemberAssessmentContext: build.query<ApiEnvelope<any>, string>({
      query: (memberId) => `/gym/workout-plans/member/${memberId}/assessment-context`,
    }),
    
    getWorkoutPlanStats: build.query<ApiEnvelope<any>, { member?: string; trainer?: string } | void>({
      query: (params) => ({ url: '/gym/workout-plans/stats', params: params || undefined }),
    }),

    // WORKOUT TEMPLATES
    getWorkoutTemplates: build.query<ApiEnvelope<WorkoutTemplate[]>, {
      category?: string;
      difficulty?: string;
      createdBy?: string;
      status?: string;
      search?: string;
      isPublic?: boolean;
      page?: number;
      limit?: number;
    } | void>({
      query: (params) => ({ url: '/gym/workout-templates', params: params || undefined }),
      providesTags: (result) =>
        result?.data
          ? [...result.data.map(({ _id }) => ({ type: 'WorkoutTemplate' as const, id: _id })), 'WorkoutTemplate']
          : ['WorkoutTemplate'],
    }),
    
    getWorkoutTemplateById: build.query<ApiEnvelope<WorkoutTemplate>, string>({
      query: (id) => `/gym/workout-templates/${id}`,
      providesTags: (result, error, id) => [{ type: 'WorkoutTemplate', id }],
    }),
    
    createWorkoutTemplate: build.mutation<ApiEnvelope<WorkoutTemplate>, Partial<WorkoutTemplate>>({
      query: (body) => ({ url: '/gym/workout-templates', method: 'POST', body }),
      invalidatesTags: ['WorkoutTemplate'],
    }),
    
    updateWorkoutTemplate: build.mutation<ApiEnvelope<WorkoutTemplate>, { id: string; data: Partial<WorkoutTemplate> }>({
      query: ({ id, data }) => ({ url: `/gym/workout-templates/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'WorkoutTemplate', id }, 'WorkoutTemplate'],
    }),
    
    deleteWorkoutTemplate: build.mutation<ApiEnvelope<null>, string>({
      query: (id) => ({ url: `/gym/workout-templates/${id}`, method: 'DELETE' }),
      invalidatesTags: ['WorkoutTemplate'],
    }),
    
    duplicateWorkoutTemplate: build.mutation<ApiEnvelope<WorkoutTemplate>, { id: string; data?: Partial<WorkoutTemplate> }>({
      query: ({ id, data }) => ({ url: `/gym/workout-templates/${id}/duplicate`, method: 'POST', body: data }),
      invalidatesTags: ['WorkoutTemplate'],
    }),
    
    archiveWorkoutTemplate: build.mutation<ApiEnvelope<WorkoutTemplate>, string>({
      query: (id) => ({ url: `/gym/workout-templates/${id}/archive`, method: 'PATCH' }),
      invalidatesTags: (result, error, id) => [{ type: 'WorkoutTemplate', id }, 'WorkoutTemplate'],
    }),
    
    getWorkoutTemplateStats: build.query<ApiEnvelope<any>, { createdBy?: string } | void>({
      query: (params) => ({ url: '/gym/workout-templates/stats', params: params || undefined }),
    }),

    // WORKOUT SCHEDULES
    getWorkoutSchedules: build.query<ApiEnvelope<WorkoutSchedule[]>, {
      member?: string;
      trainer?: string;
      workoutPlan?: string;
      status?: string;
      fromDate?: string;
      toDate?: string;
      page?: number;
      limit?: number;
    } | void>({
      query: (params) => ({ url: '/gym/workout-schedules', params: params || undefined }),
      providesTags: (result) =>
        result?.data
          ? [...result.data.map(({ _id }) => ({ type: 'WorkoutSchedule' as const, id: _id })), 'WorkoutSchedule']
          : ['WorkoutSchedule'],
    }),
    
    getWorkoutScheduleById: build.query<ApiEnvelope<WorkoutSchedule>, string>({
      query: (id) => `/gym/workout-schedules/${id}`,
      providesTags: (result, error, id) => [{ type: 'WorkoutSchedule', id }],
    }),
    
    createWorkoutSchedule: build.mutation<ApiEnvelope<WorkoutSchedule>, Partial<WorkoutSchedule>>({
      query: (body) => ({ url: '/gym/workout-schedules', method: 'POST', body }),
      invalidatesTags: ['WorkoutSchedule'],
    }),
    
    generateWeeklySchedule: build.mutation<ApiEnvelope<WorkoutSchedule[]>, { workoutPlanId: string; startDate: string }>({
      query: (body) => ({ url: '/gym/workout-schedules/generate-weekly', method: 'POST', body }),
      invalidatesTags: ['WorkoutSchedule'],
    }),
    
    updateWorkoutSchedule: build.mutation<ApiEnvelope<WorkoutSchedule>, { id: string; data: Partial<WorkoutSchedule> }>({
      query: ({ id, data }) => ({ url: `/gym/workout-schedules/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'WorkoutSchedule', id }, 'WorkoutSchedule'],
    }),
    
    rescheduleWorkout: build.mutation<ApiEnvelope<WorkoutSchedule>, { id: string; newDate: string; reason: string }>({
      query: ({ id, newDate, reason }) => ({ url: `/gym/workout-schedules/${id}/reschedule`, method: 'PATCH', body: { newDate, reason } }),
      invalidatesTags: ['WorkoutSchedule'],
    }),
    
    markScheduleAsCompleted: build.mutation<ApiEnvelope<WorkoutSchedule>, { id: string; workoutSessionId?: string }>({
      query: ({ id, workoutSessionId }) => ({ url: `/gym/workout-schedules/${id}/complete`, method: 'PATCH', body: { workoutSessionId } }),
      invalidatesTags: (result, error, { id }) => [{ type: 'WorkoutSchedule', id }, 'WorkoutSchedule'],
    }),
    
    markScheduleAsMissed: build.mutation<ApiEnvelope<WorkoutSchedule>, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/gym/workout-schedules/${id}/missed`, method: 'PATCH', body: { reason } }),
      invalidatesTags: (result, error, { id }) => [{ type: 'WorkoutSchedule', id }, 'WorkoutSchedule'],
    }),
    
    deleteWorkoutSchedule: build.mutation<ApiEnvelope<null>, string>({
      query: (id) => ({ url: `/gym/workout-schedules/${id}`, method: 'DELETE' }),
      invalidatesTags: ['WorkoutSchedule'],
    }),
    
    getUpcomingSchedules: build.query<ApiEnvelope<WorkoutSchedule[]>, { memberId: string; days?: number }>({
      query: ({ memberId, days }) => ({ url: `/gym/workout-schedules/member/${memberId}/upcoming`, params: { days } }),
      providesTags: ['WorkoutSchedule'],
    }),
    
    getScheduleStats: build.query<ApiEnvelope<any>, { member?: string; trainer?: string; fromDate?: string; toDate?: string } | void>({
      query: (params) => ({ url: '/gym/workout-schedules/stats', params: params || undefined }),
    }),

    // PAYMENTS
    getPayments: build.query<ApiEnvelope<GymPayment[]>, { member?: string; status?: string; paymentMode?: string } | void>({
      query: (params) => ({ url: '/gym/payments', params: params || undefined }),
      providesTags: ['GymPayment'],
    }),
    
    createPayment: build.mutation<ApiEnvelope<GymPayment>, any>({
      query: (body) => ({ url: '/gym/payments', method: 'POST', body }),
      invalidatesTags: ['GymPayment', 'Membership', 'Invoice', 'Dashboard'],
    }),

    // EQUIPMENT
    getEquipment: build.query<ApiEnvelope<Equipment[]>, void>({
      query: () => '/gym/equipment',
      providesTags: ['Equipment'],
    }),
    
    createEquipment: build.mutation<ApiEnvelope<Equipment>, Partial<Equipment>>({
      query: (body) => ({ url: '/gym/equipment', method: 'POST', body }),
      invalidatesTags: ['Equipment'],
    }),

    // EXERCISES
    getExercises: build.query<ApiEnvelope<Exercise[]>, { 
      search?: string;
      category?: string;
      difficulty?: string;
      targetMuscle?: string;
      equipmentId?: string;
      page?: number;
      limit?: number;
    } | void>({
      query: (params) => ({ url: '/gym/exercises', params: params || undefined }),
      providesTags: (result) =>
        result?.data
          ? [...result.data.map(({ _id }) => ({ type: 'Exercise' as const, id: _id })), 'Exercise']
          : ['Exercise'],
    }),
    
    getExerciseById: build.query<ApiEnvelope<Exercise>, string>({
      query: (id) => `/gym/exercises/${id}`,
      providesTags: (result, error, id) => [{ type: 'Exercise', id }],
    }),
    
    createExercise: build.mutation<ApiEnvelope<Exercise>, ExerciseInput>({
      query: (body) => ({ url: '/gym/exercises', method: 'POST', body }),
      invalidatesTags: ['Exercise'],
    }),
    
    updateExercise: build.mutation<ApiEnvelope<Exercise>, { id: string; data: ExerciseInput }>({
      query: ({ id, data }) => ({ url: `/gym/exercises/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Exercise', id }, 'Exercise'],
    }),
    
    deleteExercise: build.mutation<ApiEnvelope<{ deleted: boolean }>, string>({
      query: (id) => ({ url: `/gym/exercises/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Exercise'],
    }),
    
    getExercisesByCategory: build.query<ApiEnvelope<any[]>, void>({
      query: () => '/gym/exercises/group-by/category',
      providesTags: ['Exercise'],
    }),
    
    getExercisesByMuscle: build.query<ApiEnvelope<any[]>, void>({
      query: () => '/gym/exercises/group-by/muscle',
      providesTags: ['Exercise'],
    }),
    
    getExerciseStats: build.query<ApiEnvelope<ExerciseStats>, void>({
      query: () => '/gym/exercises/stats',
      providesTags: ['Exercise'],
    }),

    // WORKOUT SESSIONS
    createWorkoutSession: build.mutation<ApiEnvelope<WorkoutSession>, Partial<WorkoutSession>>({
      query: (body) => ({ url: '/gym/workout-sessions', method: 'POST', body }),
      invalidatesTags: ['WorkoutSession'],
    }),
    
    getWorkoutSessions: build.query<ApiEnvelope<WorkoutSession[]>, { 
      member?: string; trainer?: string; status?: string; fromDate?: string; toDate?: string;
    } | void>({
      query: (params) => ({ url: '/gym/workout-sessions', params: params || undefined }),
      providesTags: ['WorkoutSession'],
    }),
    
    getTodayWorkout: build.query<ApiEnvelope<WorkoutSession | null>, string>({
      query: (memberId) => `/gym/workout-sessions/member/${memberId}/today`,
      providesTags: ['WorkoutSession'],
    }),
    
    updateWorkoutSession: build.mutation<ApiEnvelope<WorkoutSession>, { id: string; data: Partial<WorkoutSession> }>({
      query: ({ id, data }) => ({ url: `/gym/workout-sessions/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['WorkoutSession'],
    }),
    
    completeWorkoutSession: build.mutation<ApiEnvelope<WorkoutSession>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/workout-sessions/${id}/complete`, method: 'PATCH', body: data }),
      invalidatesTags: ['WorkoutSession'],
    }),
    
    getMemberProgress: build.query<ApiEnvelope<WorkoutProgress[]>, string>({
      query: (memberId) => `/gym/workout-sessions/progress/member/${memberId}`,
      providesTags: ['WorkoutSession'],
    }),
    
    getPersonalBests: build.query<ApiEnvelope<WorkoutProgress[]>, string>({
      query: (memberId) => `/gym/workout-sessions/progress/member/${memberId}/personal-bests`,
      providesTags: ['WorkoutSession'],
    }),
    
    getMemberWorkoutStats: build.query<ApiEnvelope<any>, string>({
      query: (memberId) => `/gym/workout-sessions/stats/member/${memberId}`,
      providesTags: ['WorkoutSession'],
    }),

    // BOOKINGS
    createBooking: build.mutation<ApiEnvelope<Booking>, Partial<Booking>>({
      query: (body) => ({ url: '/gym/bookings', method: 'POST', body }),
      invalidatesTags: ['Booking'],
    }),
    
    getBookings: build.query<ApiEnvelope<Booking[]>, { 
      member?: string; trainer?: string; status?: string; type?: string; fromDate?: string; toDate?: string;
    } | void>({
      query: (params) => ({ url: '/gym/bookings', params: params || undefined }),
      providesTags: ['Booking'],
    }),
    
    getBookingById: build.query<ApiEnvelope<Booking>, string>({
      query: (id) => `/gym/bookings/${id}`,
      providesTags: (result, error, id) => [{ type: 'Booking', id }],
    }),
    
    updateBooking: build.mutation<ApiEnvelope<Booking>, { id: string; data: Partial<Booking> }>({
      query: ({ id, data }) => ({ url: `/gym/bookings/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Booking', id }, 'Booking'],
    }),
    
    cancelBooking: build.mutation<ApiEnvelope<Booking>, { id: string; reason: string; cancelledBy: string }>({
      query: ({ id, ...body }) => ({ url: `/gym/bookings/${id}/cancel`, method: 'PATCH', body }),
      invalidatesTags: ['Booking'],
    }),
    
    completeBooking: build.mutation<ApiEnvelope<Booking>, { id: string; notes?: string }>({
      query: ({ id, notes }) => ({ url: `/gym/bookings/${id}/complete`, method: 'PATCH', body: { notes } }),
      invalidatesTags: ['Booking'],
    }),
    
    markBookingNoShow: build.mutation<ApiEnvelope<Booking>, { id: string; notes?: string }>({
      query: ({ id, notes }) => ({ url: `/gym/bookings/${id}/no-show`, method: 'PATCH', body: { notes } }),
      invalidatesTags: ['Booking'],
    }),
    
    checkAvailability: build.query<ApiEnvelope<{ available: boolean }>, { 
      trainerId: string; date: string; startTime: string; endTime: string;
    }>({
      query: (params) => ({ url: '/gym/bookings/check-availability', params: params || undefined }),
    }),
    
    getTrainerAvailability: build.query<ApiEnvelope<Booking[]>, { trainerId: string; date: string }>({
      query: ({ trainerId, date }) => ({ 
        url: `/gym/bookings/trainer/${trainerId}/availability`, 
        params: { date } 
      }),
      providesTags: ['Booking'],
    }),

    // PT PACKAGES
    createPTPackage: build.mutation<ApiEnvelope<PTPackage>, Partial<PTPackage>>({
      query: (body) => ({ url: '/gym/pt-packages', method: 'POST', body }),
      invalidatesTags: ['PTPackage'],
    }),
    
    getPTPackages: build.query<ApiEnvelope<PTPackage[]>, { 
      member?: string; trainer?: string; status?: string;
    } | void>({
      query: (params) => ({ url: '/gym/pt-packages', params: params || undefined }),
      providesTags: ['PTPackage'],
    }),
    
    getPTPackageById: build.query<ApiEnvelope<PTPackage>, string>({
      query: (id) => `/gym/pt-packages/${id}`,
      providesTags: (result, error, id) => [{ type: 'PTPackage', id }],
    }),
    
    updatePTPackage: build.mutation<ApiEnvelope<PTPackage>, { id: string; data: Partial<PTPackage> }>({
      query: ({ id, data }) => ({ url: `/gym/pt-packages/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'PTPackage', id }, 'PTPackage'],
    }),
    
    addPTSession: build.mutation<ApiEnvelope<PTPackage>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/pt-packages/${id}/sessions`, method: 'POST', body: data }),
      invalidatesTags: ['PTPackage'],
    }),
    
    updatePTSessionStatus: build.mutation<ApiEnvelope<PTPackage>, { 
      packageId: string; sessionIndex: number; status: string;
    }>({
      query: ({ packageId, sessionIndex, status }) => ({ 
        url: `/gym/pt-packages/${packageId}/sessions/${sessionIndex}`, 
        method: 'PATCH', 
        body: { status } 
      }),
      invalidatesTags: ['PTPackage'],
    }),
    
    cancelPTPackage: build.mutation<ApiEnvelope<PTPackage>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/gym/pt-packages/${id}/cancel`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['PTPackage'],
    }),
    
    getExpiringPTPackages: build.query<ApiEnvelope<PTPackage[]>, { days?: number } | void>({
      query: (params) => ({ url: '/gym/pt-packages/expiring', params: params || undefined }),
      providesTags: ['PTPackage'],
    }),
    
    getMemberActivePTPackages: build.query<ApiEnvelope<PTPackage[]>, string>({
      query: (memberId) => `/gym/pt-packages/member/${memberId}/active`,
      providesTags: ['PTPackage'],
    }),

    // FITNESS ASSESSMENTS
    createAssessment: build.mutation<ApiEnvelope<FitnessAssessment>, Partial<FitnessAssessment>>({
      query: (body) => ({ url: '/gym/assessments', method: 'POST', body }),
      invalidatesTags: ['Assessment'],
    }),
    
    getAssessments: build.query<ApiEnvelope<FitnessAssessment[]>, { 
      member?: string; trainer?: string; type?: string; fromDate?: string; toDate?: string;
    } | void>({
      query: (params) => ({ url: '/gym/assessments', params: params || undefined }),
      providesTags: ['Assessment'],
    }),
    
    getAssessmentById: build.query<ApiEnvelope<FitnessAssessment>, string>({
      query: (id) => `/gym/assessments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Assessment', id }],
    }),
    
    updateAssessment: build.mutation<ApiEnvelope<FitnessAssessment>, { id: string; data: Partial<FitnessAssessment> }>({
      query: ({ id, data }) => ({ url: `/gym/assessments/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Assessment', id }, 'Assessment'],
    }),
    
    deleteAssessment: build.mutation<ApiEnvelope<void>, string>({
      query: (id) => ({ url: `/gym/assessments/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Assessment'],
    }),
    
    getMemberAssessmentHistory: build.query<ApiEnvelope<FitnessAssessment[]>, { 
      memberId: string; limit?: number; type?: string;
    }>({
      query: ({ memberId, ...params }) => ({ 
        url: `/gym/assessments/member/${memberId}/history`, 
        params 
      }),
      providesTags: ['Assessment'],
    }),
    
    getMemberAssessmentProgress: build.query<ApiEnvelope<AssessmentProgress>, string>({
      query: (memberId) => `/gym/assessments/member/${memberId}/progress`,
      providesTags: ['Assessment'],
    }),
    
    getUpcomingAssessments: build.query<ApiEnvelope<FitnessAssessment[]>, { days?: number } | void>({
      query: (params) => ({ url: '/gym/assessments/upcoming', params: params || undefined }),
      providesTags: ['Assessment'],
    }),

    // NOTIFICATIONS
    createNotification: build.mutation<ApiEnvelope<Notification>, Partial<Notification>>({
      query: (body) => ({ url: '/gym/notifications', method: 'POST', body }),
      invalidatesTags: ['Notification'],
    }),
    
    getNotifications: build.query<ApiEnvelope<Notification[]>, { 
      recipient?: string; recipientModel?: string; type?: string; isRead?: string; priority?: string;
    } | void>({
      query: (params) => ({ url: '/gym/notifications', params: params || undefined }),
      providesTags: ['Notification'],
    }),
    
    getNotificationById: build.query<ApiEnvelope<Notification>, string>({
      query: (id) => `/gym/notifications/${id}`,
      providesTags: (result, error, id) => [{ type: 'Notification', id }],
    }),
    
    markNotificationAsRead: build.mutation<ApiEnvelope<Notification>, string>({
      query: (id) => ({ url: `/gym/notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notification'],
    }),
    
    markAllNotificationsAsRead: build.mutation<ApiEnvelope<any>, { recipient: string; recipientModel: string }>({
      query: (body) => ({ url: '/gym/notifications/mark-all-read', method: 'PATCH', body }),
      invalidatesTags: ['Notification'],
    }),
    
    deleteNotification: build.mutation<ApiEnvelope<void>, string>({
      query: (id) => ({ url: `/gym/notifications/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Notification'],
    }),
    
    getUnreadNotificationCount: build.query<ApiEnvelope<{ count: number }>, { 
      recipient: string; recipientModel: string;
    }>({
      query: (params) => ({ url: '/gym/notifications/unread-count', params: params || undefined }),
      providesTags: ['Notification'],
    }),

    // INVOICES
    createInvoice: build.mutation<ApiEnvelope<Invoice>, Partial<Invoice>>({
      query: (body) => ({ url: '/gym/invoices', method: 'POST', body }),
      invalidatesTags: ['Invoice'],
    }),
    
    getInvoices: build.query<ApiEnvelope<Invoice[]>, { 
      member?: string; status?: string; fromDate?: string; toDate?: string;
    } | void>({
      query: (params) => ({ url: '/gym/invoices', params: params || undefined }),
      providesTags: ['Invoice'],
    }),
    
    getInvoiceById: build.query<ApiEnvelope<Invoice>, string>({
      query: (id) => `/gym/invoices/${id}`,
      providesTags: (result, error, id) => [{ type: 'Invoice', id }],
    }),
    
    getInvoiceByNumber: build.query<ApiEnvelope<Invoice>, string>({
      query: (invoiceNumber) => `/gym/invoices/number/${invoiceNumber}`,
      providesTags: ['Invoice'],
    }),
    
    updateInvoice: build.mutation<ApiEnvelope<Invoice>, { id: string; data: Partial<Invoice> }>({
      query: ({ id, data }) => ({ url: `/gym/invoices/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Invoice', id }, 'Invoice'],
    }),
    
    markInvoiceAsPaid: build.mutation<ApiEnvelope<Invoice>, { 
      id: string; 
      paidDate?: string; 
      paidAmount?: number; 
      paymentMode: string; 
      transactionId?: string;
    }>({
      query: ({ id, ...body }) => ({ url: `/gym/invoices/${id}/pay`, method: 'PATCH', body }),
      invalidatesTags: ['Invoice', 'GymPayment', 'Membership', 'Dashboard'],
    }),
    
    cancelInvoice: build.mutation<ApiEnvelope<Invoice>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/gym/invoices/${id}/cancel`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['Invoice'],
    }),
    
    sendInvoice: build.mutation<ApiEnvelope<Invoice>, string>({
      query: (id) => ({ url: `/gym/invoices/${id}/send`, method: 'PATCH' }),
      invalidatesTags: ['Invoice'],
    }),
    
    deleteInvoice: build.mutation<ApiEnvelope<void>, string>({
      query: (id) => ({ url: `/gym/invoices/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Invoice'],
    }),
    
    getOverdueInvoices: build.query<ApiEnvelope<Invoice[]>, void>({
      query: () => '/gym/invoices/overdue',
      providesTags: ['Invoice'],
    }),
    
    getMemberInvoices: build.query<ApiEnvelope<Invoice[]>, { memberId: string; status?: string; limit?: number }>({
      query: ({ memberId, ...params }) => ({ url: `/gym/invoices/member/${memberId}`, params }),
      providesTags: ['Invoice'],
    }),
    
    getInvoiceStats: build.query<ApiEnvelope<InvoiceStats>, { fromDate?: string; toDate?: string } | void>({
      query: (params) => ({ url: '/gym/invoices/stats', params: params || undefined }),
      providesTags: ['Invoice'],
    }),

    // ATTENDANCE ANALYTICS
    getAttendanceStats: build.query<ApiEnvelope<AttendanceStats>, { fromDate?: string; toDate?: string } | void>({
      query: (params) => ({ url: '/gym/attendance/analytics/stats', params: params || undefined }),
      providesTags: ['Attendance'],
    }),
    
    getPeakHours: build.query<ApiEnvelope<PeakHoursData>, { fromDate?: string; toDate?: string } | void>({
      query: (params) => ({ url: '/gym/attendance/analytics/peak-hours', params: params || undefined }),
      providesTags: ['Attendance'],
    }),
    
    getWeeklyTrends: build.query<ApiEnvelope<WeeklyTrends>, { fromDate?: string; toDate?: string } | void>({
      query: (params) => ({ url: '/gym/attendance/analytics/weekly-trends', params: params || undefined }),
      providesTags: ['Attendance'],
    }),
    
    getMemberAttendanceReport: build.query<ApiEnvelope<any>, { memberId: string; fromDate?: string; toDate?: string }>({
      query: ({ memberId, ...params }) => ({ 
        url: `/gym/attendance/analytics/member/${memberId}`, 
        params 
      }),
      providesTags: ['Attendance'],
    }),
    
    getAttendanceComparison: build.query<ApiEnvelope<any>, { fromDate: string; toDate: string }>({
      query: (params) => ({ url: '/gym/attendance/analytics/comparison', params: params || undefined }),
      providesTags: ['Attendance'],
    }),
    
    getInactiveMembers: build.query<ApiEnvelope<any[]>, { days?: number } | void>({
      query: (params) => ({ url: '/gym/attendance/analytics/inactive-members', params: params || undefined }),
      providesTags: ['Attendance', 'Member'],
    }),
    
    getMonthlyAttendanceReport: build.query<ApiEnvelope<any>, { year: number; month: number }>({
      query: (params) => ({ url: '/gym/attendance/analytics/monthly-report', params: params || undefined }),
      providesTags: ['Attendance'],
    }),
  }),
});

export const {
  useGetMembersQuery,
  useGetMemberByIdQuery,
  useCreateMemberMutation,
  useUpdateMemberMutation,
  useDeleteMemberMutation,
  useGetMemberStatsQuery,
  
  useGetMembershipPlansQuery,
  useCreateMembershipPlanMutation,
  useUpdateMembershipPlanMutation,
  useDeleteMembershipPlanMutation,
  
  useGetMembershipsQuery,
  useCreateMembershipMutation,
  useRenewMembershipMutation,
  useGetMembershipStatsQuery,
  
  useGetAttendancesQuery,
  useGetTodayAttendanceQuery,
  useCheckInMutation,
  useCheckOutMutation,
  
  useGetTrainersQuery,
  useCreateTrainerMutation,
  useGetTrainerRecommendationsQuery,
  useAssignTrainerToMemberMutation,
  useGetAssignmentHistoryQuery,
  useGetTrainerAssignmentsQuery,
  
  // Workout Plans
  useGetWorkoutPlansQuery,
  useGetWorkoutPlanByIdQuery,
  useCreateWorkoutPlanMutation,
  useUpdateWorkoutPlanMutation,
  useDeleteWorkoutPlanMutation,
  useActivateWorkoutPlanMutation,
  useCompleteWorkoutPlanMutation,
  useGetMemberAssessmentContextQuery,
  useGetWorkoutPlanStatsQuery,
  
  // Workout Templates
  useGetWorkoutTemplatesQuery,
  useGetWorkoutTemplateByIdQuery,
  useCreateWorkoutTemplateMutation,
  useUpdateWorkoutTemplateMutation,
  useDeleteWorkoutTemplateMutation,
  useDuplicateWorkoutTemplateMutation,
  useArchiveWorkoutTemplateMutation,
  useGetWorkoutTemplateStatsQuery,
  
  // Workout Schedules
  useGetWorkoutSchedulesQuery,
  useGetWorkoutScheduleByIdQuery,
  useCreateWorkoutScheduleMutation,
  useGenerateWeeklyScheduleMutation,
  useUpdateWorkoutScheduleMutation,
  useRescheduleWorkoutMutation,
  useMarkScheduleAsCompletedMutation,
  useMarkScheduleAsMissedMutation,
  useDeleteWorkoutScheduleMutation,
  useGetUpcomingSchedulesQuery,
  useGetScheduleStatsQuery,
  
  useGetPaymentsQuery,
  useCreatePaymentMutation,
  
  useGetEquipmentQuery,
  useCreateEquipmentMutation,
  
  useGetExercisesQuery,
  useGetExerciseByIdQuery,
  useCreateExerciseMutation,
  useUpdateExerciseMutation,
  useDeleteExerciseMutation,
  useGetExercisesByCategoryQuery,
  useGetExercisesByMuscleQuery,
  useGetExerciseStatsQuery,
  
  // Workout Sessions
  useCreateWorkoutSessionMutation,
  useGetWorkoutSessionsQuery,
  useGetTodayWorkoutQuery,
  useUpdateWorkoutSessionMutation,
  useCompleteWorkoutSessionMutation,
  useGetMemberProgressQuery,
  useGetPersonalBestsQuery,
  useGetMemberWorkoutStatsQuery,
  
  // Bookings
  useCreateBookingMutation,
  useGetBookingsQuery,
  useGetBookingByIdQuery,
  useUpdateBookingMutation,
  useCancelBookingMutation,
  useCompleteBookingMutation,
  useMarkBookingNoShowMutation,
  useCheckAvailabilityQuery,
  useGetTrainerAvailabilityQuery,
  
  // PT Packages
  useCreatePTPackageMutation,
  useGetPTPackagesQuery,
  useGetPTPackageByIdQuery,
  useUpdatePTPackageMutation,
  useAddPTSessionMutation,
  useUpdatePTSessionStatusMutation,
  useCancelPTPackageMutation,
  useGetExpiringPTPackagesQuery,
  useGetMemberActivePTPackagesQuery,
  
  // Assessments
  useCreateAssessmentMutation,
  useGetAssessmentsQuery,
  useGetAssessmentByIdQuery,
  useUpdateAssessmentMutation,
  useDeleteAssessmentMutation,
  useGetMemberAssessmentHistoryQuery,
  useGetMemberAssessmentProgressQuery,
  useGetUpcomingAssessmentsQuery,
  
  // Notifications
  useCreateNotificationMutation,
  useGetNotificationsQuery,
  useGetNotificationByIdQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
  useGetUnreadNotificationCountQuery,
  
  // Invoices
  useCreateInvoiceMutation,
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useGetInvoiceByNumberQuery,
  useUpdateInvoiceMutation,
  useMarkInvoiceAsPaidMutation,
  useCancelInvoiceMutation,
  useSendInvoiceMutation,
  useDeleteInvoiceMutation,
  useGetOverdueInvoicesQuery,
  useGetMemberInvoicesQuery,
  useGetInvoiceStatsQuery,
  
  // Attendance Analytics
  useGetAttendanceStatsQuery,
  useGetPeakHoursQuery,
  useGetWeeklyTrendsQuery,
  useGetMemberAttendanceReportQuery,
  useGetAttendanceComparisonQuery,
  useGetInactiveMembersQuery,
  useGetMonthlyAttendanceReportQuery,
} = gymApi;
