import { useAuth } from "@/lib/auth-context";
import { useGetStudents, useGetCertificates, getGetCertificatesQueryKey } from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import { Award, GraduationCap, CheckCircle, Clock } from "lucide-react";

export default function StudentCertificates() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState<number | null>(null);
  const { data: students } = useGetStudents({}, { query: { enabled: !!user } });

  useEffect(() => {
    if (students && user) {
      const s = students.find((s) => s.email === user.email);
      if (s) setStudentId(s.id);
    }
  }, [students, user]);

  const { data: certificates } = useGetCertificates(
    { studentId: studentId ?? undefined },
    { query: { queryKey: getGetCertificatesQueryKey({ studentId: studentId ?? undefined }), enabled: !!studentId } }
  );

  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-6">My Certificates</h1>
      <div className="space-y-4">
        {certificates && certificates.length > 0 ? certificates.map((cert) => (
          <div key={cert.id} className={`bg-white border-2 rounded-xl p-6 ${cert.status === "issued" ? "border-emerald-200" : "border-slate-200"}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Award className={`h-6 w-6 ${cert.status === "issued" ? "text-emerald-500" : "text-slate-400"}`} />
                <div>
                  <h3 className="font-semibold text-slate-900">Load Certificate — Semester {cert.semester}</h3>
                  <p className="text-sm text-slate-500">{cert.academicYear}</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                cert.status === "issued" ? "bg-emerald-100 text-emerald-700" :
                cert.status === "approved" ? "bg-blue-100 text-blue-700" :
                cert.status === "pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
              }`}>
                {cert.status === "issued" ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {cert.status.charAt(0).toUpperCase() + cert.status.slice(1)}
              </span>
            </div>

            {cert.status === "issued" && (
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-4">
                <div className="text-center border-b border-slate-200 pb-3 mb-3">
                  <div className="flex items-center justify-center gap-2 text-slate-900 font-bold text-sm">
                    <GraduationCap className="h-4 w-4 text-amber-500" />
                    Greenfield College of Arts & Science
                  </div>
                  <p className="text-xs text-slate-500">Certificate No: {cert.certificateNo}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div><span className="text-slate-500 text-xs">Student</span><p className="font-medium">{cert.studentName}</p></div>
                  <div><span className="text-slate-500 text-xs">Register No.</span><p className="font-medium font-mono text-xs">{cert.registerNo}</p></div>
                  <div><span className="text-slate-500 text-xs">Department</span><p className="font-medium">{cert.departmentName}</p></div>
                  <div><span className="text-slate-500 text-xs">Total Credits</span><p className="font-medium">{cert.totalCredits ?? "—"}</p></div>
                </div>
                {cert.subjects && (
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">Subjects</p>
                    {(cert.subjects as {name:string;code:string;credits:number}[]).map((s) => (
                      <div key={s.code} className="flex justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                        <span>{s.name} ({s.code})</span>
                        <span className="font-medium">{s.credits} cr</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {cert.status !== "issued" && (
              <p className="text-sm text-slate-500 mt-2">
                {cert.status === "pending" ? "Awaiting admin review and approval." : "Approved — waiting for final issuance."}
              </p>
            )}
          </div>
        )) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
            No certificates found
          </div>
        )}
      </div>
    </div>
  );
}
