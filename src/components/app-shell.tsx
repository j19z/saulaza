import Link from "next/link";
import Image from "next/image";
import { BarChart3, Shield, Trophy, Users } from "lucide-react";
import { WORLD_CUP_LOGO_WORDMARK } from "@/lib/world-cup-assets";
import { cn } from "@/lib/utils";

type AppShellProps = {
  code?: string;
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function AppShell({ code, title = "Polla Saulaza 2026", children, className }: AppShellProps) {
  return (
    <main className={cn("min-h-screen bg-[#f6f4ef] text-[#1d2521]", className)}>
      <header className="border-b border-black/10 bg-[#fdfbf6]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-3">
              <span className="relative flex h-11 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white px-2 shadow-sm">
                <Image
                  src={WORLD_CUP_LOGO_WORDMARK.imageUrl}
                  alt={WORLD_CUP_LOGO_WORDMARK.alt}
                  width={192}
                  height={85}
                  className="h-auto w-full object-contain"
                />
              </span>
              <span>
                <span className="block text-sm font-semibold uppercase tracking-[0.24em] text-[#b1422f]">
                  Quiniela Mundial
                </span>
                <span className="block text-xl font-black">{title}</span>
              </span>
            </Link>
            {code ? (
              <div className="rounded-lg border border-black/10 bg-white px-3 py-2 text-sm">
                Codigo <span className="font-black tracking-[0.24em]">{code}</span>
              </div>
            ) : null}
          </div>
          {code ? (
            <nav className="flex gap-2 overflow-x-auto pb-1 text-sm font-semibold">
              <NavItem href={`/q/${code}`} icon={<Users size={16} />} label="Inicio" />
              <NavItem href={`/q/${code}/grupos`} icon={<Trophy size={16} />} label="Grupos" />
              <NavItem href={`/q/${code}/eliminatorias`} icon={<Shield size={16} />} label="Eliminatorias" />
              <NavItem href={`/q/${code}/tabla`} icon={<BarChart3 size={16} />} label="Tabla" />
            </nav>
          ) : null}
        </div>
      </header>
      {children}
    </main>
  );
}

function NavItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex shrink-0 items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-[#26342f] transition hover:border-[#0b5d3d]/40 hover:bg-[#e9f3ee]"
    >
      {icon}
      {label}
    </Link>
  );
}
