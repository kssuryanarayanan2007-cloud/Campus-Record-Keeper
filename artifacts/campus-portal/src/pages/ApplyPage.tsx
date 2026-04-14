import { useState } from "react";
import { useCreateApplication } from "@workspace/api-client-react";
import PublicNav from "@/components/PublicNav";
import { CheckCircle } from "lucide-react";

export default function ApplyPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    applicantName: "", email: "", phone: "",
    coursePreference: "", parentName: "", parentPhone: "",
    address: "", community: "", academicDetails: "",
  });

  const createApp = useCreateApplication();

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await createApp.mutateAsync(form);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNav />
        <div className="max-w-xl mx-auto px-4 py-24 text-center">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Application Submitted!</h2>
          <p className="text-slate-500">Your application has been received. You will be notified by email once reviewed by our admissions team.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Apply for Admission</h1>
        <p className="text-slate-500 mb-8">Fill out the form below to apply for 2025-26</p>

        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${s <= step ? "bg-amber-500 text-slate-900" : "bg-slate-200 text-slate-500"}`}>{s}</div>
              {s < 3 && <div className={`h-px w-16 ${s < step ? "bg-amber-400" : "bg-slate-200"}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          {step === 1 && (
            <>
              <h2 className="font-semibold text-slate-900">Personal Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700 block mb-1">Full Name</label>
                  <input name="applicantName" value={form.applicantName} onChange={handleChange} required
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Email</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700 block mb-1">Address</label>
                  <textarea name="address" value={form.address} onChange={handleChange} rows={2}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Community</label>
                  <select name="community" value={form.community} onChange={handleChange}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                    <option value="">Select</option>
                    <option>General</option>
                    <option>OBC</option>
                    <option>SC</option>
                    <option>ST</option>
                  </select>
                </div>
              </div>
              <button type="button" onClick={() => setStep(2)}
                className="mt-2 bg-amber-500 text-slate-900 font-semibold px-6 py-2.5 rounded-md text-sm">
                Continue
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-semibold text-slate-900">Academic & Parent Details</h2>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Course Preference</label>
                <select name="coursePreference" value={form.coursePreference} onChange={handleChange} required
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="">Select a course</option>
                  <option>B.Sc Computer Science</option>
                  <option>B.E Computer Science</option>
                  <option>B.E Electronics</option>
                  <option>B.Sc Mathematics</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Academic Details</label>
                <textarea name="academicDetails" value={form.academicDetails} onChange={handleChange} rows={2}
                  placeholder="HSC - 90%, SSLC - 92%"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Parent Name</label>
                  <input name="parentName" value={form.parentName} onChange={handleChange}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Parent Phone</label>
                  <input name="parentPhone" value={form.parentPhone} onChange={handleChange}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setStep(1)}
                  className="border border-slate-300 text-slate-700 font-semibold px-6 py-2.5 rounded-md text-sm">
                  Back
                </button>
                <button type="button" onClick={() => setStep(3)}
                  className="bg-amber-500 text-slate-900 font-semibold px-6 py-2.5 rounded-md text-sm">
                  Continue
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-semibold text-slate-900">Review & Submit</h2>
              <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-slate-500">Name</span><span className="font-medium">{form.applicantName}</span>
                  <span className="text-slate-500">Email</span><span className="font-medium">{form.email}</span>
                  <span className="text-slate-500">Phone</span><span className="font-medium">{form.phone}</span>
                  <span className="text-slate-500">Course</span><span className="font-medium">{form.coursePreference}</span>
                  <span className="text-slate-500">Community</span><span className="font-medium">{form.community || "—"}</span>
                  <span className="text-slate-500">Parent</span><span className="font-medium">{form.parentName || "—"}</span>
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setStep(2)}
                  className="border border-slate-300 text-slate-700 font-semibold px-6 py-2.5 rounded-md text-sm">
                  Back
                </button>
                <button type="submit" disabled={createApp.isPending}
                  className="bg-amber-500 text-slate-900 font-semibold px-6 py-2.5 rounded-md text-sm disabled:opacity-60">
                  {createApp.isPending ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
