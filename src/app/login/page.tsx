// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import {
//   Hexagon,
//   Lock,
//   Mail,
//   ShieldCheck,
//   Dumbbell,
//   Briefcase,
//   Users,
//   AlertCircle,
//   Eye,
//   EyeOff,
//   ArrowRight,
// } from 'lucide-react';
// import { useLoginMutation } from '@/store/features/auth/authApi';
// import { useAppDispatch } from '@/store/hooks';
// import { setCredentials } from '@/store/features/auth/authSlice';
// import { getRoleHomePath } from '@/components/layout/navigation';

// const DEMO_ACCOUNTS = [
//   {
//     role: 'ADMIN',
//     label: 'Admin',
//     email: 'admin@smarterp.com',
//     pass: 'Admin@123',
//     icon: ShieldCheck,
//     color: 'bg-slate-700',
//   },
//   {
//     role: 'TRAINER',
//     label: 'Trainer',
//     email: 'trainer@smarterp.com',
//     pass: 'Trainer@123',
//     icon: Dumbbell,
//     color: 'bg-slate-600',
//   },
//   {
//     role: 'STAFF',
//     label: 'Staff',
//     email: 'staff@smarterp.com',
//     pass: 'Staff@123',
//     icon: Briefcase,
//     color: 'bg-white/[0.02]0',
//   },
//   {
//     role: 'MEMBER',
//     label: 'Member',
//     email: 'member@smarterp.com',
//     pass: 'Member@123',
//     icon: Users,
//     color: 'bg-slate-400',
//   },
// ];

// export default function LoginPage() {
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const [login, { isLoading }] = useLoginMutation();

//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState('');
//   const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

//   const submitCredentials = async (targetEmail: string, targetPass: string) => {
//     setError('');
//     try {
//       const res = await login({ email: targetEmail, password: targetPass }).unwrap();
//       dispatch(setCredentials(res.data));
//       router.replace(getRoleHomePath(res.data.user.role));
//     } catch (err: any) {
//       setError(err?.data?.message || 'Invalid credentials. Please verify email and password.');
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     await submitCredentials(email, password);
//   };

//   return (
//     /* Outer background — soft grey like the reference image */
//     <div className="min-h-screen bg-[#e9ebee] flex items-center justify-center p-4 sm:p-8">
//       {/* Card container with rounded corners + soft shadow */}
//       <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-[#121214] shadow-[0_20px_60px_-15px_rgba(15,23,42,0.25)]">
//         <div className="flex min-h-[560px]">
//           {/* ═══════════ LEFT DARK PANEL ═══════════ */}
//           <div className="relative hidden lg:flex lg:w-[50%] flex-col items-center justify-center bg-[#4a545e] px-10 py-14">
//             {/* Logo */}
//             <div className="mb-8 flex flex-col items-center">
//               <Dumbbell className="h-16 w-16 text-white" strokeWidth={2.5} />
//               <span className="mt-3 text-2xl font-semibold tracking-wide text-white">
//                 Hyper Gym
//               </span>
//             </div>

//             {/* Illustration — simple gym-person using SVG */}
//             <div className="relative flex items-end justify-center">
//               <svg
//                 viewBox="0 0 200 240"
//                 className="h-56 w-auto"
//                 xmlns="http://www.w3.org/2000/svg"
//                 aria-hidden="true"
//               >
//                 {/* Head */}
//                 <ellipse cx="100" cy="55" rx="28" ry="30" fill="#f4b183" />
//                 {/* Beard */}
//                 <path
//                   d="M74 60 Q100 110 126 60 Q126 88 100 92 Q74 88 74 60 Z"
//                   fill="#3f4752"
//                 />
//                 {/* Mouth */}
//                 <rect x="93" y="72" width="14" height="4" rx="2" fill="#1f2933" />
//                 {/* Neck */}
//                 <rect x="90" y="80" width="20" height="14" fill="#eaa170" />
//                 {/* Shoulders / shirt */}
//                 <path
//                   d="M40 130 Q40 96 100 96 Q160 96 160 130 L160 200 Q100 215 40 200 Z"
//                   fill="#a8b1bb"
//                 />
//                 {/* Arms */}
//                 <path
//                   d="M40 130 Q28 160 30 200 L50 200 Q46 165 55 135 Z"
//                   fill="#f4b183"
//                 />
//                 <path
//                   d="M160 130 Q172 160 170 200 L150 200 Q154 165 145 135 Z"
//                   fill="#f4b183"
//                 />
//                 {/* Pants */}
//                 <rect x="72" y="195" width="26" height="45" rx="4" fill="#4a545e" />
//                 <rect x="102" y="195" width="26" height="45" rx="4" fill="#4a545e" />
//                 {/* Ground shadow */}
//                 <ellipse cx="100" cy="242" rx="55" ry="4" fill="#39414a" />
//               </svg>
//             </div>
//           </div>

//           {/* ═══════════ RIGHT FORM PANEL ═══════════ */}
//           <div className="flex w-full flex-col justify-center px-8 py-12 lg:w-[50%] lg:px-14">
//             {/* Mobile logo */}
//             <div className="mb-8 flex flex-col items-center lg:hidden">
//               <Dumbbell className="h-12 w-12 text-gray-300" strokeWidth={2.5} />
//               <span className="mt-2 text-xl font-semibold text-gray-300">Hyper Gym</span>
//             </div>

//             {/* Desktop logo */}
//             <div className="mb-8 hidden flex-col items-center lg:flex">
//               <Dumbbell className="h-12 w-12 text-gray-300" strokeWidth={2.5} />
//             </div>

//             {/* Tabs */}
//             <div className="mb-8 flex justify-center gap-10 border-b border-white/10">
//               <button
//                 type="button"
//                 onClick={() => setActiveTab('register')}
//                 className={`pb-3 text-[11px] font-bold uppercase tracking-[0.15em] transition ${
//                   activeTab === 'register'
//                     ? 'border-b-2 border-[#84cc16] text-[#84cc16]'
//                     : 'text-gray-500 hover:text-gray-400'
//                 }`}
//               >
//                 Register
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setActiveTab('login')}
//                 className={`pb-3 text-[11px] font-bold uppercase tracking-[0.15em] transition ${
//                   activeTab === 'login'
//                     ? 'border-b-2 border-[#84cc16] text-[#84cc16]'
//                     : 'text-gray-500 hover:text-gray-400'
//                 }`}
//               >
//                 Login
//               </button>
//             </div>

//             {/* Form */}
//             <form onSubmit={handleSubmit} className="space-y-4">
//               {error && (
//                 <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
//                   <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
//                   <span>{error}</span>
//                 </div>
//               )}

//               {/* Username / Email */}
//               <div className="relative">
//                 <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
//                 <input
//                   type="email"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="Username"
//                   className="w-full rounded-xl border border-white/10 bg-[#1a1a1c] py-3 pl-10 pr-3 text-[13px] text-gray-200 placeholder:text-gray-500 outline-none transition focus:border-[#84cc16]/50 focus:bg-[#1a1a1c] focus:ring-2 focus:ring-[#84cc16]/20"
//                 />
//               </div>

//               {/* Password */}
//               <div className="relative">
//                 <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   placeholder="Password"
//                   className="w-full rounded-xl border border-white/10 bg-[#1a1a1c] py-3 pl-10 pr-10 text-[13px] text-gray-200 placeholder:text-gray-500 outline-none transition focus:border-[#84cc16]/50 focus:bg-[#1a1a1c] focus:ring-2 focus:ring-[#84cc16]/20"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword((s) => !s)}
//                   className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400"
//                   aria-label="Toggle password visibility"
//                 >
//                   {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//                 </button>
//               </div>

//               {/* Submit */}
//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#84cc16] py-3 text-[12px] font-bold uppercase tracking-[0.15em] text-black transition hover:bg-[#a3e635] hover:shadow-[0_0_20px_rgba(132,204,22,0.3)] disabled:opacity-60"
//               >
//                 {isLoading ? 'Authenticating...' : 'Login'}
//                 {!isLoading && <ArrowRight className="h-3.5 w-3.5" />}
//               </button>

//               {/* Forgot password */}
//               <p className="text-center text-[11px] text-gray-500">
//                 <a href="#" className="hover:text-[#84cc16]">
//                   Forgot password?
//                 </a>
//               </p>
//             </form>

//             {/* Demo accounts — very small, muted */}
//             <div className="mt-8 border-t border-white/5 pt-5">
//               <p className="mb-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
//                 Demo Login
//               </p>
//               <div className="grid grid-cols-2 gap-1.5">
//                 {DEMO_ACCOUNTS.map((acc) => {
//                   const Icon = acc.icon;
//                   return (
//                     <button
//                       key={acc.role}
//                       type="button"
//                       disabled={isLoading}
//                       onClick={() => {
//                         setEmail(acc.email);
//                         setPassword(acc.pass);
//                         submitCredentials(acc.email, acc.pass);
//                       }}
//                       className="flex items-center gap-1.5 rounded border border-white/10 bg-[#121214] px-2 py-1.5 text-left text-[10.5px] font-medium text-gray-400 transition hover:border-white/20 hover:bg-white/[0.02] disabled:opacity-50"
//                     >
//                       <span className={`flex h-4 w-4 items-center justify-center rounded-sm ${acc.color} text-white`}>
//                         <Icon className="h-2.5 w-2.5" />
//                       </span>
//                       <span className="truncate">{acc.label}</span>
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }




'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  ShieldCheck,
  Dumbbell,
  Briefcase,
  Users,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';

import { useLoginMutation } from '@/store/features/auth/authApi';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/features/auth/authSlice';
import { getRoleHomePath } from '@/components/layout/navigation';

const DEMO_ACCOUNTS = [
  {
    role: 'ADMIN',
    label: 'Admin',
    email: 'admin@smarterp.com',
    pass: 'Admin@123',
    icon: ShieldCheck,
  },
  {
    role: 'TRAINER',
    label: 'Trainer',
    email: 'trainer@smarterp.com',
    pass: 'Trainer@123',
    icon: Dumbbell,
  },
  {
    role: 'STAFF',
    label: 'Staff',
    email: 'staff@smarterp.com',
    pass: 'Staff@123',
    icon: Briefcase,
  },
  {
    role: 'MEMBER',
    label: 'Member',
    email: 'member@smarterp.com',
    pass: 'Member@123',
    icon: Users,
  },
];

const GYM_IMAGE =
  'https://plus.unsplash.com/premium_photo-1661265933107-85a5dbd815af?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  const submitCredentials = async (
    targetEmail: string,
    targetPass: string
  ) => {
    setError('');

    try {
      const res = await login({
        email: targetEmail,
        password: targetPass,
      }).unwrap();

      dispatch(setCredentials(res.data));

      router.replace(getRoleHomePath(res.data.user.role));
    } catch (err: any) {
      setError(
        err?.data?.message ||
          'Invalid credentials. Please verify email and password.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCredentials(email, password);
  };

  return (
    <main className="min-h-screen w-full bg-white p-0">

      {/* FULL SCREEN LOGIN CONTAINER */}
      <div className="relative min-h-screen w-full overflow-hidden bg-white">

        <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">

          {/* LEFT LOGIN PANEL */}
          <section className="flex min-h-screen flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:px-14 xl:px-20">


            <div className="mb-9 flex flex-col items-center">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#20233c] text-white">
                  <Dumbbell size={27} strokeWidth={2.2} />
                </div>

                <div>
                  <h2 className="text-[23px] font-black tracking-[0.17em] text-[#20233c]">
                    HYPER
                  </h2>

                  <p className="text-[10px] font-semibold tracking-[0.25em] text-gray-600">
                    GYM MANAGEMENT
                  </p>
                </div>

              </div>
            </div>

            {/* HEADING */}
            <div className="mb-7 text-center">

              <h1 className="text-2xl font-bold text-[#20233c] sm:text-3xl">
                Welcome Back
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Sign in to manage your fitness journey.
              </p>

            </div>

            <div className="mb-6 flex justify-center gap-8 border-b border-gray-200">

              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`pb-3 text-sm font-bold transition ${
                  activeTab === 'login'
                    ? 'border-b-[3px] border-[#25243b] text-[#25243b]'
                    : 'text-gray-400 hover:text-gray-700'
                }`}
              >
                Log in
              </button>
                                
                                 
                                              
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className={`pb-3 text-sm font-bold transition ${
                  activeTab === 'register'
                    ? 'border-b-[3px] border-[#25243b] text-[#25243b]'
                    : 'text-gray-400 hover:text-gray-700'
                }`}
              >

                Register
              </button>

            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* ERROR MESSAGE */}
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* EMAIL */}
              <div className="relative">

                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="h-[48px] w-full rounded-lg border border-gray-200 bg-[#f4f5fa] pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#8176cf] focus:ring-2 focus:ring-[#8176cf]/20"
                />

              </div>

              {/* PASSWORD */}
              <div className="relative">

                <Lock
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="h-[48px] w-full rounded-lg border border-gray-200 bg-[#f4f5fa] pl-11 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#8176cf] focus:ring-2 focus:ring-[#8176cf]/20"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-[#292943]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

              {/* FORGOT PASSWORD */}
              <div className="flex justify-end">

                <a
                  href="#"
                  className="text-xs font-medium text-[#393650] transition hover:text-[#8176cf] hover:underline"
                >
                  Forgot password?
                </a>

              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={isLoading}
                className="group flex h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#090909] text-sm font-bold text-white shadow-md transition duration-300 hover:bg-[#292943] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? 'Authenticating...' : 'Log in'}

                {!isLoading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

            </form>

            {/* REGISTER TEXT */}
            <p className="mt-5 text-center text-xs text-gray-600">

              Don't have an account?{' '}

              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="font-bold text-[#292943] hover:underline"
              >
                Register
              </button>

            </p>

            {/* DEMO ACCOUNTS */}
            <div className="mt-7 border-t border-gray-200 pt-5">

              <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                Quick Demo Access
              </p>

              <div className="grid grid-cols-2 gap-2">

                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;

                  return (
                    <button
                      key={acc.role}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword(acc.pass);
                        submitCredentials(acc.email, acc.pass);
                      }}
                      className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-[#8176cf] hover:bg-gray-50 disabled:opacity-50"
                    >
                      <Icon size={15} />
                      {acc.label}
                    </button>
                  );
                })}

              </div>
            </div>

            {/* FOOTER */}
            <div className="mt-8 text-center text-[10px] text-gray-500">
              © {new Date().getFullYear()} Hyper Gym. All rights reserved.
            </div>

          </section>

          {/* RIGHT IMAGE PANEL */}
          <section className="relative hidden min-h-screen overflow-hidden bg-gray-100 lg:block">

            <img
              src={GYM_IMAGE}
              alt="Fitness training"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* IMAGE OVERLAY */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

            {/* IMAGE TEXT */}
            <div className="absolute bottom-12 left-10 right-10 text-white xl:left-14">

              <span className="inline-block rounded-full border border-white/40 bg-white/15 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em] backdrop-blur-md">
                Welcome to Hyper Gym
              </span>

              <h2 className="mt-5 max-w-lg text-4xl font-black leading-tight xl:text-5xl">
                Stronger Every Day.
                <br />
                Better Every Step.
              </h2>

              <p className="mt-4 max-w-md text-sm leading-7 text-white/90">
                Train with purpose. Stay consistent.
                Make every workout count.
              </p>

            </div>

          </section>

          {/* MOBILE IMAGE */}
          <section className="relative h-[250px] overflow-hidden bg-gray-100 lg:hidden">

            <img
              src={GYM_IMAGE}
              alt="Fitness training"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            <div className="absolute inset-0 bg-black/25" />

            <div className="absolute bottom-5 left-5 text-white">

               <h2 className="text-2xl font-black">
                Stronger Every Day.
               </h2>

              <p className="mt-1 text-xs text-white/90">
                Make every workout count.
              </p>

            </div>

          </section>
    
        </div>
    
      </div>

    </main>

  );
}









