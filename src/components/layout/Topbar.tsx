// 'use client';

// import { useState } from 'react';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';
// import { Menu, Search, Bell, LogOut, UserCircle, ChevronDown, Building2 } from 'lucide-react';
// import { useAppDispatch, useAppSelector } from '@/store/hooks';
// import { toggleSidebar } from '@/store/features/ui/uiSlice';
// import { logout } from '@/store/features/auth/authSlice';
// import { baseApi } from '@/store/api/baseApi';
// import { useGetGymSettingsQuery } from '@/store/features/gym/gymExtensionApi';

// export default function Topbar() {
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const user = useAppSelector((s) => s.auth.user);
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');

//   const { data: settingsData } = useGetGymSettingsQuery(undefined, { skip: !user });
//   const settings = settingsData?.data;
//   const branches = settings?.branches || [{ name: 'Main Branch', code: 'BR-001' }];

//   const handleLogout = () => {
//     dispatch(logout());
//     dispatch(baseApi.util.resetApiState());
//     router.replace('/login');
//   };

//   const handleSearchSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!searchQuery.trim()) return;
//     if (user?.role === 'ADMIN') {
//       router.push(`/members?search=${encodeURIComponent(searchQuery.trim())}`);
//     } else if (user?.role === 'TRAINER') {
//       router.push('/trainer/members');
//     }
//   };

//   const roleBadgeColor: Record<string, string> = {
//     ADMIN: 'bg-[#84cc16]/10 text-[#84cc16] border-blue-200',
//     TRAINER: 'bg-purple-50 text-purple-700 border-purple-200',
//     STAFF: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
//     MEMBER: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
//   };

//   const initials = (user?.name || 'U')
//     .split(' ')
//     .map((p) => p[0])
//     .slice(0, 2)
//     .join('')
//     .toUpperCase();

//   return (
//     <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/10/80 bg-[#121214]/85 backdrop-blur-md px-4 lg:px-6">
//       <button
//         className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 lg:hidden"
//         onClick={() => dispatch(toggleSidebar())}
//         aria-label="Open menu"
//       >
//         <Menu className="h-5 w-5" />
//       </button>

//       {/* Branch Selector */}
//       <div className="hidden md:flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02]/70 px-3 py-1.5">
//         <Building2 className="h-4 w-4 text-[#84cc16] shrink-0" />
//         <select
//           aria-label="Workspace Branch"
//           className="bg-transparent text-xs font-semibold text-gray-300 outline-none cursor-pointer"
//           defaultValue={user?.branch || 'Main Branch'}
//         >
//           {branches.map((b: any) => (
//             <option key={b.code || b.name} value={b.name}>
//               {settings?.gymName || 'SmartERP Gym'} • {b.name}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Search */}
//       <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
//         <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
//         <input
//           type="search"
//           value={searchQuery}
//           onChange={(e) => setSearchQuery(e.target.value)}
//           placeholder={
//             user?.role === 'ADMIN'
//               ? 'Search members by name, code, phone...'
//               : 'Quick search...'
//           }
//           className="w-full rounded-xl border border-white/10 bg-white/[0.02]/80 py-2 pl-10 pr-3 text-sm text-gray-200 placeholder:text-gray-500 outline-none transition focus:border-blue-500 focus:bg-[#121214] focus:ring-4 focus:ring-blue-500/10"
//         />
//       </form>

//       <div className="ml-auto flex items-center gap-2">
//         <Link
//           href="/notifications"
//           className="relative rounded-xl border border-white/10/80 bg-[#121214] p-2 text-gray-400 hover:bg-white/[0.02] hover:text-white transition"
//           aria-label="Notifications"
//         >
//           <Bell className="h-4 w-4" />
//           <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
//         </Link>

//         <div className="relative">
//           <button
//             onClick={() => setMenuOpen((o) => !o)}
//             className="flex items-center gap-2.5 rounded-xl border border-white/10/80 bg-[#121214] py-1.5 pl-1.5 pr-3 hover:bg-white/[0.02] transition"
//           >
//             <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white">
//               {initials}
//             </span>
//             <div className="hidden text-left sm:block">
//               <p className="text-xs font-bold text-white leading-tight">{user?.name || 'User'}</p>
//               <span
//                 className={`inline-block rounded border px-1.5 py-0 text-[9px] font-bold uppercase tracking-wider ${
//                   roleBadgeColor[user?.role || ''] || 'bg-white/5 text-gray-300 border-white/10'
//                 }`}
//               >
//                 {user?.role}
//               </span>
//             </div>
//             <ChevronDown className="hidden h-3.5 w-3.5 text-gray-500 sm:block" />
//           </button>

//           {menuOpen && (
//             <div
//               className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/10/90 bg-[#121214] py-2 shadow-elevated z-50"
//               onMouseLeave={() => setMenuOpen(false)}
//             >
//               <div className="px-4 py-2.5 border-b border-white/5">
//                 <p className="text-xs font-bold text-white truncate">{user?.name}</p>
//                 <p className="text-[11px] text-gray-500 truncate mt-0.5">{user?.email}</p>
//               </div>
//               <Link
//                 href="/profile"
//                 onClick={() => setMenuOpen(false)}
//                 className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-white/[0.02]"
//               >
//                 <UserCircle className="h-4 w-4 text-gray-500" />
//                 My Profile
//               </Link>
//               <button
//                 onClick={handleLogout}
//                 className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
//               >
//                 <LogOut className="h-4 w-4" />
//                 Sign Out
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </header>
//   );
// }









'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Search, Bell, LogOut, UserCircle, ChevronDown, Building2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleSidebar } from '@/store/features/ui/uiSlice';
import { logout } from '@/store/features/auth/authSlice';
import { baseApi } from '@/store/api/baseApi';
import { useGetGymSettingsQuery } from '@/store/features/gym/gymExtensionApi';

export default function Topbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: settingsData } = useGetGymSettingsQuery(undefined, { skip: !user });
  const settings = settingsData?.data;
  const branches = settings?.branches || [{ name: 'Main Branch', code: 'BR-001' }];

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    router.replace('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (user?.role === 'ADMIN') {
      router.push(`/members?search=${encodeURIComponent(searchQuery.trim())}`);
    } else if (user?.role === 'TRAINER') {
      router.push('/trainer/members');
    }
  };

  const roleBadgeColor: Record<string, string> = {
    ADMIN: 'bg-[#84cc16]/100/10 text-blue-400 border-blue-500/20',
    TRAINER: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    STAFF: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    MEMBER: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/5 bg-[#09090b]/80 backdrop-blur-xl px-4 lg:px-6 transition-all">
      {/* Mobile Menu Toggle */}
      <button
        className="rounded-lg p-1.5 text-gray-400 hover:bg-[#121214]/10 hover:text-white transition lg:hidden"
        onClick={() => dispatch(toggleSidebar())}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Branch Selector - Glass Style */}
      <div className="hidden md:flex items-center gap-2 rounded-xl border border-white/10 bg-[#121214] px-3 py-1.5 hover:border-white/20 transition">
        <Building2 className="h-4 w-4 text-[#84cc16] shrink-0" />
        <select
          aria-label="Workspace Branch"
          className="bg-transparent text-xs font-semibold text-gray-300 outline-none cursor-pointer appearance-none"
          defaultValue={user?.branch || 'Main Branch'}
        >
          {branches.map((b: any) => (
            <option key={b.code || b.name} value={b.name} className="bg-[#121214] text-gray-300">
              {settings?.gymName || 'SmartERP Gym'} • {b.name}
            </option>
          ))}
        </select>
        <ChevronDown className="h-3 w-3 text-gray-500 ml-1 pointer-events-none" />
      </div>

      {/* Search - Dark Input */}
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md hidden sm:block">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            user?.role === 'ADMIN'
              ? 'Search members by name, code, phone...'
              : 'Quick search...'
          }
          className="w-full rounded-xl border border-white/10 bg-[#121214] py-2 pl-10 pr-3 text-sm text-gray-200 placeholder:text-gray-500 outline-none transition focus:border-[#84cc16]/50 focus:bg-[#121214] focus:ring-2 focus:ring-[#84cc16]/20"
        />
      </form>

      {/* Right Side Actions */}
      <div className="ml-auto flex items-center gap-3">
        {/* Notifications */}
        <Link
          href="/notifications"
          className="relative rounded-xl border border-white/10 bg-[#121214] p-2 text-gray-400 hover:bg-[#121214]/10 hover:text-white transition"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#84cc16] ring-2 ring-[#121214]" />
        </Link>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#121214] py-1.5 pl-1.5 pr-2 sm:pr-3 hover:bg-[#121214]/10 transition"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#84cc16] to-emerald-600 text-xs font-bold text-black shadow-sm">
              {initials}
            </span>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-bold text-white leading-tight">{user?.name || 'User'}</p>
              <span
                className={`inline-block mt-0.5 rounded border px-1.5 py-0 text-[9px] font-bold uppercase tracking-wider ${
                  roleBadgeColor[user?.role || ''] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                }`}
              >
                {user?.role}
              </span>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-gray-500 sm:block" />
          </button>

          {/* Dropdown Menu - Dark */}
          {menuOpen && (
            <div
              className="absolute right-0 mt-3 w-60 rounded-2xl border border-white/10 bg-[#121214] py-2 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] z-50 overflow-hidden backdrop-blur-xl"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <div className="px-4 py-3 border-b border-white/5 bg-[#121214]/[0.02]">
                <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{user?.email}</p>
              </div>
              <div className="p-1.5">
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-[#121214]/5 hover:text-white transition"
                >
                  <UserCircle className="h-4 w-4 text-gray-400" />
                  My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}