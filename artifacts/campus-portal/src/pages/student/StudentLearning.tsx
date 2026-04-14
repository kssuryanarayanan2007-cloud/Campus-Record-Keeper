import { useAuth } from "@/lib/auth-context";
import { useGetStudents, useGetLearningRecords, getGetLearningRecordsQueryKey } from "@workspace/api-client-react";
import { useEffect, useState } from "react";

const categoryColors: Record<string, string> = {
  "workshop": "bg-blue-100 text-blue-700",
  "online-course": "bg-purple-100 text-purple-700",
  "lab": "bg-emerald-100 text-emerald-700",
  "mini-project": "bg-amber-100 text-amber-700",
  "seminar": "bg-indigo-100 text-indigo-700",
  "internship": "bg-rose-100 text-rose-700",
  "skill-badge": "bg-teal-100 text-teal-700",
  "other": "bg-slate-100 text-slate-700",
};

export default function StudentLearning() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState<number | null>(null);
  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudentId(s.id);
    }
  }, [students, user]);

  const { data: records } = useGetLearningRecords(
    { studentId: studentId ?? undefined },
    { query: { queryKey: getGetLearningRecordsQueryKey({ studentId: studentId ?? undefined }), enabled: !!studentId } }
  );

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-6">My Learning Records</h1>
      <div className="space-y-3">
        {records && records.length > 0 ? records.map((rec) => (
          <div key={rec.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-start">
            <div className="flex gap-4 items-start">
              <div>
                <div className="font-semibold text-slate-900 text-sm">{rec.title}</div>
                {rec.description && <div className="text-xs text-slate-500 mt-0.5">{rec.description}</div>}
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[rec.category] || categoryColors["other"]}`}>
                    {rec.category.replace("-", " ")}
                  </span>
                  {rec.date && <span className="text-xs text-slate-400">{new Date(rec.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>}
                </div>
              </div>
            </div>
            {rec.score != null && (
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-slate-900">{rec.score}</div>
                <div className="text-xs text-slate-400">score</div>
              </div>
            )}
          </div>
        )) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
            No learning records found
          </div>
        )}
      </div>
    </div>
  );
}
