import { Link } from 'react-router-dom';
import { MapPin, Phone, BookOpen, Compass, Target, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { TeacherPortrait } from '../components/TeacherPortrait';

export function AboutPage() {
  const { settings } = useSiteSettings();

  usePageMeta({
    title: `About ${settings.teacherName} & ${settings.instituteName}`,
    description: `Learn about ${settings.teacherName} and ${settings.instituteName} in Dumra, Sitamarhi, Bihar — our English teaching focus, philosophy, and free learning mission.`,
    canonicalPath: '/about',
  });

  const subjects = (settings.teachingSubjects || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-block rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          About Us
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#102D59] sm:text-4xl">
          {settings.instituteName}
        </h1>
        <p className="mt-3 text-base text-[#64748B] sm:text-lg">
          {settings.tagline} — Free English learning resources and guided practice for every student.
        </p>
      </div>

      {/* Teacher Profile */}
      <section className="mt-10 grid items-start gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <TeacherPortrait
            photoUrl={settings.teacherPhotoUrl}
            teacherName={settings.teacherName}
            className="aspect-[4/5] w-full max-w-sm mx-auto"
          />
        </div>

        <div className="lg:col-span-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Teacher Profile
          </span>
          <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
            {settings.teacherName}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#64748B]">{settings.teacherIntro}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-[#F5F8FC] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#102D59]">
                Qualifications
              </p>
              <p className="mt-1.5 text-sm text-[#172554]">
                {settings.teacherQualifications || 'Details can be updated from the Admin Panel.'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F5F8FC] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#102D59]">
                Experience
              </p>
              <p className="mt-1.5 text-sm text-[#172554]">
                {settings.teacherExperience || 'Details can be updated from the Admin Panel.'}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#102D59]">
              <BookOpen className="h-4 w-4 text-[#1D4ED8]" />
              Teaching Subjects
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {subjects.map((subject) => (
                <span
                  key={subject}
                  className="rounded-full bg-[#102D59]/8 px-3.5 py-1.5 text-xs font-semibold text-[#102D59]"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>

          {settings.teacherPhilosophy && (
            <div className="mt-6 rounded-2xl border-l-4 border-[#FFD600] bg-[#102D59] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FFD600]">
                Teaching Philosophy
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-100">
                &ldquo;{settings.teacherPhilosophy}&rdquo;
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Institute Overview */}
      <section className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
            <Compass className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-heading text-lg font-bold text-[#102D59]">
            Institute Introduction
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            {settings.instituteIntro}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
            <Target className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-heading text-lg font-bold text-[#102D59]">
            Educational Mission
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            {settings.instituteMission}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-heading text-lg font-bold text-[#102D59]">
            Institute Location
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{settings.address}</p>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#102D59]">
            <Phone className="h-4 w-4 text-[#1D4ED8]" />
            {settings.phone}
          </p>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link
          to="/materials"
          className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          Explore Free Study Materials
          <ArrowRight className="h-4 w-4 text-[#FFD600]" />
        </Link>
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#102D59] transition hover:bg-slate-50"
        >
          Practice Online Quizzes
        </Link>
      </div>
    </div>
  );
}
