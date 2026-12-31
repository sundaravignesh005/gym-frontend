'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs() {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean);

  return (
    <nav
      aria-label="Breadcrumb"
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121214] px-3 py-1.5 text-xs text-gray-400 shadow-sm"
    >
      <Link href="/" className="inline-flex items-center gap-1 font-medium hover:text-[#84cc16] transition">
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {parts.map((part, i) => {
        const href = '/' + parts.slice(0, i + 1).join('/');
        const label = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');
        return (
          <span key={href} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-gray-600" />
            {i === parts.length - 1 ? (
              <span className="font-semibold text-[#84cc16]">{label}</span>
            ) : (
              <Link href={href} className="hover:text-[#84cc16] transition">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
