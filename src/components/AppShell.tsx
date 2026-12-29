"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Camera,
  Cloud,
  Code2,
  HardDrive,
  Home,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  getLoggedInMember,
  logoutMember,
  type TeamMember,
} from "@/lib/members";
import { isSupabaseConfigured } from "@/lib/supabase";

const MENU_ITEMS = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/absen", label: "Absen", icon: Camera },
  { href: "/piket", label: "Piket Posko", icon: ShieldCheck },
  { href: "/proker", label: "Proker", icon: Code2 },
  { href: "/rapat", label: "Rapat", icon: Users },
  { href: "/rekap", label: "Rekap", icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<TeamMember | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const isLoginPage = pathname === "/login";

  useEffect(() => {
    const syncAuth = () => {
      const user = getLoggedInMember();
      setCurrentUser(user);
      setAuthChecked(true);
      if (!user && pathname !== "/login") {
        router.replace("/login");
      }
    };

    syncAuth();
    window.addEventListener("plk-auth-changed", syncAuth);
    return () => window.removeEventListener("plk-auth-changed", syncAuth);
  }, [pathname, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!authChecked || !currentUser) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-sm text-[#78665A]">
        Memeriksa sesi login...
      </div>
    );
  }

  const handleLogout = () => {
    logoutMember();
    router.replace("/login");
  };

  const initials = currentUser.nama
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  const sidebarContent = (
    <div className="relative flex flex-col h-full bg-gradient-to-b from-[#432818] via-[#3B2315] to-[#2B1810] text-white overflow-hidden select-none">
      {/* Dekorasi lengkung halus di bagian bawah sidebar */}
      <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/[0.04]" />
      <div className="pointer-events-none absolute -bottom-6 -right-12 w-40 h-40 rounded-full bg-[#C8923B]/[0.08]" />

      {/* Brand Logo */}
      <div className="relative z-10 px-6 pt-7 pb-6 flex flex-col items-center text-center border-b border-white/10">
        <div className="w-16 h-16 rounded-2xl bg-white/95 p-2 shadow-lg shadow-black/20 flex items-center justify-center mb-3">
          <img
            src="/logo-bhumisamartha.png"
            alt="Logo PLK Bhūmi Samartha"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="font-extrabold text-lg tracking-wide text-white leading-tight">
          PLK UNY
        </div>
        <div className="text-xs italic text-[#E7D5C3] mt-0.5">
          Tim Bhūmi Samartha
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="relative z-10 flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
        {MENU_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? "bg-white/18 text-white shadow-sm ring-1 ring-white/15"
                  : "text-[#E6D7C8]/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Status & Logout */}
      <div className="relative z-10 px-4 py-4 border-t border-white/10 space-y-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] text-[11px] text-[#E7D5C3]">
          {isSupabaseConfigured ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span className="truncate">Supabase Cloud</span>
            </>
          ) : (
            <>
              <HardDrive className="w-3.5 h-3.5 text-[#E8B86D] shrink-0" />
              <span className="truncate">Mode Demo Lokal</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#F2DFCE] hover:bg-white/10 hover:text-white transition"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF7F2] text-[#2A1C14]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 fixed inset-y-0 left-0 z-30 shadow-xl shadow-[#2B1810]/15">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-64 h-full relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 z-20 p-1.5 rounded-lg bg-white/15 text-white hover:bg-white/25"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Top White Header Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-[#EBE0D5] px-4 sm:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#EBE0D5] text-[#432818] hover:bg-[#FAF5EF]"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="leading-tight truncate">
              <div className="font-extrabold text-[#3E2518] text-base sm:text-lg tracking-tight">
                Tim PLK UNY
              </div>
              <div className="text-[11px] sm:text-xs italic text-[#78665A]">
                Bersama Hadir, Memberi Manfaat
              </div>
            </div>
          </div>

          {/* Active Logged-In User Pill */}
          <div className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full border border-[#EBE0D5] bg-[#FAF7F2]">
            <div className="w-8 h-8 rounded-full bg-[#432818] text-[#FAF7F2] flex items-center justify-center font-bold text-xs">
              {initials}
            </div>
            <div className="leading-tight hidden sm:block">
              <div className="text-xs font-bold text-[#3E2518] max-w-[140px] truncate">
                {currentUser.nama.split(" ")[0]}
              </div>
              <div className="text-[10px] text-[#78665A]">{currentUser.fakultas}</div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-7 py-6 sm:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
