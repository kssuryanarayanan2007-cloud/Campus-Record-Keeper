import { Link, useLocation } from "wouter";
import { GraduationCap, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface PortalSidebarProps {
  navItems: NavItem[];
  portalTitle: string;
}

export default function PortalSidebar({ navItems, portalTitle }: PortalSidebarProps) {
  const [loc] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="w-64 min-h-screen bg-[hsl(222,47%,11%)] text-white flex flex-col">
      <div className="px-5 py-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-amber-400 shrink-0" />
          <div>
            <div className="font-bold text-sm text-white leading-tight">Greenfield College</div>
            <div className="text-xs text-amber-400 font-medium">{portalTitle}</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = loc.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <a className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group ${
                active
                  ? "bg-amber-500 text-slate-900"
                  : "text-slate-300 hover:bg-slate-700 hover:text-white"
              }`}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight className="h-3 w-3" />}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-slate-700">
        <div className="px-3 py-2 mb-2">
          <div className="text-xs font-medium text-white truncate">{user?.name}</div>
          <div className="text-xs text-slate-400 truncate">{user?.email}</div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
