import { baseApi } from '@/store/api/baseApi';
import type { AuthUser, UserRole } from './authSlice';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<
      ApiEnvelope<{ token: string; user: AuthUser; profile: any }>,
      { email: string; password: string }
    >({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    getMe: build.query<ApiEnvelope<{ user: AuthUser; profile: any }>, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    updateOwnProfile: build.mutation<ApiEnvelope<{ user: AuthUser; profile: any }>, any>({
      query: (body) => ({ url: '/auth/profile', method: 'PATCH', body }),
      invalidatesTags: ['Auth'],
    }),
    changePassword: build.mutation<
      ApiEnvelope<{ changed: boolean }>,
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({ url: '/auth/change-password', method: 'PATCH', body }),
    }),
    getUsers: build.query<ApiEnvelope<any[]>, { role?: UserRole | ''; status?: string; search?: string } | void>({
      query: (params) => ({ url: '/auth/users', params: params || undefined }),
      providesTags: ['User'],
    }),
    createUser: build.mutation<ApiEnvelope<{ user: AuthUser; generatedPassword?: string }>, any>({
      query: (body) => ({ url: '/auth/users', method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    updateUser: build.mutation<
      ApiEnvelope<{ user: AuthUser; generatedPassword?: string }>,
      { id: string; data: any }
    >({
      query: ({ id, data }) => ({ url: `/auth/users/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['User'],
    }),
    getAuditLogs: build.query<ApiEnvelope<any[]>, { limit?: number } | void>({
      query: (params) => ({ url: '/auth/audit-logs', params: params || undefined }),
    }),
  }),
});

export const {
  useLoginMutation,
  useGetMeQuery,
  useUpdateOwnProfileMutation,
  useChangePasswordMutation,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useGetAuditLogsQuery,
} = authApi;
