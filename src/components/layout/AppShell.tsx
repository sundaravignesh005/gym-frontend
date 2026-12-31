'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Breadcrumbs from './Breadcrumbs';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hydrateAuth, UserRole } from '@/store/features/auth/authSlice';
import { getRoleHomePath } from './navigation';

function isRouteAllowedForRole(pathname: string, role: UserRole): boolean {
  if (pathname === '/profile' || pathname === '/notifications') return true;

  if (role === 'ADMIN') {
    return !pathname.startsWith('/trainer/') && !pathname.startsWith('/staff/') && !pathname.startsWith('/member/');
  }
  if (role === 'TRAINER') {
    return pathname.startsWith('/trainer');
  }
  if (role === 'STAFF') {
    return pathname.startsWith('/staff');
  }
  if (role === 'MEMBER') {
    return pathname.startsWith('/member');
  }
  return false;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { token, user, hydrated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (!hydrated) {
      dispatch(hydrateAuth());
    }
  }, [dispatch, hydrated]);

  const isLoginPage = pathname === '/login';

  useEffect(() => {
    if (!hydrated) return;

    if (!token || !user) {
      if (!isLoginPage) {
        router.replace('/login');
      }
      return;
    }

    if (isLoginPage) {
      router.replace(getRoleHomePath(user.role));
      return;
    }

    if (!isRouteAllowedForRole(pathname, user.role)) {
      router.replace(getRoleHomePath(user.role));
    }
  }, [hydrated, token, user, isLoginPage, pathname, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!hydrated || !token || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-[#84cc16] border-r-transparent" />
          <p className="mt-4 text-sm font-medium text-gray-300">Loading SmartERP Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-7 bg-[#0a0a0a]">
          <div className="mb-5">
            <Breadcrumbs />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
