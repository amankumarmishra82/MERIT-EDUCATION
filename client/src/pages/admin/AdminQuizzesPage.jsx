import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, ListChecks, BarChart2 } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({ title: 'Manage Online Quizzes' });

  const loadQuizzes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/quizzes');
      setQuizzes(res.quizzes || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quiz and all its questions and attempts?')) return;
    await api.delete(`/admin/quizzes/${id}`);
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
  };

  if (loading) return <PageLoader label="Loading quizzes..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">Online Quizzes</h1>
          <p className="text-sm text-[#64748B]">
            Configure MCQ tests, manage questions, and review student performance.
          </p>
        </div>

        <Link
          to="/admin/quizzes/create"
          className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4 text-[#FFD600]" />
          Create New Quiz
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3.5">Quiz Title</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5">Questions</th>
                <th className="px-5 py-3.5">Attempts</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quizzes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#64748B]">
                    No quizzes created yet.
                  </td>
                </tr>
              ) : (
                quizzes.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-bold text-[#102D59]">{q.title}</td>
                    <td className="px-5 py-3.5 text-[#172554]">{q.category?.name}</td>
                    <td className="px-5 py-3.5">{q.durationMinutes} mins</td>
                    <td className="px-5 py-3.5 font-semibold">{q._count?.questions ?? 0}</td>
                    <td className="px-5 py-3.5">{q._count?.attempts ?? 0}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          q.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-[#64748B]'
                        }`}
                      >
                        {q.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/quizzes/${q.id}/questions`}
                          title="Manage Questions"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#102D59] hover:bg-slate-100"
                        >
                          <ListChecks className="h-3.5 w-3.5 text-[#1D4ED8]" />
                          Questions
                        </Link>
                        <Link
                          to={`/admin/quizzes/${q.id}/results`}
                          title="View Results"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#102D59] hover:bg-slate-100"
                        >
                          <BarChart2 className="h-3.5 w-3.5 text-emerald-600" />
                          Results
                        </Link>
                        <Link
                          to={`/admin/quizzes/${q.id}/edit`}
                          className="rounded-lg border border-slate-200 p-1.5 text-[#1D4ED8] hover:bg-blue-50"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(q.id)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
