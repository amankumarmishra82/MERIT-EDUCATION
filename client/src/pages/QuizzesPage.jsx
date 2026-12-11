import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, ArrowUpDown, BrainCircuit } from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';
import { QuizCard } from '../components/QuizCard';
import { CardSkeleton } from '../components/Skeletons';

export function QuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  usePageMeta({
    title: 'Free Online English Quizzes',
    description:
      'Practice English grammar, tenses, vocabulary, prepositions, and comprehension with free timed MCQ quizzes at MERIT EDUCATION.',
    canonicalPath: '/quizzes',
  });

  useEffect(() => {
    api
      .get('/categories?type=QUIZ')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
        sort,
      });
      if (search.trim()) params.set('search', search.trim());
      if (categorySlug) params.set('category', categorySlug);

      const res = await api.get(`/quizzes?${params.toString()}`);
      setQuizzes(res.quizzes || []);
      setPagination(res.pagination || { total: 0, totalPages: 1 });
    } catch {
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, categorySlug]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuizzes();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchQuizzes]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-[#102D59] p-6 text-white sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFD600]">
              <BrainCircuit className="h-3.5 w-3.5" />
              Interactive Practice Tests
            </span>
            <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-4xl">
              Online English Quizzes
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
              Practice free MCQ tests with real-time countdown timers, question palettes, instant scoring, and answer explanations.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-center">
            <p className="text-2xl font-extrabold text-[#FFD600]">{pagination.total || 0}</p>
            <p className="text-xs text-slate-200">Active Quizzes</p>
          </div>
        </div>
      </div>

      {/* Filters */}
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
            placeholder="Search quizzes by topic or title..."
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
            <option value="">All Quiz Categories</option>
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
            <option value="newest">Latest Quizzes</option>
            <option value="popular">Most Attempted</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={6} />
        ) : quizzes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-semibold text-[#102D59]">No quizzes found</p>
            <p className="mt-1 text-sm text-[#64748B]">
              Try adjusting your search or category filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        )}
      </div>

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
