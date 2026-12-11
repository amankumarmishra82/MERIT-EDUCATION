import { useState } from 'react';
import { UserCheck } from 'lucide-react';

export function TeacherPortrait({ photoUrl, teacherName = 'Naval Sir', className = '' }) {
  const [imgError, setImgError] = useState(false);

  if (photoUrl && !imgError) {
    return (
      <div className={`overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg ${className}`}>
        <img
          src={photoUrl}
          alt={`${teacherName} — Merit Education`}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-[#102D59]/15 bg-gradient-to-br from-[#102D59] to-[#1D4ED8] p-6 text-center text-white shadow-lg ${className}`}
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#FFD600] bg-white/10 text-3xl font-extrabold tracking-tight text-[#FFD600]">
        NS
      </div>
      <div className="mt-4 flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FFD600]">
        <UserCheck className="h-3.5 w-3.5" />
        Faculty Mentor
      </div>
      <p className="mt-2 font-heading text-xl font-bold text-white">{teacherName}</p>
      <p className="mt-1 text-xs text-slate-200">MERIT EDUCATION</p>
    </div>
  );
}
