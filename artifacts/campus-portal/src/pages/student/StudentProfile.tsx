import { useAuth } from "@/lib/auth-context";
import { useGetStudents } from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import { User } from "lucide-react";
import type { StudentProfile } from "@workspace/api-client-react";

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudent(s);
    }
  }, [students, user]);

  const Field = ({ label, value }: { label: string; value?: string | number | null }) => (
    <div>
      <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900">{value || "—"}</dd>
    </div>
  );

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-6">My Profile</h1>
      {student && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center">
                <User className="h-7 w-7 text-slate-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{student.name}</h2>
                <p className="text-sm text-slate-500">{student.registerNo}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <Field label="Email" value={student.email} />
              <Field label="Department" value={student.departmentName} />
              <Field label="Course" value={student.courseName} />
              <Field label="Year" value={student.year} />
              <Field label="Semester" value={student.semester} />
              <Field label="Admission Year" value={student.admissionYear} />
              <Field label="Gender" value={student.gender} />
              <Field label="Date of Birth" value={student.dob} />
              <Field label="Status" value={student.status} />
            </dl>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Guardian Information</h3>
            <dl className="grid grid-cols-2 gap-6">
              <Field label="Guardian Name" value={student.guardianName} />
              <Field label="Guardian Phone" value={student.guardianPhone} />
            </dl>
          </div>
          {student.address && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-semibold text-slate-900 mb-4">Address</h3>
              <p className="text-sm text-slate-600">{student.address}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
