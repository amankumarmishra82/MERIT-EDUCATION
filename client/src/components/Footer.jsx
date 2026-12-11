import { Link } from 'react-router-dom';
import { Phone, MapPin, Mail, BookOpen, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { useSiteSettings } from '../contexts/SiteSettingsContext';

export function Footer() {
  const { settings } = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-[#102D59] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div>
            <Logo light showTagline tagline={settings.tagline} />
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {settings.instituteIntro}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FFD600]">
              <BookOpen className="h-3.5 w-3.5" />
              100% Free Learning Resources
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/materials" className="text-slate-300 transition hover:text-[#FFD600]">
                  Study Materials (PDFs)
                </Link>
              </li>
              <li>
                <Link to="/quizzes" className="text-slate-300 transition hover:text-[#FFD600]">
                  Online MCQ Quizzes
                </Link>
              </li>
              <li>
                <Link to="/updates" className="text-slate-300 transition hover:text-[#FFD600]">
                  Important Updates
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-300 transition hover:text-[#FFD600]">
                  About {settings.teacherName}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 transition hover:text-[#FFD600]">
                  Contact Institute
                </Link>
              </li>
            </ul>
          </div>

          {/* Student & Legal */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Student Portal</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/signup" className="text-slate-300 transition hover:text-[#FFD600]">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-300 transition hover:text-[#FFD600]">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-300 transition hover:text-[#FFD600]">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="text-slate-300 transition hover:text-[#FFD600]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-300 transition hover:text-[#FFD600]">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Visit &amp; Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD600]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FFD600]" />
                <a href={`tel:${settings.phone}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#FFD600]" />
                <a
                  href={`https://wa.me/91${(settings.whatsapp || settings.phone).replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp Support
                </a>
              </li>
              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#FFD600]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>
            &copy; {year} {settings.instituteName}. Guided by {settings.teacherName}. All educational resources are free.
          </p>
          <p className="text-slate-400">{settings.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
