import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Bell, Calendar, Clock } from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageLoader } from '../components/Skeletons';

export function UpdateDetailPage() {
  const { id } = useParams();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: announcement ? announcement.title : 'Announcement',
    description: announcement ? announcement.description : 'Important update from MERIT EDUCATION.',
    canonicalPath: `/updates/${id}`,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/announcements/${id}`);
        if (active) setAnnouncement(res.announcement);
      } catch (err) {
        if (active) setError(err.message || 'Announcement not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading announcement..." />;

  if (error || !announcement) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="font-heading text-2xl font-bold text-[#102D59]">Notice Not Found</h1>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <Link
            to="/updates"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            All Updates
          </Link>
        </div>
      </div>
    );
  }

  const publishDate = new Date(announcement.publishDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const expiryDate = announcement.expiryDate
    ? new Date(announcement.expiryDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/updates"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Updates
      </Link>

      <article className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          {announcement.isImportant ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-800">
              <AlertCircle className="h-3.5 w-3.5" />
              Important Notice
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-[#102D59]">
              <Bell className="h-3.5 w-3.5 text-[#1D4ED8]" />
              General Notice
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Calendar className="h-3.5 w-3.5" />
            Published {publishDate}
          </span>

          {expiryDate && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <Clock className="h-3.5 w-3.5" />
              Valid until {expiryDate}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
          {announcement.title}
        </h1>

        <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-[#172554]">
          {announcement.description}
        </div>
      </article>
    </div>
  );
}
