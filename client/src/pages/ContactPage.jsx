import { useState } from 'react';
import { Phone, MapPin, MessageCircle, ExternalLink, Send, CheckCircle2, Mail } from 'lucide-react';
import { api } from '../services/api';
import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';

export function ContactPage() {
  const { settings } = useSiteSettings();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  usePageMeta({
    title: 'Contact Merit Education',
    description: `Contact ${settings.instituteName} (${settings.teacherName}) at ${settings.address}. Phone: ${settings.phone}.`,
    canonicalPath: '/contact',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await api.post('/contact', form);
      setStatus({ type: 'success', message: res.message || 'Your message has been sent!' });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not send message.' });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (settings.whatsapp || settings.phone || '').replace(/\D/g, '');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="inline-block rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          Contact Us
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#102D59] sm:text-4xl">
          Get in Touch with {settings.instituteName}
        </h1>
        <p className="mt-3 text-base text-[#64748B]">
          Have a question about study materials, online quizzes, or institute classes? Reach out directly via phone, WhatsApp, or the inquiry form below.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Contact Info Cards */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#102D59]">Phone Number</h2>
                <a
                  href={`tel:${settings.phone}`}
                  className="mt-1 inline-block text-lg font-bold text-[#1D4ED8] hover:underline"
                >
                  {settings.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#102D59]">WhatsApp Contact</h2>
                <p className="mt-1 text-sm text-[#64748B]">Quick support for students</p>
                <a
                  href={`https://wa.me/91${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  Message on WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#102D59]">Institute Address</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#64748B]">{settings.address}</p>
                {settings.mapUrl && (
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {settings.email && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-[#102D59]">Email</h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 inline-block text-sm font-semibold text-[#1D4ED8] hover:underline"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <h2 className="font-heading text-xl font-bold text-[#102D59]">Send a Message</h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Fill out the form and our team will review your inquiry.
          </p>

          {status.message && (
            <div
              className={`mt-5 flex items-center gap-2 rounded-xl p-4 text-sm font-medium ${
                status.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-rose-50 text-rose-800'
              }`}
            >
              {status.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#102D59]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#102D59]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#102D59]">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#102D59]">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="e.g. Spoken English batch inquiry"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#102D59]">
                Message *
              </label>
              <textarea
                rows={5}
                required
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Write your question or feedback here..."
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              <Send className="h-4 w-4 text-[#FFD600]" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
