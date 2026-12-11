import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, ArrowUpDown, BookOpen } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { MaterialCard } from '../components/MaterialCard';
import { CardSkeleton } from '../components/Skeletons';

export function MaterialsPage() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  usePageMeta({
    title: 'Free English Study Materials & PDFs',
    description:
      'Browse free English grammar notes, spoken English guides, vocabulary PDFs, and practice sets by Naval Sir at MERIT EDUCATION.',
    canonicalPath: '/materials',
  });

  useEffect(() => {
    api
      .get('/categories?type=MATERIAL')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setBookmarkedIds(new Set());
      return;
    }
    api
      .get('/student/bookmarks')
      .then((res) => {
        const ids = new Set((res.bookmarks || []).map((b) => b.materialId));
        setBookmarkedIds(ids);
      })
      .catch(() => {});
  }, [user]);

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
        sort,
      });
      if (search.trim()) params.set('search', search.trim());
      if (categorySlug) params.set('category', categorySlug);

      const res = await api.get(`/materials?${params.toString()}`);
      setMaterials(res.materials || []);
      setPagination(res.pagination || { total: 0, totalPages: 1 });
    } catch {
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, categorySlug]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMaterials();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchMaterials]);

  const handleToggleBookmark = async (materialId) => {
    try {
      if (bookmarkedIds.has(materialId)) {
        await api.delete(`/student/bookmarks/${materialId}`);
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          next.delete(materialId);
          return next;
        });
      } else {
        await api.post('/student/bookmarks', { materialId });
        setBookmarkedIds((prev) => new Set(prev).add(materialId));
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-[#102D59] p-6 text-white sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFD600]">
              <BookOpen className="h-3.5 w-3.5" />
              100% Free PDF Library
            </span>
            <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-4xl">
              Study Materials &amp; Notes
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
              Preview sample PDFs instantly without logging in. Sign in with a free student account to read and download complete study materials.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-center">
            <p className="text-2xl font-extrabold text-[#FFD600]">{pagination.total || 0}</p>
            <p className="text-xs text-slate-200">Published PDFs</p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search grammar, vocabulary, spoken English..."
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-sm text-[#172554] outline-none transition focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>

        <div className="relative md:col-span-4">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <select
            value={categorySlug}
            onChange={(e) => {
              setCategorySlug(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-sm text-[#172554] outline-none transition focus:border-[#1D4ED8] focus:bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="relative md:col-span-3">
          <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-sm text-[#172554] outline-none transition focus:border-[#1D4ED8] focus:bg-white"
          >
            <option value="newest">Latest Uploads</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title (A–Z)</option>
            <option value="popular">Most Downloaded</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={6} />
        ) : materials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-[#102D59]">No study materials found</p>
            <p className="mt-1 text-sm text-[#64748B]">
              Try clearing your search or selecting a different category.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                isBookmarked={bookmarkedIds.has(material.id)}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#102D59] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-sm font-medium text-[#64748B]">
            Page {page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#102D59] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
