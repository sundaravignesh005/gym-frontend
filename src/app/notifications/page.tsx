'use client';

import { useState } from 'react';
import { useGetNotificationsQuery, useMarkNotificationAsReadMutation } from '@/store/features/gym/gymApi';
import { Bell, CheckCircle, AlertCircle } from 'lucide-react';

export default function NotificationsPage() {
  const [filterIsRead, setFilterIsRead] = useState<string>('');
  const { data: notificationsData, isLoading } = useGetNotificationsQuery({ isRead: filterIsRead });
  const [markAsRead] = useMarkNotificationAsReadMutation();

  const notifications = notificationsData?.data || [];

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id).unwrap();
    } catch (error: any) {
      alert('Error: ' + (error?.data?.message || 'Unknown error'));
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'MEDIUM':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-[#84cc16]/10 text-[#84cc16] border-blue-200';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
              <Bell className="w-5 h-5" />
            </span>
            Notifications Center
          </h1>
          <p className="erp-page-subtitle">Stay updated with membership expiry reminders and operational alerts</p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 gap-1">
          {[
            { value: '', label: 'All' },
            { value: 'false', label: 'Unread' },
            { value: 'true', label: 'Read' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterIsRead(opt.value)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterIsRead === opt.value
                  ? 'bg-[#121214] text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="erp-card p-12 text-center text-gray-500">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="erp-card p-12 text-center">
          <Bell className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-semibold text-white">All caught up</p>
          <p className="text-sm text-gray-500 mt-1">No notifications match the selected filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification: any) => (
            <div
              key={notification._id}
              className={`erp-card p-5 transition ${
                notification.isRead ? 'opacity-70' : 'border-l-4 border-l-blue-600'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3.5 flex-1">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      notification.priority === 'HIGH'
                        ? 'bg-rose-50 text-rose-600'
                        : notification.priority === 'MEDIUM'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-[#84cc16]/10 text-[#84cc16]'
                    }`}
                  >
                    {notification.priority === 'HIGH' ? (
                      <AlertCircle className="h-5 w-5" />
                    ) : (
                      <Bell className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-white">{notification.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{notification.message}</p>
                    <div className="flex flex-wrap items-center gap-2.5 mt-3 text-xs text-gray-500">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-semibold border ${getPriorityBadge(
                          notification.priority
                        )}`}
                      >
                        {notification.priority}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full font-medium bg-white/5 text-gray-300">
                        {notification.type.replace(/_/g, ' ')}
                      </span>
                      <span>{new Date(notification.sentAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {!notification.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(notification._id)}
                    className="erp-btn-secondary py-1.5 px-3 text-xs shrink-0"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
