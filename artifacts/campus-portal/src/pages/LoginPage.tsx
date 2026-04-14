import { useState } from "react";
import { useLocation } from "wouter";
import { GraduationCap, User, BookOpen, Settings } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

type RoleTab = "student" | "teacher" | "admin";

const roleConfig: Record<RoleTab, { label: string; icon: typeof User; color: string; email: string; password: string }> = {
  student: { label: "Student", icon: BookOpen, color: "text-blue-600", email: "arjun.sharma@student.edu", password: "student123" },
  teacher: { label: "Teacher", icon: User, color: "text-emerald-600", email: "anitha.rajan@campus.edu", password: "teacher123" },
  admin: { label: "Admin", icon: Settings, color: "text-purple-600", email: "admin@campus.edu", password: "admin123" },
};

export default function LoginPage() {
  const [role, setRole] = useState<RoleTab>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [, navigate] = useLocation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "teacher") navigate("/teacher/dashboard");
      else navigate("/student/dashboard");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(r: RoleTab) {
    setRole(r);
    setEmail(roleConfig[r].email);
    setPassword(roleConfig[r].password);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[hsl(222,47%,11%)] flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-amber-400" />
          <span className="text-white font-bold text-xl">Greenfield College</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Academic Excellence,<br />
            <span className="text-amber-400">Digitally Managed</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed max-w-md">
            Your complete academic journey — from admission to certification — managed in one secure, unified portal.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { value: "1,200+", label: "Students" },
              { value: "48", label: "Faculty" },
              { value: "6", label: "Departments" },
            ].map((s) => (
              <div key={s.label} className="bg-slate-800 rounded-lg p-4">
                <div className="text-amber-400 font-bold text-2xl">{s.value}</div>
                <div className="text-slate-400 text-xs mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-slate-500 text-sm">Arts & Science College, established 1985</p>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <GraduationCap className="h-7 w-7 text-amber-500" />
            <span className="font-bold text-xl text-slate-900">Greenfield College</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-1">Sign in to your portal</h1>
          <p className="text-slate-500 text-sm mb-6">Select your role to continue</p>

          <div className="flex rounded-lg border border-slate-200 bg-white p-1 mb-6 gap-1">
            {(Object.keys(roleConfig) as RoleTab[]).map((r) => {
              const Icon = roleConfig[r].icon;
              return (
                <button key={r}
                  onClick={() => setRole(r)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-sm font-medium transition-all ${
                    role === r ? "bg-[hsl(222,47%,11%)] text-white shadow" : "text-slate-500 hover:text-slate-800"
                  }`}>
                  <Icon className="h-3.5 w-3.5" />
                  {roleConfig[r].label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={roleConfig[role].email}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2.5 rounded-md">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-900 font-semibold py-2.5 rounded-md text-sm transition-colors">
              {loading ? "Signing in..." : `Sign in as ${roleConfig[role].label}`}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-400 mb-3 font-medium uppercase tracking-wide">Demo credentials</p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(roleConfig) as RoleTab[]).map((r) => (
                <button key={r}
                  onClick={() => fillDemo(r)}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1.5 rounded transition-colors">
                  {roleConfig[r].label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
