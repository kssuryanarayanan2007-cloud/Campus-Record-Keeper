import { useAuth } from "@/lib/auth-context";
import { useGetStudents, useGetStudentSummary, getGetStudentSummaryQueryKey } from "@workspace/api-client-react";
import { BookOpen, Users, Award, BarChart3, Bell } from "lucide-react";
import { useEffect, useState } from "react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState<number | null>(null);

  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudentId(s.id);
    }
  }, [students, user]);

  const { data: summary } = useGetStudentSummary(studentId!, {
    query: {
      queryKey: getGetStudentSummaryQueryKey(studentId!),
      enabled: !!studentId,
    },
  });

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Welcome back, {user?.name?.split(" ")[0]}</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {summary?.student.departmentName} | Semester {summary?.student.semester} | {summary?.student.registerNo}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Subjects", value: summary?.subjectCount ?? "—", icon: BookOpen, color: "bg-blue-50 text-blue-600" },
          { label: "Attendance", value: summary ? `${summary.attendanceAvg.toFixed(1)}%` : "—", icon: BarChart3, color: "bg-amber-50 text-amber-600" },
          { label: "Total Credits", value: summary?.totalCredits ?? "—", icon: Award, color: "bg-emerald-50 text-emerald-600" },
          { label: "Certificates", value: summary?.certificateCount ?? "—", icon: Users, color: "bg-purple-50 text-purple-600" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className={`inline-flex p-2 rounded-lg ${card.color} mb-3`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{card.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{card.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Marks */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-slate-500" /> Recent Marks
          </h2>
          {summary?.recentMarks && summary.recentMarks.length > 0 ? (
            <div className="space-y-3">
              {summary.recentMarks.map((m) => (
                <div key={m.id} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{m.subjectName}</div>
                    <div className="text-xs text-slate-400">Total: {m.total ?? "—"}</div>
                  </div>
                  <span className={`text-sm font-bold px-2.5 py-1 rounded-full ${
                    m.grade === "O" ? "bg-emerald-100 text-emerald-700" :
                    m.grade === "A+" ? "bg-blue-100 text-blue-700" :
                    m.grade === "A" ? "bg-slate-100 text-slate-700" : "bg-red-100 text-red-700"
                  }`}>{m.grade ?? "—"}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No marks recorded yet</p>
          )}
        </div>

        {/* Announcements */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Bell className="h-4 w-4 text-slate-500" /> Announcements
          </h2>
          {summary?.announcements && summary.announcements.length > 0 ? (
            <div className="space-y-3">
              {summary.announcements.map((a) => (
                <div key={a.id} className="flex gap-3 py-2 border-b border-slate-50 last:border-0">
                  <div className="w-1.5 h-full bg-amber-400 rounded-full shrink-0 mt-1 self-start"></div>
                  <div>
                    <div className="text-sm font-medium text-slate-900 leading-tight">{a.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{new Date(a.createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No announcements</p>
          )}
        </div>
      </div>
    </div>
  );
}
