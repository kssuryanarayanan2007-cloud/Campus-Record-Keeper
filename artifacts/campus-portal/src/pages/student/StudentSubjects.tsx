import { useAuth } from "@/lib/auth-context";
import { useGetStudents, useGetStudentSubjects, getGetStudentSubjectsQueryKey } from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";

export default function StudentSubjects() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState<number | null>(null);
  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudentId(s.id);
    }
  }, [students, user]);

  const { data: subjects } = useGetStudentSubjects(studentId!, {
    query: { queryKey: getGetStudentSubjectsQueryKey(studentId!), enabled: !!studentId },
  });

  const totalCredits = subjects?.reduce((sum, s) => sum + s.credits, 0) ?? 0;

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-slate-900">My Subjects</h1>
        <div className="bg-amber-100 text-amber-800 text-sm font-bold px-4 py-1.5 rounded-full">
          {totalCredits} Total Credits
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {subjects && subjects.length > 0 ? subjects.map((sub) => (
          <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">{sub.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{sub.code}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">Semester {sub.semester}</span>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{sub.credits} credits</span>
              </div>
            </div>
          </div>
        )) : (
          <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
            No subjects enrolled
          </div>
        )}
      </div>
    </div>
  );
}
