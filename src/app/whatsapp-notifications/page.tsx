'use client';

import { useState } from 'react';
import {
  MessageSquare,
  Search,
  Filter,
  Eye,
  Clock,
  XCircle,
  Calendar,
  X,
  RefreshCw,
} from 'lucide-react';
import {
  useGetWhatsAppNotificationsQuery,
  useGetWhatsAppNotificationStatsQuery,
  useProcessBirthdayNotificationsMutation,
} from '@/store/features/gym/whatsappNotificationApi';

const NOTIFICATION_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'PAYMENT_PENDING', label: 'Payment Pending' },
  { value: 'PAYMENT_SUCCESS', label: 'Payment Success' },
  { value: 'ATTENDANCE_MARKED', label: 'Attendance Marked' },
  { value: 'BIRTHDAY_WISH', label: 'Birthday Wish' },
  { value: 'TRAINER_ASSIGNED', label: 'Trainer Assigned' },
  { value: 'WORKOUT_PLAN_UPDATED', label: 'Workout Plan Updated' },
  { value: 'MEMBERSHIP_RENEWAL', label: 'Membership Renewal' },
  { value: 'MEMBERSHIP_EXPIRY_REMINDER', label: 'Membership Expiry Reminder' },
  { value: 'MEMBERSHIP_EXPIRED', label: 'Membership Expired' },
  { value: 'WELCOME_MESSAGE', label: 'Welcome Message' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'DEMO_SENT', label: 'Demo Recorded (Not Delivered)' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
];

export default function WhatsAppNotificationsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);

  const { data: statsData } = useGetWhatsAppNotificationStatsQuery();
  const { data: notificationsData, isLoading, refetch } = useGetWhatsAppNotificationsQuery({
    search: searchTerm || undefined,
    type: typeFilter || undefined,
    status: statusFilter || undefined,
    page,
    limit: 20,
  });

  const [processBirthdays, { isLoading: isProcessing }] = useProcessBirthdayNotificationsMutation();

  const stats = statsData?.data || {};
  const notifications = notificationsData?.data || [];
  const meta = notificationsData?.meta;

  const handleProcessBirthdays = async () => {
    try {
      await processBirthdays({}).unwrap();
      alert('Birthday demo records created. No WhatsApp messages were delivered.');
      refetch();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to process birthday notifications');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
      DEMO_SENT: {
        bg: 'bg-slate-500/10',
        text: 'text-slate-400',
        icon: MessageSquare,
      },
      PENDING: {
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        icon: Clock,
      },
      FAILED: {
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        icon: XCircle,
      },
    };

    const config = statusConfig[status] || statusConfig.PENDING;
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.text} border-${config.text.replace('text-', '')}/20`}
      >
        <Icon className="w-3.5 h-3.5" />
        {status === 'DEMO_SENT' ? 'Demo Recorded (Not Delivered)' : status.replace('_', ' ')}
      </span>
    );
  };

  const getTypeLabel = (type: string) => {
    const found = NOTIFICATION_TYPES.find((t) => t.value === type);
    return found ? found.label : type;
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-sm">
              <MessageSquare className="h-5 w-5" />
            </span>
            WhatsApp Notifications
          </h1>
          <p className="erp-page-subtitle">
            Monitor and manage automated WhatsApp notification history (Demo Mode)
          </p>
        </div>
        <button
          onClick={handleProcessBirthdays}
          disabled={isProcessing}
          className="erp-btn-secondary"
        >
          <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
          {isProcessing ? 'Processing...' : 'Process Birthdays'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card border-t-4 border-t-[#84cc16]">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Total Notifications
          </p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
            {stats.total || 0}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-slate-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Demo Records (Not Delivered)
            </p>
            <MessageSquare className="h-4 w-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-400 mt-1 tabular-nums">
            {stats.demoSent || 0}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-amber-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Pending
            </p>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-amber-400 mt-1 tabular-nums">
            {stats.pending || 0}
          </p>
        </div>
        <div className="erp-kpi-card border-t-4 border-t-rose-500">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Failed
            </p>
            <XCircle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="text-2xl font-extrabold text-rose-400 mt-1 tabular-nums">
            {stats.failed || 0}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="erp-card p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by member name or mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="erp-input pl-10"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="erp-select min-w-[200px]"
          >
            {NOTIFICATION_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="erp-select min-w-[150px]"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="erp-table-wrap">
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Notification #</th>
                <th>Member</th>
                <th>Mobile</th>
                <th>Type</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    Loading notifications...
                  </td>
                </tr>
              ) : notifications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    No notifications found.
                  </td>
                </tr>
              ) : (
                notifications.map((notif: any) => (
                  <tr key={notif._id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-[#84cc16] bg-[#84cc16]/10 px-2.5 py-1 rounded-lg">
                        {notif.notificationNumber}
                      </span>
                    </td>
                    <td>
                      <p className="font-semibold text-white">{notif.recipientName}</p>
                      <p className="text-xs text-gray-500">
                        {notif.member?.memberCode || 'N/A'}
                      </p>
                    </td>
                    <td className="text-xs text-gray-300 font-mono">
                      {notif.recipientMobile}
                    </td>
                    <td>
                      <span className="text-xs text-gray-300">
                        {getTypeLabel(notif.type)}
                      </span>
                    </td>
                    <td className="text-xs text-gray-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {new Date(notif.sentAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <span className="text-gray-500">
                        {new Date(notif.sentAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td>{getStatusBadge(notif.status)}</td>
                    <td className="text-right">
                      <button
                        onClick={() => setSelectedNotification(notif)}
                        className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#121214] px-2.5 py-1.5 text-xs font-semibold text-[#84cc16] hover:bg-white/5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta && meta.pages > 1 && (
          <div className="px-5 py-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
            <div>
              Showing <span className="font-bold text-white">{(meta.page - 1) * meta.limit + 1}</span> to{' '}
              <span className="font-bold text-white">{Math.min(meta.page * meta.limit, meta.total)}</span> of{' '}
              <span className="font-bold text-white">{meta.total}</span> notifications
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="erp-btn-secondary px-3 py-1.5 text-xs"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= meta.pages}
                className="erp-btn-secondary px-3 py-1.5 text-xs"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Message Preview Modal */}
      {selectedNotification && (
        <div className="erp-modal-backdrop" onClick={() => setSelectedNotification(null)}>
          <div
            className="erp-modal max-w-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <h2 className="text-lg font-bold text-white">Message Preview</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {selectedNotification.notificationNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedNotification(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">Member</p>
                  <p className="text-white font-semibold">
                    {selectedNotification.recipientName}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Mobile</p>
                  <p className="text-gray-300 font-mono">
                    {selectedNotification.recipientMobile}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Type</p>
                  <p className="text-gray-300">
                    {getTypeLabel(selectedNotification.type)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Status</p>
                  <div className="mt-1">{getStatusBadge(selectedNotification.status)}</div>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500 text-xs">Sent At</p>
                  <p className="text-gray-300">
                    {new Date(selectedNotification.sentAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-gray-500 text-xs mb-2">Message Content</p>
                <div className="rounded-xl bg-[#09090b] border border-white/10 p-4">
                  <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans">
                    {selectedNotification.message}
                  </pre>
                </div>
              </div>

              {selectedNotification.failureReason && (
                <div>
                  <p className="text-rose-400 text-xs mb-2">Failure Reason</p>
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3">
                    <p className="text-sm text-rose-300">
                      {selectedNotification.failureReason}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedNotification(null)}
                className="erp-btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
