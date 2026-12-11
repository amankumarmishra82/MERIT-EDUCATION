import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';

export function PrivacyPolicyPage() {
  const { settings } = useSiteSettings();

  usePageMeta({
    title: 'Privacy Policy',
    description: `Privacy Policy for ${settings.instituteName} free English learning platform.`,
    canonicalPath: '/privacy-policy',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <h1 className="font-heading text-3xl font-extrabold text-[#102D59]">Privacy Policy</h1>
        <p className="mt-2 text-sm text-[#64748B]">{settings.instituteName} &bull; {settings.address}</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#172554]">
          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">1. Information We Collect</h2>
            <p className="mt-2 text-[#64748B]">
              When you create a free student account on {settings.instituteName}, we collect your full name, email address, and encrypted password hash, along with your quiz attempts, saved bookmarks, and PDF download history to power your personal student dashboard.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">2. How We Use Your Information</h2>
            <p className="mt-2 text-[#64748B]">
              Your account details are strictly used for authentication, email verification, password recovery, providing access to free study materials, and tracking your quiz progress. We never sell or rent student data, and there are no paid subscriptions or payment processing features on this platform.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">3. Cookies &amp; Security</h2>
            <p className="mt-2 text-[#64748B]">
              We use secure HTTP-only authentication cookies to maintain your login session safely. Passwords are encrypted using bcrypt and are never stored in plaintext.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-bold text-[#102D59]">4. Contact</h2>
            <p className="mt-2 text-[#64748B]">
              For questions regarding your account or privacy, contact us at {settings.phone} or visit {settings.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
