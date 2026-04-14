import { useState } from "react";
import { useVerifyCertificate, getVerifyCertificateQueryKey } from "@workspace/api-client-react";
import PublicNav from "@/components/PublicNav";
import { Shield, ShieldCheck, ShieldX, Search, GraduationCap } from "lucide-react";

export default function VerifyPage() {
  const [certNo, setCertNo] = useState("");
  const [searchId, setSearchId] = useState("");

  const { data, isLoading } = useVerifyCertificate(searchId, {
    query: {
      queryKey: getVerifyCertificateQueryKey(searchId),
      enabled: !!searchId,
    },
  });

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchId(certNo.trim());
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <Shield className="h-12 w-12 text-amber-500 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900">Certificate Verification</h1>
          <p className="text-slate-500 mt-2">Enter a certificate number to verify its authenticity</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 mb-8">
          <input
            value={certNo}
            onChange={(e) => setCertNo(e.target.value)}
            placeholder="e.g. CERT-2024-A1B2C3"
            className="flex-1 px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <button type="submit" disabled={!certNo.trim() || isLoading}
            className="bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-900 font-semibold px-6 py-3 rounded-lg text-sm flex items-center gap-2">
            <Search className="h-4 w-4" />
            Verify
          </button>
        </form>

        {isLoading && (
          <div className="text-center py-12 text-slate-500 text-sm">Verifying certificate...</div>
        )}

        {data && !isLoading && (
          <div className={`rounded-xl border-2 p-6 ${data.valid ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
            <div className="flex items-center gap-3 mb-4">
              {data.valid
                ? <ShieldCheck className="h-8 w-8 text-emerald-500" />
                : <ShieldX className="h-8 w-8 text-red-500" />
              }
              <div>
                <h2 className={`font-bold text-lg ${data.valid ? "text-emerald-800" : "text-red-800"}`}>
                  {data.valid ? "Certificate is Valid" : "Certificate Not Found"}
                </h2>
                <p className={`text-sm ${data.valid ? "text-emerald-600" : "text-red-600"}`}>{data.message}</p>
              </div>
            </div>

            {data.valid && data.certificate && (
              <div className="bg-white rounded-lg border border-emerald-200 p-6 mt-4">
                <div className="text-center border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <GraduationCap className="h-5 w-5 text-amber-500" />
                    <span className="font-bold text-slate-900">Greenfield College of Arts & Science</span>
                  </div>
                  <p className="text-xs text-slate-500">Load Certificate</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-slate-500">Student Name</span><p className="font-semibold">{data.certificate.studentName}</p></div>
                  <div><span className="text-slate-500">Register No.</span><p className="font-semibold">{data.certificate.registerNo}</p></div>
                  <div><span className="text-slate-500">Department</span><p className="font-semibold">{data.certificate.departmentName || "—"}</p></div>
                  <div><span className="text-slate-500">Semester</span><p className="font-semibold">{data.certificate.semester}</p></div>
                  <div><span className="text-slate-500">Academic Year</span><p className="font-semibold">{data.certificate.academicYear}</p></div>
                  <div><span className="text-slate-500">Total Credits</span><p className="font-semibold">{data.certificate.totalCredits || "—"}</p></div>
                  <div><span className="text-slate-500">Issue Date</span><p className="font-semibold">{data.certificate.issueDate || "—"}</p></div>
                  <div><span className="text-slate-500">Certificate No.</span><p className="font-semibold font-mono text-xs">{data.certificate.certificateNo}</p></div>
                </div>
                {data.certificate.subjects && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Enrolled Subjects</h3>
                    <div className="space-y-1">
                      {(data.certificate.subjects as {name:string;code:string;credits:number}[]).map((s) => (
                        <div key={s.code} className="flex justify-between text-sm">
                          <span>{s.name} ({s.code})</span>
                          <span className="font-medium">{s.credits} credits</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
                  Verified by Greenfield College Portal
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
