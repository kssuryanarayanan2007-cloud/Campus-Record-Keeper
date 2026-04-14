import { Link } from "wouter";
import { GraduationCap, BookOpen, Award, Users, Building, ChevronRight, Star } from "lucide-react";
import PublicNav from "@/components/PublicNav";
import { useGetAnnouncements } from "@workspace/api-client-react";
import { getGetAnnouncementsQueryKey } from "@workspace/api-client-react";

const departments = [
  { name: "Computer Science", code: "CS", count: "320 students", icon: "💻" },
  { name: "Electronics Engineering", code: "ECE", count: "280 students", icon: "⚡" },
  { name: "Mathematics", code: "MATH", count: "180 students", icon: "📐" },
];

const stats = [
  { value: "1,200+", label: "Students Enrolled", icon: Users },
  { value: "48", label: "Expert Faculty", icon: GraduationCap },
  { value: "6", label: "Departments", icon: Building },
  { value: "95%", label: "Placement Rate", icon: Star },
];

export default function HomePage() {
  const { data: announcements } = useGetAnnouncements(
    { targetRole: "all" },
    { query: { queryKey: getGetAnnouncementsQueryKey({ targetRole: "all" }) } }
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />

      {/* Hero */}
      <section className="bg-[hsl(222,47%,11%)] text-white py-24 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-amber-500/30">
            <Star className="h-3.5 w-3.5" />
            Admissions Open for 2025-26
          </div>
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            Greenfield College of<br />
            <span className="text-amber-400">Arts & Science</span>
          </h1>
          <p className="text-slate-300 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            A legacy of academic excellence since 1985. Shaping tomorrow's leaders through knowledge, integrity, and innovation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/apply">
              <a className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-8 py-3.5 rounded-lg text-base transition-colors inline-flex items-center gap-2">
                Apply Now <ChevronRight className="h-4 w-4" />
              </a>
            </Link>
            <Link href="/login">
              <a className="border border-slate-500 hover:border-slate-400 text-white font-semibold px-8 py-3.5 rounded-lg text-base transition-colors">
                Student Login
              </a>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="text-center">
                  <Icon className="h-7 w-7 text-amber-500 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-slate-900">{s.value}</div>
                  <div className="text-sm text-slate-500 mt-1">{s.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Our Departments</h2>
          <p className="text-slate-500 mb-8">Choose from our diverse academic programs</p>
          <div className="grid md:grid-cols-3 gap-6">
            {departments.map((dept) => (
              <div key={dept.code} className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-md hover:border-amber-200 transition-all group">
                <div className="text-3xl mb-3">{dept.icon}</div>
                <h3 className="font-bold text-slate-900 mb-1">{dept.name}</h3>
                <p className="text-sm text-slate-500 mb-4">{dept.count}</p>
                <div className="flex items-center text-amber-600 text-sm font-medium group-hover:gap-2 transition-all">
                  Learn more <ChevronRight className="h-4 w-4 ml-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements */}
      {announcements && announcements.length > 0 && (
        <section className="py-16 px-4 bg-white">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Latest Announcements</h2>
            <p className="text-slate-500 mb-8">Stay updated with college news and events</p>
            <div className="space-y-4">
              {announcements.slice(0, 4).map((ann) => (
                <div key={ann.id} className="flex gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="w-1.5 bg-amber-400 rounded-full shrink-0"></div>
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm">{ann.title}</h3>
                    <p className="text-slate-500 text-sm mt-1 line-clamp-2">{ann.content}</p>
                    <p className="text-xs text-slate-400 mt-2">{new Date(ann.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 px-4 bg-[hsl(222,47%,11%)]">
        <div className="max-w-3xl mx-auto text-center">
          <Award className="h-12 w-12 text-amber-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white mb-4">Start Your Academic Journey</h2>
          <p className="text-slate-300 mb-8">Applications for the 2025-26 academic year are now open. Secure your place today.</p>
          <Link href="/apply">
            <a className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-10 py-4 rounded-lg text-base transition-colors inline-block">
              Apply for Admission
            </a>
          </Link>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-400 text-sm py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <GraduationCap className="h-4 w-4 text-amber-400" />
          <span className="text-white font-semibold text-base">Greenfield College of Arts & Science</span>
        </div>
        <p>Established 1985 | Academic Excellence | All Rights Reserved</p>
      </footer>
    </div>
  );
}
