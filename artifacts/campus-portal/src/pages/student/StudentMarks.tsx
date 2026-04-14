import { useAuth } from "@/lib/auth-context";
import { useGetStudents, useGetMarks, getGetMarksQueryKey } from "@workspace/api-client-react";
import { useEffect, useState } from "react";

export default function StudentMarks() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState<number | null>(null);
  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudentId(s.id);
    }
  }, [students, user]);

  const { data: marks } = useGetMarks(
    { studentId: studentId ?? undefined },
    { query: { queryKey: getGetMarksQueryKey({ studentId: studentId ?? undefined }), enabled: !!studentId } }
  );

  const gradeColor = (g: string | null) => {
    if (g === "O") return "text-emerald-700 bg-emerald-100";
    if (g === "A+") return "text-blue-700 bg-blue-100";
    if (g === "A") return "text-slate-700 bg-slate-100";
    if (g === "B+" || g === "B") return "text-amber-700 bg-amber-100";
    return "text-red-700 bg-red-100";
  };

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-6">My Marks</h1>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {["Subject", "Internal 1", "Internal 2", "Assignment", "Model Exam", "Semester Exam", "Total", "Grade"].map((h) => (
                <th key={h} className="text-left px-4 py-3 font-medium text-slate-600 text-xs uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {marks && marks.length > 0 ? marks.map((m) => (
              <tr key={m.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{m.subjectName || `Subject ${m.subjectId}`}</td>
                <td className="px-4 py-3 text-slate-600">{m.internal1 ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{m.internal2 ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{m.assignment ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{m.modelExam ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{m.semesterExam ?? "—"}</td>
                <td className="px-4 py-3 font-bold text-slate-900">{m.total ?? "—"}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${gradeColor(m.grade)}`}>{m.grade ?? "—"}</span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-slate-400 text-sm">No marks recorded yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
