import { baseApi } from '@/store/api/baseApi';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface HealthData {
  status: string;
  service: string;
  uptimeSeconds: number;
  database: string;
  timestamp: string;
}

export const systemApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getHealth: build.query<ApiEnvelope<HealthData>, void>({
      query: () => '/health',
      providesTags: ['Health'],
    }),
  }),
});

export const { useGetHealthQuery } = systemApi;
