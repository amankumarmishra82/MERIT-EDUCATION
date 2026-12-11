import { Link } from 'react-router-dom';
import { FileText, Calendar, Eye, LockOpen, Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function MaterialCard({ material, isBookmarked = false, onToggleBookmark }) {
  const { user } = useAuth();
  const formattedDate = material.createdAt
    ? new Date(material.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {material.thumbnailUrl ? (
          <img
            src={material.thumbnailUrl}
            alt={material.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#102D59] to-[#1D4ED8] p-4 text-center text-white">
            <FileText className="h-10 w-10 text-[#FFD600]" />
            <span className="mt-2 line-clamp-1 text-xs font-semibold uppercase tracking-wider text-slate-200">
              {material.category?.name || 'Study PDF'}
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#102D59] shadow-sm">
            {material.category?.name || 'Study Material'}
          </span>
        </div>

        {user && onToggleBookmark && (
          <button
            type="button"
            onClick={() => onToggleBookmark(material.id)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Save material'}
            className={`absolute right-3 top-3 rounded-full p-2 shadow-sm transition ${
              isBookmarked
                ? 'bg-[#FFD600] text-[#102D59]'
                : 'bg-white/95 text-[#64748B] hover:text-[#102D59]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-heading text-lg font-bold text-[#102D59]">
          <Link to={`/materials/${material.slug}`} className="hover:text-[#1D4ED8]">
            {material.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#64748B]">
          {material.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1 font-medium">
            <FileText className="h-3.5 w-3.5 text-[#1D4ED8]" />
            {material.pageCount || 1} {material.pageCount === 1 ? 'page' : 'pages'}
          </span>
          {formattedDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
              {formattedDate}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {material.hasSample ? (
            <Link
              to={`/materials/${material.slug}?mode=sample`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#102D59]/20 bg-[#F5F8FC] px-3 py-2 text-xs font-semibold text-[#102D59] transition hover:bg-[#102D59]/5"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Sample
            </Link>
          ) : (
            <Link
              to={`/materials/${material.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-slate-100"
            >
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Link>
          )}

          <Link
            to={user ? `/materials/${material.slug}?mode=full` : `/login?next=/materials/${material.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#102D59] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
          >
            <LockOpen className="h-3.5 w-3.5 text-[#FFD600]" />
            Access Full PDF
          </Link>
        </div>
      </div>
    </article>
  );
}
