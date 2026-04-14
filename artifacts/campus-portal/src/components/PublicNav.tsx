import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, GraduationCap } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/apply", label: "Admissions" },
  { href: "/verify", label: "Verify Certificate" },
];

export default function PublicNav() {
  const [open, setOpen] = useState(false);
  const [loc] = useLocation();

  return (
    <nav className="bg-[hsl(222,47%,11%)] text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <GraduationCap className="h-7 w-7 text-amber-400" />
            <span>Greenfield College</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href}
                className={`text-sm font-medium transition-colors ${loc === l.href ? "text-amber-400" : "text-slate-300 hover:text-white"}`}>
                {l.label}
              </Link>
            ))}
            <Link href="/login"
              className="ml-4 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold text-sm px-4 py-2 rounded-md transition-colors">
              Login
            </Link>
          </div>
          <button className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-slate-700 px-4 py-3 space-y-2">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href}
              className="block text-sm py-2 text-slate-300 hover:text-white" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <Link href="/login" className="block text-sm py-2 text-amber-400 font-semibold" onClick={() => setOpen(false)}>
            Login
          </Link>
        </div>
      )}
    </nav>
  );
}
