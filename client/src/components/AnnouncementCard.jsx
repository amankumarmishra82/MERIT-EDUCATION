import { Link } from 'react-router-dom';
import { Bell, Calendar, AlertCircle, ArrowRight } from 'lucide-react';

export function AnnouncementCard({ announcement }) {
  const publishDate = announcement.publishDate
    ? new Date(announcement.publishDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  const expiryDate = announcement.expiryDate
    ? new Date(announcement.expiryDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
        announcement.isImportant ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {announcement.isImportant ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            <AlertCircle className="h-3.5 w-3.5" />
            Important
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#102D59]">
            <Bell className="h-3.5 w-3.5 text-[#1D4ED8]" />
            General Notice
          </span>
        )}

        <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
          <Calendar className="h-3.5 w-3.5" />
          {publishDate}
        </span>
      </div>

      <h3 className="mt-3 line-clamp-2 font-heading text-lg font-bold text-[#102D59]">
        <Link to={`/updates/${announcement.id}`} className="hover:text-[#1D4ED8]">
          {announcement.title}
        </Link>
      </h3>

      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#64748B]">
        {announcement.description}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        {expiryDate ? (
          <span className="text-xs text-[#64748B]">Valid until {expiryDate}</span>
        ) : (
          <span className="text-xs text-[#64748B]">Official Institute Notice</span>
        )}
        <Link
          to={`/updates/${announcement.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          Read more
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
