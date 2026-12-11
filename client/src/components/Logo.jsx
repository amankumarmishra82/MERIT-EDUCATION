import { GraduationCap } from 'lucide-react';

export function Logo({ light = false, showTagline = false, tagline = 'Learn Today, Lead Tomorrow' }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${
          light ? 'bg-[#FFD600] text-[#102D59]' : 'bg-[#102D59] text-[#FFD600]'
        }`}
      >
        <GraduationCap className="h-6 w-6 stroke-[2.2]" />
      </div>
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1 font-heading text-lg font-extrabold tracking-tight sm:text-xl">
          <span className={light ? 'text-white' : 'text-[#102D59]'}>MERIT</span>
          <span className={light ? 'text-[#FFD600]' : 'text-[#1D4ED8]'}>EDUCATION</span>
        </div>
        {showTagline ? (
          <span className={`mt-1 text-[11px] font-medium ${light ? 'text-slate-300' : 'text-[#64748B]'}`}>
            {tagline}
          </span>
        ) : null}
      </div>
    </div>
  );
}
