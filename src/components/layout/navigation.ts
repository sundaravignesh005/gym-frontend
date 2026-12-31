import {
  LayoutDashboard,
  Users,
  UserPlus,
  CreditCard,
  Calendar,
  Dumbbell,
  ClipboardList,
  IndianRupee,
  UserCheck,
  RefreshCw,
  Settings,
  FileText,
  BarChart3,
  Bot,
  Briefcase,
  Target,
  Wallet,
  CalendarOff,
  History,
  UserCircle,
  Receipt,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/store/features/auth/authSlice';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'CRM & Leads', href: '/crm', icon: Target },
  { label: 'Members', href: '/members', icon: Users },
  { label: 'Trainers', href: '/trainers', icon: Dumbbell },
  { label: 'Staff Management', href: '/staff', icon: Briefcase },
  { label: 'New Registration', href: '/members/new', icon: UserPlus },
  { label: 'Membership Plans', href: '/plans', icon: CreditCard },
  { label: 'Membership Management', href: '/memberships', icon: ClipboardList },
  { label: 'Attendance', href: '/attendance', icon: UserCheck },
  { label: 'Payments', href: '/payments', icon: IndianRupee },
  { label: 'Invoices & Billing', href: '/invoices', icon: FileText },
  { label: 'WhatsApp Notifications', href: '/whatsapp-notifications', icon: MessageSquare },
  { label: 'Salary Management', href: '/salaries', icon: Wallet },
  { label: 'Reports & Analytics', href: '/reports', icon: BarChart3 },
  { label: 'AI Business Assistant', href: '/ai-assistant', icon: Bot },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export const trainerNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/trainer/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', href: '/profile', icon: UserCircle },
  { label: 'My Members', href: '/trainer/members', icon: Users },
  { label: 'Member Attendance', href: '/trainer/member-attendance', icon: UserCheck },
  { label: 'My Schedule', href: '/trainer/schedule', icon: Calendar },
  { label: 'My Attendance', href: '/trainer/attendance', icon: ClipboardList },
  { label: 'My Salary', href: '/trainer/salary', icon: Wallet },
  { label: 'Session History', href: '/trainer/sessions', icon: History },
];

export const staffNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/staff/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', href: '/profile', icon: UserCircle },
  { label: 'My Attendance', href: '/staff/attendance', icon: UserCheck },
  { label: 'Leave Management', href: '/staff/leaves', icon: CalendarOff },
  { label: 'My Salary', href: '/staff/salary', icon: Wallet },
  { label: 'Payslips', href: '/staff/payslips', icon: Receipt },
];

export const memberNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/member/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', href: '/profile', icon: UserCircle },
  { label: 'My Membership', href: '/member/membership', icon: CreditCard },
  { label: 'My Attendance', href: '/member/attendance', icon: UserCheck },
  { label: 'Payment History', href: '/member/payments', icon: IndianRupee },
  { label: 'My Invoices', href: '/member/invoices', icon: FileText },
  { label: 'Renewal Details', href: '/member/renewals', icon: RefreshCw },
  { label: 'My Trainer', href: '/member/trainer', icon: Dumbbell },
];

export const navItems = adminNavItems;

export function getNavItemsByRole(role?: UserRole | null): NavItem[] {
  switch (role) {
    case 'ADMIN':
      return adminNavItems;
    case 'TRAINER':
      return trainerNavItems;
    case 'STAFF':
      return staffNavItems;
    case 'MEMBER':
      return memberNavItems;
    default:
      return [];
  }
}

export function getRoleHomePath(role?: UserRole | null): string {
  switch (role) {
    case 'ADMIN':
      return '/';
    case 'TRAINER':
      return '/trainer/dashboard';
    case 'STAFF':
      return '/staff/dashboard';
    case 'MEMBER':
      return '/member/dashboard';
    default:
      return '/login';
  }
}
