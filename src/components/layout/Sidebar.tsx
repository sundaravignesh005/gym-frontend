
// 'use client';

// import Link from 'next/link';
// import { usePathname, useRouter } from 'next/navigation';
// import { X, Hexagon, LogOut, ChevronRight } from 'lucide-react';
// import { getNavItemsByRole } from './navigation';
// import { useAppDispatch, useAppSelector } from '@/store/hooks';
// import { closeSidebar } from '@/store/features/ui/uiSlice';
// import { logout } from '@/store/features/auth/authSlice';
// import { baseApi } from '@/store/api/baseApi';

// export default function Sidebar() {
//   const pathname = usePathname();
//   const router = useRouter();
//   const dispatch = useAppDispatch();

//   const open = useAppSelector((s) => s.ui.sidebarOpen);
//   const user = useAppSelector((s) => s.auth.user);

//   const items = getNavItemsByRole(user?.role);

//   const isActive = (href: string) => {
//     if (href === '/') return pathname === '/';
//     return pathname === href || pathname.startsWith(href + '/');
//   };

//   const initials = (user?.name || 'U')
//     .split(' ')
//     .map((p) => p[0])
//     .slice(0, 2)
//     .join('')
//     .toUpperCase();

//   const handleLogout = () => {
//     dispatch(logout());
//     dispatch(baseApi.util.resetApiState());
//     router.replace('/login');
//   };

//   return (
//     <>
//       {/* Mobile Overlay */}
//       {open && (
//         <div
//           className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-[3px] lg:hidden"
//           onClick={() => dispatch(closeSidebar())}
//         />
//       )}

//       <aside
//         className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col
//         border-r border-white/[0.07]
//         bg-[#0B1220] text-slate-300
//         transition-transform duration-300 ease-in-out
//         lg:static lg:translate-x-0
//         ${open ? 'translate-x-0' : '-translate-x-full'}`}
//       >

//         {/* BRAND */}
//         <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">

//           <Link href="/" className="flex items-center gap-3">
//             <div className="flex h-10 w-10 items-center justify-center rounded-xl
//               border border-blue-400/20 bg-[#84cc16]/100/10
//               shadow-[0_0_25px_rgba(59,130,246,0.12)]">

//               <Hexagon className="h-[22px] w-[22px] text-blue-400" />
//             </div>

//             <div>
//               <h1 className="text-[17px] font-bold tracking-tight text-white">
//                 Gym<span className="text-blue-400">ERP</span>
//               </h1>

//               <p className="mt-1 text-[9px] font-semibold uppercase
//                 tracking-[0.2em] text-gray-500">
//                 Business Management
//               </p>
//             </div>
//           </Link>

//           <button
//             onClick={() => dispatch(closeSidebar())}
//             aria-label="Close sidebar"
//             className="rounded-lg p-1.5 text-gray-500
//               transition hover:bg-[#121214]/10 hover:text-white lg:hidden"
//           >
//             <X size={19} />
//           </button>
//         </div>

//         {/* WORKSPACE */}
//         <div className="px-5 pb-2 pt-7">
//           <p className="text-[10px] font-bold uppercase
//             tracking-[0.17em] text-gray-500">
//             Workspace
//           </p>
//         </div>

//         {/* NAVIGATION */}
//         <nav className="custom-sidebar-scroll flex-1 space-y-1
//           overflow-y-auto px-3 pb-4">

//           {items.map(({ label, href, icon: Icon }) => {
//             const active = isActive(href);

//             return (
//               <Link
//                 key={href}
//                 href={href}
//                 onClick={() => dispatch(closeSidebar())}
//                 className={`group relative flex items-center gap-3
//                   rounded-lg px-3 py-[11px]
//                   text-[13px] font-medium
//                   transition-all duration-200
//                   ${
//                     active
//                       ? 'bg-[#84cc16]/100/[0.12] text-blue-300'
//                       : 'text-gray-500 hover:bg-[#121214]/[0.045] hover:text-slate-100'
//                   }`}
//               >
//                 {/* Active Indicator */}
//                 {active && (
//                   <span className="absolute bottom-2 left-0 top-2
//                     w-[3px] rounded-r-full bg-blue-400" />
//                 )}

//                 <Icon
//                   size={18}
//                   strokeWidth={active ? 2.2 : 1.8}
//                   className={`shrink-0 transition-colors duration-200
//                     ${
//                       active
//                         ? 'text-blue-400'
//                         : 'text-gray-500 group-hover:text-slate-200'
//                     }`}
//                 />

//                 <span className="flex-1 truncate">{label}</span>

//                 {active && (
//                   <ChevronRight
//                     size={14}
//                     className="text-blue-400/70"
//                   />
//                 )}
//               </Link>
//             );
//           })}
//         </nav>

//         {/* BOTTOM PROFILE */}
//         <div className="shrink-0 border-t border-white/[0.07] p-3">

//           <div className="rounded-xl border border-white/[0.07]
//             bg-[#121214]/[0.025] p-3">

//             <div className="flex items-center gap-3">

//               {/* Avatar */}
//               <div className="relative flex h-10 w-10 shrink-0
//                 items-center justify-center rounded-xl
//                 border border-blue-400/20 bg-gradient-to-br
//                 from-blue-500/20 to-indigo-500/20
//                 text-xs font-bold text-blue-300">

//                 {initials}

//                 <span className="absolute bottom-0 right-0
//                   h-2.5 w-2.5 rounded-full border-2
//                   border-[#111827] bg-emerald-400" />
//               </div>

//               {/* User Details */}
//               <div className="min-w-0 flex-1">
//                 <p className="truncate text-[12px] font-semibold
//                   text-slate-100">
//                   {user?.name || 'SmartERP User'}
//                 </p>

//                 <p className="mt-1 truncate text-[10px]
//                   text-gray-500">
//                   {user?.userCode || user?.role || 'Workspace Member'}
//                 </p>
//               </div>

//               {/* Logout */}
//               <button
//                 onClick={handleLogout}
//                 title="Sign Out"
//                 aria-label="Sign Out"
//                 className="rounded-lg p-2 text-gray-500
//                   transition-all duration-200
//                   hover:bg-red-500/10 hover:text-red-400"
//               >
//                 <LogOut size={16} />
//               </button>
//             </div>

//           </div>

//           <p className="mt-3 text-center text-[9px]
//             tracking-wide text-gray-400">
//             SmartERP · Enterprise Suite
//           </p>
//         </div>
//       </aside>

//       <style jsx>{`
//         .custom-sidebar-scroll::-webkit-scrollbar {
//           width: 4px;
//         }

//         .custom-sidebar-scroll::-webkit-scrollbar-track {
//           background: transparent;
//         }

//         .custom-sidebar-scroll::-webkit-scrollbar-thumb {
//           background: rgba(148, 163, 184, 0.15);
//           border-radius: 10px;
//         }

//         .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
//           background: rgba(148, 163, 184, 0.3);
//         }
//       `}</style>
//     </>
//   );
// }









'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { X, Dumbbell, LogOut, ChevronRight } from 'lucide-react';
import { getNavItemsByRole } from './navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeSidebar } from '@/store/features/ui/uiSlice';
import { logout } from '@/store/features/auth/authSlice';
import { baseApi } from '@/store/api/baseApi';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const open = useAppSelector((s) => s.ui.sidebarOpen);
  const user = useAppSelector((s) => s.auth.user);

  const items = getNavItemsByRole(user?.role);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    router.replace('/login');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={() => dispatch(closeSidebar())}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col
        border-r border-white/5
        bg-[#09090b] text-gray-400
        transition-transform duration-300 ease-in-out
        lg:static lg:translate-x-0
        ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >

        {/* BRAND */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/5 px-5">

          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl
              border border-[#84cc16]/20 bg-[#84cc16]/10
              shadow-[0_0_25px_rgba(132,204,22,0.15)]">
              <Dumbbell className="h-[22px] w-[22px] text-[#84cc16]" strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-white">
                Smart<span className="text-[#84cc16]">ERP</span>
              </h1>

              <p className="mt-1 text-[9px] font-semibold uppercase
                tracking-[0.2em] text-gray-500">
                Business Management
              </p>
            </div>
          </Link>

          <button
            onClick={() => dispatch(closeSidebar())}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-gray-500
              transition hover:bg-[#121214]/10 hover:text-white lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* WORKSPACE */}
        <div className="px-5 pb-2 pt-7">
          <p className="text-[10px] font-bold uppercase
            tracking-[0.17em] text-gray-500">
            Workspace
          </p>
        </div>

        {/* NAVIGATION */}
        <nav className="custom-sidebar-scroll flex-1 space-y-1
          overflow-y-auto px-3 pb-4">

          {items.map(({ label, href, icon: Icon }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                onClick={() => dispatch(closeSidebar())}
                className={`group relative flex items-center gap-3
                  rounded-xl px-3 py-[11px]
                  text-[13px] font-medium
                  transition-all duration-200
                  ${
                    active
                      ? 'bg-[#84cc16]/10 text-[#84cc16]'
                      : 'text-gray-400 hover:bg-[#121214]/5 hover:text-white'
                  }`}
              >
                {/* Active Indicator */}
                {active && (
                  <span className="absolute bottom-2 left-0 top-2
                    w-[3px] rounded-r-full bg-[#84cc16]" />
                )}

                <Icon
                  size={18}
                  strokeWidth={active ? 2.2 : 1.8}
                  className={`shrink-0 transition-colors duration-200
                    ${
                      active
                        ? 'text-[#84cc16]'
                        : 'text-gray-500 group-hover:text-gray-200'
                    }`}
                />

                <span className="flex-1 truncate">{label}</span>

                {active && (
                  <ChevronRight
                    size={14}
                    className="text-[#84cc16]/70"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* BOTTOM PROFILE */}
        <div className="shrink-0 border-t border-white/5 p-3">

          <div className="rounded-xl border border-white/5
            bg-[#121214]/[0.02] p-3">

            <div className="flex items-center gap-3">

              {/* Avatar */}
              <div className="relative flex h-10 w-10 shrink-0
                items-center justify-center rounded-xl
                border border-[#84cc16]/30 bg-gradient-to-br
                from-[#84cc16]/20 to-emerald-500/10
                text-xs font-bold text-[#84cc16]">

                {initials}

                <span className="absolute bottom-0 right-0
                  h-2.5 w-2.5 rounded-full border-2
                  border-[#09090b] bg-[#84cc16]" />
              </div>

              {/* User Details */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold
                  text-white">
                  {user?.name || 'SmartERP User'}
                </p>

                <p className="mt-1 truncate text-[10px]
                  text-gray-500">
                  {user?.userCode || user?.role || 'Workspace Member'}
                </p>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
                className="rounded-lg p-2 text-gray-500
                  transition-all duration-200
                  hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut size={16} />
              </button>
            </div>

          </div>

          <p className="mt-3 text-center text-[9px]
            tracking-wide text-gray-600">
            SmartERP · Enterprise Suite
          </p>
        </div>
      </aside>

      <style jsx>{`
        .custom-sidebar-scroll::-webkit-scrollbar {
          width: 4px;
        }

        .custom-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .custom-sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </>
  );
}