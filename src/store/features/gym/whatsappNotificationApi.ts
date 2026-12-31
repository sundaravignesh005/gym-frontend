import { baseApi } from '@/store/api/baseApi';

export const whatsappNotificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all WhatsApp notifications
    getWhatsAppNotifications: builder.query({
      query: (params) => ({
        url: '/gym/whatsapp-notifications',
        params,
      }),
      providesTags: ['WhatsAppNotification'],
    }),

    // Get notification by ID
    getWhatsAppNotificationById: builder.query({
      query: (id) => `/gym/whatsapp-notifications/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'WhatsAppNotification', id }],
    }),

    // Get notification statistics
    getWhatsAppNotificationStats: builder.query<any, void>({
      query: () => '/gym/whatsapp-notifications/stats',
      providesTags: ['WhatsAppNotification'],
    }),

    // Send welcome message manually
    sendWelcomeMessage: builder.mutation({
      query: (data) => ({
        url: '/gym/whatsapp-notifications/send/welcome',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['WhatsAppNotification'],
    }),

    // Send payment pending message
    sendPaymentPendingMessage: builder.mutation({
      query: (data) => ({
        url: '/gym/whatsapp-notifications/send/payment-pending',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['WhatsAppNotification'],
    }),

    // Send birthday message
    sendBirthdayMessage: builder.mutation({
      query: (data) => ({
        url: '/gym/whatsapp-notifications/send/birthday',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['WhatsAppNotification'],
    }),

    // Process birthday notifications (cron)
    processBirthdayNotifications: builder.mutation({
      query: () => ({
        url: '/gym/whatsapp-notifications/process/birthdays',
        method: 'POST',
      }),
      invalidatesTags: ['WhatsAppNotification'],
    }),
  }),
});

export const {
  useGetWhatsAppNotificationsQuery,
  useGetWhatsAppNotificationByIdQuery,
  useGetWhatsAppNotificationStatsQuery,
  useSendWelcomeMessageMutation,
  useSendPaymentPendingMessageMutation,
  useSendBirthdayMessageMutation,
  useProcessBirthdayNotificationsMutation,
} = whatsappNotificationApi;
