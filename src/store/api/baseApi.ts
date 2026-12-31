import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_URL } from '@/lib/config';
import type { RootState } from '../store';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      let token = state.auth?.token;
      if (!token && typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem('smarterp_auth');
          if (raw) token = JSON.parse(raw)?.token;
        } catch {
          // ignore
        }
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'Health',
    'Auth',
    'User',
    'Member',
    'MembershipPlan',
    'Membership',
    'Attendance',
    'Trainer',
    'Staff',
    'CrmLead',
    'Leave',
    'Salary',
    'Settings',
    'AiInsight',
    'WorkoutPlan',
    'WorkoutTemplate',
    'WorkoutSchedule',
    'WorkoutSession',
    'Booking',
    'PTPackage',
    'Assessment',
    'Notification',
    'WhatsAppNotification',
    'Invoice',
    'GymPayment',
    'Equipment',
    'Exercise',
    'Dashboard',
  ],
  endpoints: () => ({}),
});
