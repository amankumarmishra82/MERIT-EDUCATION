import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  Download,
  BrainCircuit,
  CheckSquare,
  Bell,
  Plus,
  BarChart3,
} from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Admin Dashboard',
    description: 'Manage MERIT EDUCATION study PDFs, quizzes, students, and announcements.',
  });

  useEffect(() => {
    Promise.all([api.get('/admin/dashboard'), api.get('/admin/analytics')])
      .then(([dashRes, anaRes]) => {
        setDashboard(dashRes);
        setAnalytics(anaRes.quizPerformance || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !dashboard) return <PageLoader label="Loading admin statistics..." />;

  const statCards = [
    { label: 'Registered Students', value: dashboard.stats.studentCount, icon: Users },
    { label: 'Total PDFs', value: dashboard.stats.materialCount, icon: FileText },
    { label: 'Total Downloads', value: dashboard.stats.downloadCount, icon: Download },
    { label: 'Total Quizzes', value: dashboard.stats.quizCount, icon: BrainCircuit },
    { label: 'Quiz Attempts', value: dashboard.stats.attemptCount, icon: CheckSquare },
    { label: 'Announcements', value: dashboard.stats.announcementCount, icon: Bell },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Platform activity, content metrics, and quiz analytics.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/materials/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102D59] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            <Plus className="h-4 w-4 text-[#FFD600]" />
            Upload PDF
          </Link>
          <Link
            to="/admin/quizzes/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD600] px-4 py-2.5 text-xs font-bold text-[#102D59] hover:bg-[#f0c800]"
          >
            <Plus className="h-4 w-4" />
            Create Quiz
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between text-[#64748B]">
                <span className="text-xs font-semibold">{card.label}</span>
                <Icon className="h-4 w-4 text-[#1D4ED8]" />
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#102D59]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quiz Performance Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#102D59]">
          <BarChart3 className="h-5 w-5 text-[#1D4ED8]" />
          Quiz Performance Analytics
        </h2>
        {analytics.length === 0 ? (
          <p className="mt-4 text-sm text-[#64748B]">No quizzes available yet.</p>
        ) : (
          <div className="mt-5 space-y-4">
            {analytics.map((q) => (
              <div key={q.quizId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#102D59]">
                    {q.title}{' '}
                    <span className="font-normal text-[#64748B]">({q.attemptsCount} attempts)</span>
                  </span>
                  <span className="font-semibold text-[#1D4ED8]">
                    Avg Score: {q.avgPercentage}% &bull; Pass Rate: {q.passRate}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#102D59] to-[#1D4ED8] transition-all"
                    style={{ width: `${Math.min(100, Math.max(2, q.avgPercentage))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lists Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Most Downloaded PDFs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-[#102D59]">Most Downloaded PDFs</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {dashboard.topMaterials.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-semibold text-[#102D59]">{m.title}</p>
                  <p className="text-xs text-[#64748B]">{m.categoryName}</p>
                </div>
                <span className="rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                  {m.downloads} downloads
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Most Attempted Quizzes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-[#102D59]">Most Attempted Quizzes</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {dashboard.topQuizzes.map((q) => (
              <div key={q.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-semibold text-[#102D59]">{q.title}</p>
                  <p className="text-xs text-[#64748B]">
                    {q.categoryName} &bull; {q.questions} questions
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {q.attempts} attempts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Student Registrations */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-[#102D59]">
            Recent Student Registrations
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {dashboard.recentStudents.length === 0 ? (
              <p className="text-sm text-[#64748B]">No registered students yet.</p>
            ) : (
              dashboard.recentStudents.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-[#102D59]">{s.fullName}</p>
                    <p className="text-xs text-[#64748B]">{s.email}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      s.emailVerified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {s.emailVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Quiz Attempts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-[#102D59]">Recent Quiz Attempts</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {dashboard.recentAttempts.length === 0 ? (
              <p className="text-sm text-[#64748B]">No quiz attempts recorded yet.</p>
            ) : (
              dashboard.recentAttempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-[#102D59]">{a.user.fullName}</p>
                    <p className="text-xs text-[#64748B]">{a.quiz.title}</p>
                  </div>
                  <span className="font-bold text-[#1D4ED8]">{a.percentage.toFixed(1)}%</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
