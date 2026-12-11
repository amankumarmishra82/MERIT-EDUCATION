import { useEffect, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { CardSkeleton } from '../components/Skeletons';

export function UpdatesPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterImportant, setFilterImportant] = useState(false);

  usePageMeta({
    title: 'Important Updates & Announcements',
    description:
      'Latest educational announcements, batch notices, and new study material updates from MERIT EDUCATION.',
    canonicalPath: '/updates',
  });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: '50' });
        if (filterImportant) params.set('important', 'true');
        if (search.trim()) params.set('search', search.trim());
        const res = await api.get(`/announcements?${params.toString()}`);
        if (active) setAnnouncements(res.announcements || []);
      } catch {
        if (active) setAnnouncements([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = setTimeout(load, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, filterImportant]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-[#102D59] p-6 text-white sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFD600]">
          <Bell className="h-3.5 w-3.5" />
          Notice Board
        </span>
        <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-4xl">
          Important Updates &amp; Notices
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
          Stay updated with official notices, new study uploads, and upcoming English practice sessions from MERIT EDUCATION.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search announcements..."
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-sm text-[#172554] outline-none focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm font-semibold text-[#102D59]">
          <input
            type="checkbox"
            checked={filterImportant}
            onChange={(e) => setFilterImportant(e.target.checked)}
            className="h-4 w-4 rounded accent-[#102D59]"
          />
          Important Notices Only
        </label>
      </div>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={3} />
        ) : announcements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-[#64748B]">
            No active announcements match your filter.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {announcements.map((item) => (
              <AnnouncementCard key={item.id} announcement={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
