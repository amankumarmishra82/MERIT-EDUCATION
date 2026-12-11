export function Logo({ light = false, showTagline = false, tagline = 'Learn Today, Lead Tomorrow' }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Custom EasyEnglish Emblem */}
      <div
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ring-1 ${
          light
            ? 'bg-gradient-to-br from-[#FFD600] to-[#f5b800] ring-white/20'
            : 'bg-gradient-to-br from-[#102D59] to-[#1D4ED8] ring-[#102D59]/10'
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none" aria-hidden="true">
          {/* Left open book page */}
          <path
            d="M6.5 10.5C6.5 9.119 7.619 8 9 8H17V26.5H9C7.619 26.5 6.5 25.381 6.5 24V10.5Z"
            fill={light ? '#102D59' : '#FFFFFF'}
          />
          {/* Right open book page */}
          <path
            d="M29.5 10.5C29.5 9.119 28.381 8 27 8H19V26.5H27C28.381 26.5 29.5 25.381 29.5 24V10.5Z"
            fill={light ? '#FFFFFF' : '#FFD600'}
          />
          {/* Book lines */}
          <path
            d="M10 13.5H14.2M10 17.5H14.2M10 21.5H13"
            stroke={light ? '#FFD600' : '#102D59'}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Accent Spark */}
          <path
            d="M27.5 4.5L28.6 6.9L31 8L28.6 9.1L27.5 11.5L26.4 9.1L24 8L26.4 6.9L27.5 4.5Z"
            fill={light ? '#102D59' : '#FFD600'}
          />
        </svg>
      </div>

      {/* Stylish Wordmark */}
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline font-heading text-xl font-extrabold tracking-tight sm:text-2xl">
          <span className={light ? 'text-white' : 'text-[#102D59]'}>Easy</span>
          <span
            className={`relative ml-0.5 ${
              light ? 'text-[#FFD600]' : 'text-[#1D4ED8]'
            }`}
          >
            English
            <span
              className={`absolute -bottom-0.5 left-0 h-0.5 w-full rounded-full ${
                light ? 'bg-[#FFD600]/70' : 'bg-[#FFD600]'
              }`}
            />
          </span>
        </div>
        {showTagline ? (
          <span
            className={`mt-1.5 text-[11px] font-medium tracking-wide ${
              light ? 'text-slate-300' : 'text-[#64748B]'
            }`}
          >
            {tagline}
          </span>
        ) : null}
      </div>
    </div>
  );
}
