import { useAuth } from "@/lib/auth-context";
import { useGetStudents, useGetAttendance, getGetAttendanceQueryKey } from "@workspace/api-client-react";
import { useEffect, useState } from "react";

export default function StudentAttendance() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState<number | null>(null);
  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudentId(s.id);
    }
  }, [students, user]);

  const { data: attendance } = useGetAttendance(
    { studentId: studentId ?? undefined },
    { query: { queryKey: getGetAttendanceQueryKey({ studentId: studentId ?? undefined }), enabled: !!studentId } }
  );

  const pctColor = (p: number) => p >= 75 ? "bg-emerald-500" : p >= 60 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-6">My Attendance</h1>
      <div className="space-y-4">
        {attendance && attendance.length > 0 ? attendance.map((att) => (
          <div key={att.id} className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-semibold text-slate-900">{att.subjectName || `Subject ${att.subjectId}`}</div>
                <div className="text-sm text-slate-500">{att.attendedClasses} / {att.totalClasses} classes attended</div>
              </div>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                att.percentage >= 75 ? "bg-emerald-100 text-emerald-700" :
                att.percentage >= 60 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
              }`}>{att.percentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div className={`h-2 rounded-full ${pctColor(att.percentage)} transition-all`}
                style={{ width: `${Math.min(att.percentage, 100)}%` }} />
            </div>
            {att.percentage < 75 && (
              <p className="text-xs text-red-600 mt-2 font-medium">Below required 75% attendance threshold</p>
            )}
          </div>
        )) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
            No attendance records found
          </div>
        )}
      </div>
    </div>
  );
}
