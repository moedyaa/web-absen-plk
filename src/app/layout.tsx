import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Tim PLK UNY · Bhūmi Samartha",
  description:
    "Portal Absensi, Jadwal Piket Posko, Proker, dan Kalender Rapat 2027 Tim PLK UNY Bhūmi Samartha.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-[#FAF7F2] text-[#2A1C14]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
