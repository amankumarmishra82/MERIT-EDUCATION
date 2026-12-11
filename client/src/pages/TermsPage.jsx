import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';

export function TermsPage() {
  const { settings } = useSiteSettings();

  usePageMeta({
    title: 'Terms & Conditions',
    description: `Terms and Conditions for using ${settings.instituteName} free educational resources and quizzes.`,
    canonicalPath: '/terms',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <h1 className="font-heading text-3xl font-extrabold text-[#102D59]">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-[#64748B]">{settings.instituteName} &bull; Guided by {settings.teacherName}</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#172554]">
          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">1. Free Educational Access</h2>
            <p className="mt-2 text-[#64748B]">
              All study materials, sample previews, full PDFs, and online MCQ quizzes provided on {settings.instituteName} are completely free for students for personal educational use.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">2. Acceptable Use</h2>
            <p className="mt-2 text-[#64748B]">
              Students may download and print study materials for personal learning. Redistributing, reselling, or commercially republishing materials without permission from {settings.instituteName} is not permitted.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">3. Online Quizzes &amp; Accounts</h2>
            <p className="mt-2 text-[#64748B]">
              Quiz timers and scoring are enforced on the server to ensure fair practice. Students are responsible for keeping their login credentials confidential.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
