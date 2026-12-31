(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7532],{70154:function(e,t,r){Promise.resolve().then(r.bind(r,53206))},78030:function(e,t,r){"use strict";r.d(t,{Z:function(){return l}});var n=r(2265);/**
 * @license lucide-react v0.424.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),i=function(){for(var e=arguments.length,t=Array(e),r=0;r<e;r++)t[r]=arguments[r];return t.filter((e,t,r)=>!!e&&r.indexOf(e)===t).join(" ")};/**
 * @license lucide-react v0.424.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var c={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.424.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let a=(0,n.forwardRef)((e,t)=>{let{color:r="currentColor",size:s=24,strokeWidth:a=2,absoluteStrokeWidth:l,className:d="",children:o,iconNode:u,...h}=e;return(0,n.createElement)("svg",{ref:t,...c,width:s,height:s,stroke:r,strokeWidth:l?24*Number(a)/Number(s):a,className:i("lucide",d),...h},[...u.map(e=>{let[t,r]=e;return(0,n.createElement)(t,r)}),...Array.isArray(o)?o:[o]])}),l=(e,t)=>{let r=(0,n.forwardRef)((r,c)=>{let{className:l,...d}=r;return(0,n.createElement)(a,{ref:c,iconNode:t,className:i("lucide-".concat(s(e)),l),...d})});return r.displayName="".concat(e),r}},40933:function(e,t,r){"use strict";r.d(t,{Z:function(){return n}});/**
 * @license lucide-react v0.424.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let n=(0,r(78030).Z)("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]])},68279:function(e,t,r){"use strict";r.d(t,{Z:function(){return n}});/**
 * @license lucide-react v0.424.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let n=(0,r(78030).Z)("UserCheck",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["polyline",{points:"16 11 18 13 22 9",key:"1pwet4"}]])},53206:function(e,t,r){"use strict";r.r(t),r.d(t,{default:function(){return a}});var n=r(57437),s=r(68279),i=r(40933),c=r(47245);function a(){let{data:e,isLoading:t}=(0,c.BS)({entityType:"MEMBER"}),r=(null==e?void 0:e.data)||[];return(0,n.jsxs)("div",{className:"space-y-6",children:[(0,n.jsxs)("div",{children:[(0,n.jsxs)("h1",{className:"erp-page-title flex items-center gap-2.5",children:[(0,n.jsx)("span",{className:"inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow",children:(0,n.jsx)(s.Z,{className:"h-5 w-5"})}),"My Attendance History"]}),(0,n.jsx)("p",{className:"erp-page-subtitle",children:"Your recorded gym check-ins and workout session durations"})]}),(0,n.jsx)("div",{className:"erp-table-wrap",children:t?(0,n.jsx)("div",{className:"p-10 text-center text-sm text-gray-500",children:"Loading attendance..."}):0===r.length?(0,n.jsx)("div",{className:"p-12 text-center text-sm text-gray-500",children:"No attendance records found."}):(0,n.jsx)("div",{className:"overflow-x-auto",children:(0,n.jsxs)("table",{className:"erp-table",children:[(0,n.jsx)("thead",{children:(0,n.jsxs)("tr",{children:[(0,n.jsx)("th",{children:"Date"}),(0,n.jsx)("th",{children:"Entry Time"}),(0,n.jsx)("th",{children:"Exit Time"}),(0,n.jsx)("th",{children:"Duration"})]})}),(0,n.jsx)("tbody",{children:r.map(e=>(0,n.jsxs)("tr",{children:[(0,n.jsx)("td",{className:"font-semibold text-white",children:new Date(e.date).toLocaleDateString()}),(0,n.jsx)("td",{className:"tabular-nums text-gray-300",children:new Date(e.checkInTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}),(0,n.jsx)("td",{className:"tabular-nums text-gray-400",children:e.checkOutTime?new Date(e.checkOutTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"Inside Gym"}),(0,n.jsx)("td",{className:"tabular-nums font-medium text-gray-300",children:e.duration?(0,n.jsxs)("span",{className:"inline-flex items-center gap-1.5",children:[(0,n.jsx)(i.Z,{className:"h-3.5 w-3.5 text-[#84cc16]"}),e.duration," mins"]}):"—"})]},e._id))})]})})})]})}}},function(e){e.O(0,[8507,7245,2971,7023,1744],function(){return e(e.s=70154)}),_N_E=e.O()}]);