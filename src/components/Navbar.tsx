"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  BarChart3,
  Cloud,
  HardDrive,
  Home,
  FolderKanban,
  CalendarDays,
} from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";

const NAV_ITEMS = [
  { href: "/", label: "Absen", icon: ClipboardCheck },
  { href: "/piket", label: "Piket", icon: Home },
  { href: "/proker", label: "Proker", icon: FolderKanban },
  { href: "/rapat", label: "Rapat", icon: CalendarDays },
  { href: "/rekap", label: "Rekap", icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-white/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-700 to-amber-900 text-amber-50 flex items-center justify-center font-bold text-sm shadow-sm">
            BS
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="font-bold text-stone-900 text-sm sm:text-base tracking-tight">
              Absensi PLK
            </div>
            <div className="text-[11px] text-amber-800 font-medium">
              Bhumisamartha · Tegowanu
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200/70">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? "bg-white text-amber-900 shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div
            title={
              isSupabaseConfigured
                ? "Tersambung ke Supabase Cloud"
                : "Mode Demo Lokal (isi .env.local untuk sambung Supabase)"
            }
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
              isSupabaseConfigured
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {isSupabaseConfigured ? (
              <>
                <Cloud className="w-3.5 h-3.5" />
                <span>Supabase</span>
              </>
            ) : (
              <>
                <HardDrive className="w-3.5 h-3.5" />
                <span>Lokal</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
