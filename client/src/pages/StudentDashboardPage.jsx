import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  Download,
  Award,
  TrendingUp,
  HelpCircle,
  Bell,
  User,
  Trash2,
  ExternalLink,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageLoader } from '../components/Skeletons';

export function StudentDashboardPage() {
  const { user, setUser, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  usePageMeta({
    title: 'Student Dashboard',
    description: 'Track your saved study PDFs, downloads, and English quiz performance.',
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/dashboard');
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleRemoveBookmark = async (materialId) => {
    try {
      await api.delete(`/student/bookmarks/${materialId}`);
      setData((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.materialId !== materialId),
        stats: { ...prev.stats, savedCount: Math.max(0, prev.stats.savedCount - 1) },
      }));
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      const res = await api.put('/student/profile', profileForm);
      setUser(res.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg(err.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading || !data) {
    return <PageLoader label="Loading your dashboard..." />;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'saved', label: `Saved PDFs (${data.bookmarks.length})` },
    { id: 'downloads', label: `Downloads (${data.downloads.length})` },
    { id: 'quizzes', label: `Quiz History (${data.stats.totalQuizzesAttempted})` },
    { id: 'profile', label: 'My Profile' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#102D59] p-6 text-white sm:p-8">
        <div>
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFD600]">
            Student Learning Portal
          </span>
          <h1 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user?.fullName}!
          </h1>
          <p className="mt-1 text-sm text-slate-200">
            Track your free study materials, bookmarks, and quiz results in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/materials"
            className="rounded-xl bg-[#FFD600] px-4 py-2.5 text-xs font-bold text-[#102D59] hover:bg-[#f0c800]"
          >
            Browse PDFs
          </Link>
          <Link
            to="/quizzes"
            className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            Take a Quiz
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
            Quizzes Attempted
          </div>
          <p className="mt-2 font-heading text-2xl font-extrabold text-[#102D59]">
            {data.stats.totalQuizzesAttempted}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            Average Quiz Score
          </div>
          <p className="mt-2 font-heading text-2xl font-extrabold text-[#102D59]">
            {data.stats.averageScore}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <Award className="h-4 w-4 text-amber-500" />
            Best Quiz Score
          </div>
          <p className="mt-2 font-heading text-2xl font-extrabold text-[#102D59]">
            {data.stats.bestScore}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <Bookmark className="h-4 w-4 text-[#1D4ED8]" />
            Saved Materials
          </div>
          <p className="mt-2 font-heading text-2xl font-extrabold text-[#102D59]">
            {data.stats.savedCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSearchParams({ tab: tab.id })}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-[#102D59] text-white'
                : 'bg-white text-[#64748B] hover:bg-slate-100 hover:text-[#102D59]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recent Quiz Attempts */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold text-[#102D59]">
                    Recent Quiz Attempts
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSearchParams({ tab: 'quizzes' })}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    View all
                  </button>
                </div>

                {data.recentAttempts.length === 0 ? (
                  <p className="mt-4 text-sm text-[#64748B]">
                    You haven&apos;t attempted any quizzes yet.{' '}
                    <Link to="/quizzes" className="font-semibold text-[#1D4ED8] underline">
                      Start practicing now!
                    </Link>
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {data.recentAttempts.map((attempt) => {
                      const passed = attempt.percentage >= attempt.quiz.passingPercentage;
                      return (
                        <div
                          key={attempt.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#102D59]">{attempt.quiz.title}</p>
                            <p className="text-xs text-[#64748B]">
                              {new Date(attempt.submittedAt).toLocaleDateString('en-IN')} &bull;{' '}
                              {attempt.score}/{attempt.maxScore} ({attempt.percentage.toFixed(1)}%)
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                passed
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {passed ? 'Pass' : 'Fail'}
                            </span>
                            <Link
                              to={`/quizzes/${attempt.quiz.id}/result/${attempt.id}`}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#102D59] hover:bg-slate-50"
                            >
                              View Result
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recently Uploaded PDFs */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#102D59]">
                    <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
                    Recently Uploaded Study PDFs
                  </h2>
                  <Link to="/materials" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                    Browse all
                  </Link>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {data.recentMaterials.map((m) => (
                    <Link
                      key={m.id}
                      to={`/materials/${m.slug}?mode=full`}
                      className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 transition hover:border-[#1D4ED8]/40 hover:bg-white"
                    >
                      <span className="text-[11px] font-bold uppercase text-[#1D4ED8]">
                        {m.category?.name}
                      </span>
                      <p className="mt-1 line-clamp-1 text-sm font-bold text-[#102D59]">{m.title}</p>
                      <p className="mt-1 text-xs text-[#64748B]">{m.pageCount} pages</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Latest Announcements */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#102D59]">
                    <Bell className="h-5 w-5 text-[#1D4ED8]" />
                    Latest Announcements
                  </h2>
                  <Link to="/updates" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                    See all
                  </Link>
                </div>

                <div className="mt-4 space-y-3">
                  {data.latestAnnouncements.length === 0 ? (
                    <p className="text-sm text-[#64748B]">No recent announcements.</p>
                  ) : (
                    data.latestAnnouncements.map((ann) => (
                      <Link
                        key={ann.id}
                        to={`/updates/${ann.id}`}
                        className="block rounded-xl border border-slate-100 bg-[#F5F8FC] p-4 transition hover:bg-slate-100/70"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              ann.isImportant
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-[#102D59]'
                            }`}
                          >
                            {ann.isImportant ? 'Important' : 'Notice'}
                          </span>
                          <span className="text-[11px] text-[#64748B]">
                            {new Date(ann.publishDate).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-[#102D59]">{ann.title}</p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#102D59]">Saved Study Materials</h2>
            {data.bookmarks.length === 0 ? (
              <p className="mt-4 text-sm text-[#64748B]">No saved PDFs yet.</p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#1D4ED8]">
                        {bm.material.category?.name}
                      </span>
                      <h3 className="mt-1 font-bold text-[#102D59]">{bm.material.title}</h3>
                      <p className="mt-1 text-xs text-[#64748B]">{bm.material.pageCount} pages</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <Link
                        to={`/materials/${bm.material.slug}?mode=full`}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#102D59] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Open PDF
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveBookmark(bm.materialId)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'downloads' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#102D59]">
              <Download className="h-5 w-5 text-[#1D4ED8]" />
              Download History
            </h2>
            {data.downloads.length === 0 ? (
              <p className="mt-4 text-sm text-[#64748B]">You have not downloaded any PDFs yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-[#64748B]">
                    <tr>
                      <th className="py-3 pr-4">Material</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Downloaded On</th>
                      <th className="py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.downloads.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 pr-4 font-semibold text-[#102D59]">{d.material.title}</td>
                        <td className="py-3 pr-4 text-[#64748B]">{d.material.category?.name}</td>
                        <td className="py-3 pr-4 text-[#64748B]">
                          {new Date(d.downloadedAt).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3">
                          <Link
                            to={`/materials/${d.material.slug}?mode=full`}
                            className="font-semibold text-[#1D4ED8] hover:underline"
                          >
                            Open
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'quizzes' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#102D59]">Complete Quiz History</h2>
            {data.recentAttempts.length === 0 ? (
              <p className="mt-4 text-sm text-[#64748B]">No completed quiz attempts yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-[#64748B]">
                    <tr>
                      <th className="py-3 pr-4">Quiz</th>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Marks</th>
                      <th className="py-3 pr-4">Percentage</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentAttempts.map((a) => {
                      const passed = a.percentage >= a.quiz.passingPercentage;
                      return (
                        <tr key={a.id}>
                          <td className="py-3 pr-4 font-semibold text-[#102D59]">{a.quiz.title}</td>
                          <td className="py-3 pr-4 text-[#64748B]">
                            {new Date(a.submittedAt).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 pr-4">
                            {a.score} / {a.maxScore}
                          </td>
                          <td className="py-3 pr-4 font-semibold">{a.percentage.toFixed(1)}%</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                passed
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {passed ? 'Pass' : 'Fail'}
                            </span>
                          </td>
                          <td className="py-3">
                            <Link
                              to={`/quizzes/${a.quiz.id}/result/${a.id}`}
                              className="font-semibold text-[#1D4ED8] hover:underline"
                            >
                              View Result
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#102D59]">
              <User className="h-5 w-5 text-[#1D4ED8]" />
              Student Profile
            </h2>

            {profileMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                {profileMsg}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
                  Email (Verified)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-[#64748B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
                  Learning Goals / Bio (Optional)
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((f) => ({ ...f, bio: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-xl bg-[#102D59] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
