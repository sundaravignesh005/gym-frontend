import { baseApi } from '@/store/api/baseApi';
import type { ApiEnvelope } from './gymApi';

export const gymExtensionApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // MEMBER REGISTRATION & CREDENTIALS
    registerMember: build.mutation<ApiEnvelope<any>, any>({
      query: (body) => ({ url: '/gym/members/register', method: 'POST', body }),
      invalidatesTags: ['Member', 'Membership', 'Invoice', 'GymPayment', 'CrmLead', 'Dashboard'],
    }),
    createMemberLogin: build.mutation<ApiEnvelope<any>, { id: string; password?: string }>({
      query: ({ id, password }) => ({
        url: `/gym/members/${id}/create-login`,
        method: 'POST',
        body: password ? { password } : {},
      }),
      invalidatesTags: ['Member', 'User'],
    }),

    // TRAINERS ENHANCEMENTS
    updateTrainer: build.mutation<ApiEnvelope<any>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/trainers/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Trainer', 'Auth'],
    }),
    deleteTrainer: build.mutation<ApiEnvelope<any>, string>({
      query: (id) => ({ url: `/gym/trainers/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Trainer', 'User'],
    }),
    createTrainerLogin: build.mutation<ApiEnvelope<any>, { id: string; password?: string }>({
      query: ({ id, password }) => ({
        url: `/gym/trainers/${id}/create-login`,
        method: 'POST',
        body: password ? { password } : {},
      }),
      invalidatesTags: ['Trainer', 'User'],
    }),
    getMyTrainerMembers: build.query<ApiEnvelope<any[]>, void>({
      query: () => '/gym/trainers/me/members',
      providesTags: ['Member'],
    }),
    getMyTrainerSchedule: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/trainers/me/schedule',
      providesTags: ['Booking', 'WorkoutSchedule', 'WorkoutSession'],
    }),
    getMyAssignedTrainer: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/trainers/my-trainer',
      providesTags: ['Trainer'],
    }),

    // STAFF MANAGEMENT
    getStaff: build.query<ApiEnvelope<any[]>, { search?: string; employmentStatus?: string; department?: string } | void>({
      query: (params) => ({ url: '/gym/staff', params: params || undefined }),
      providesTags: ['Staff'],
    }),
    createStaff: build.mutation<ApiEnvelope<any>, any>({
      query: (body) => ({ url: '/gym/staff', method: 'POST', body }),
      invalidatesTags: ['Staff', 'User', 'Dashboard'],
    }),
    updateStaff: build.mutation<ApiEnvelope<any>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/staff/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Staff', 'Auth'],
    }),
    deactivateStaff: build.mutation<ApiEnvelope<any>, string>({
      query: (id) => ({ url: `/gym/staff/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Staff', 'User'],
    }),
    createStaffLogin: build.mutation<ApiEnvelope<any>, { id: string; password?: string }>({
      query: ({ id, password }) => ({
        url: `/gym/staff/${id}/create-login`,
        method: 'POST',
        body: password ? { password } : {},
      }),
      invalidatesTags: ['Staff', 'User'],
    }),

    // CRM & LEADS
    getCrmLeads: build.query<ApiEnvelope<any[]>, { search?: string; stage?: string; source?: string; page?: number; limit?: number } | void>({
      query: (params) => ({ url: '/gym/crm', params: params || undefined }),
      providesTags: ['CrmLead'],
    }),
    getCrmLeadById: build.query<ApiEnvelope<any>, string>({
      query: (id) => `/gym/crm/${id}`,
      providesTags: (r, e, id) => [{ type: 'CrmLead', id }],
    }),
    getCrmStats: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/crm/stats',
      providesTags: ['CrmLead'],
    }),
    createCrmLead: build.mutation<ApiEnvelope<any>, any>({
      query: (body) => ({ url: '/gym/crm', method: 'POST', body }),
      invalidatesTags: ['CrmLead', 'Dashboard'],
    }),
    updateCrmLead: build.mutation<ApiEnvelope<any>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/crm/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['CrmLead', 'Dashboard'],
    }),
    addLeadCommunication: build.mutation<ApiEnvelope<any>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/crm/${id}/communications`, method: 'POST', body: data }),
      invalidatesTags: ['CrmLead'],
    }),
    deleteCrmLead: build.mutation<ApiEnvelope<any>, string>({
      query: (id) => ({ url: `/gym/crm/${id}`, method: 'DELETE' }),
      invalidatesTags: ['CrmLead', 'Dashboard'],
    }),

    // MEMBERSHIPS EXTRA
    freezeMembership: build.mutation<ApiEnvelope<any>, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({ url: `/gym/memberships/${id}/freeze`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['Membership', 'Dashboard'],
    }),
    unfreezeMembership: build.mutation<ApiEnvelope<any>, string>({
      query: (id) => ({ url: `/gym/memberships/${id}/unfreeze`, method: 'PATCH' }),
      invalidatesTags: ['Membership', 'Dashboard'],
    }),
    sendExpiryNotifications: build.mutation<ApiEnvelope<any>, { days?: number } | void>({
      query: (body) => ({ url: '/gym/memberships/send-expiry-notifications', method: 'POST', body: body || {} }),
      invalidatesTags: ['Notification'],
    }),

    // ATTENDANCE MONTHLY SUMMARY
    getMonthlyEmployeeAttendanceSummary: build.query<
      ApiEnvelope<any>,
      { entityType?: string; trainer?: string; staff?: string; month?: number; year?: number } | void
    >({
      query: (params) => ({ url: '/gym/attendance/monthly-summary', params: params || undefined }),
      providesTags: ['Attendance'],
    }),

    // LEAVE REQUESTS
    getLeaves: build.query<ApiEnvelope<any[]>, { status?: string; employeeType?: string } | void>({
      query: (params) => ({ url: '/gym/leaves', params: params || undefined }),
      providesTags: ['Leave'],
    }),
    createLeave: build.mutation<ApiEnvelope<any>, any>({
      query: (body) => ({ url: '/gym/leaves', method: 'POST', body }),
      invalidatesTags: ['Leave', 'Dashboard'],
    }),
    reviewLeave: build.mutation<ApiEnvelope<any>, { id: string; status: 'APPROVED' | 'REJECTED'; reviewNotes?: string }>({
      query: ({ id, ...body }) => ({ url: `/gym/leaves/${id}/review`, method: 'PATCH', body }),
      invalidatesTags: ['Leave', 'Staff', 'Dashboard'],
    }),

    // SALARIES & PAYSLIPS
    getSalaries: build.query<ApiEnvelope<any[]>, { employeeType?: string; month?: number; year?: number; status?: string } | void>({
      query: (params) => ({ url: '/gym/salaries', params: params || undefined }),
      providesTags: ['Salary'],
    }),
    createSalary: build.mutation<ApiEnvelope<any>, any>({
      query: (body) => ({ url: '/gym/salaries', method: 'POST', body }),
      invalidatesTags: ['Salary', 'Dashboard'],
    }),
    processMonthlySalaries: build.mutation<ApiEnvelope<any>, { month: number; year: number; workingDays?: number }>({
      query: (body) => ({ url: '/gym/salaries/process-monthly', method: 'POST', body }),
      invalidatesTags: ['Salary', 'Dashboard'],
    }),
    markSalaryPaid: build.mutation<ApiEnvelope<any>, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/gym/salaries/${id}/pay`, method: 'PATCH', body: data }),
      invalidatesTags: ['Salary', 'Dashboard'],
    }),

    // ROLE DASHBOARDS
    getAdminDashboard: build.query<ApiEnvelope<any>, { branch?: string } | void>({
      query: (params) => ({ url: '/gym/dashboard/admin', params: params || undefined }),
      providesTags: ['Dashboard', 'Member', 'Membership', 'GymPayment', 'CrmLead'],
    }),
    getTrainerDashboard: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/dashboard/trainer',
      providesTags: ['Dashboard', 'Attendance', 'Booking'],
    }),
    getStaffDashboard: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/dashboard/staff',
      providesTags: ['Dashboard', 'Attendance', 'Leave', 'Salary'],
    }),
    getMemberDashboard: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/dashboard/member',
      providesTags: ['Dashboard', 'Membership', 'GymPayment', 'Invoice', 'Attendance'],
    }),

    // AI INSIGHTS
    askAiAssistant: build.mutation<ApiEnvelope<any>, { question: string }>({
      query: (body) => ({ url: '/gym/ai/assistant', method: 'POST', body }),
    }),
    getAiCrmInsights: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/ai/crm-insights',
    }),
    getAiRetentionInsights: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/ai/retention-insights',
    }),
    getAiRevenueInsights: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/ai/revenue-insights',
    }),

    // GYM SETTINGS
    getGymSettings: build.query<ApiEnvelope<any>, void>({
      query: () => '/gym/settings',
      providesTags: ['Settings'],
    }),
    updateGymSettings: build.mutation<ApiEnvelope<any>, any>({
      query: (body) => ({ url: '/gym/settings', method: 'PUT', body }),
      invalidatesTags: ['Settings'],
    }),
  }),
});

export const {
  useRegisterMemberMutation,
  useCreateMemberLoginMutation,
  useUpdateTrainerMutation,
  useDeleteTrainerMutation,
  useCreateTrainerLoginMutation,
  useGetMyTrainerMembersQuery,
  useGetMyTrainerScheduleQuery,
  useGetMyAssignedTrainerQuery,
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeactivateStaffMutation,
  useCreateStaffLoginMutation,
  useGetCrmLeadsQuery,
  useGetCrmLeadByIdQuery,
  useGetCrmStatsQuery,
  useCreateCrmLeadMutation,
  useUpdateCrmLeadMutation,
  useAddLeadCommunicationMutation,
  useDeleteCrmLeadMutation,
  useFreezeMembershipMutation,
  useUnfreezeMembershipMutation,
  useSendExpiryNotificationsMutation,
  useGetMonthlyEmployeeAttendanceSummaryQuery,
  useGetLeavesQuery,
  useCreateLeaveMutation,
  useReviewLeaveMutation,
  useGetSalariesQuery,
  useCreateSalaryMutation,
  useProcessMonthlySalariesMutation,
  useMarkSalaryPaidMutation,
  useGetAdminDashboardQuery,
  useGetTrainerDashboardQuery,
  useGetStaffDashboardQuery,
  useGetMemberDashboardQuery,
  useAskAiAssistantMutation,
  useGetAiCrmInsightsQuery,
  useGetAiRetentionInsightsQuery,
  useGetAiRevenueInsightsQuery,
  useGetGymSettingsQuery,
  useUpdateGymSettingsMutation,
} = gymExtensionApi;
