import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminQuizResultsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  usePageMeta({ title: 'Quiz Student Results' });

  useEffect(() => {
    api
      .get(`/admin/quizzes/${id}/results`)
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !data) return <PageLoader label="Loading quiz results..." />;

  return (
    <div className="space-y-6">
      <Link
        to="/admin/quizzes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Quizzes
      </Link>

      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
          {data.quiz.title} — Results
        </h1>
        <p className="text-sm text-[#64748B]">
          {data.attempts.length} submitted attempts &bull; Passing score: {data.quiz.passingPercentage}%
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Percentage</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Submitted At</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.attempts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-[#64748B]">
                    No submitted attempts yet.
                  </td>
                </tr>
              ) : (
                data.attempts.map((a) => {
                  const passed = a.percentage >= data.quiz.passingPercentage;
                  return (
                    <tr key={a.id}>
                      <td className="px-5 py-3">
                        <p className="font-bold text-[#102D59]">{a.user.fullName}</p>
                        <p className="text-xs text-[#64748B]">{a.user.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        {a.score} / {a.maxScore}
                      </td>
                      <td className="px-5 py-3 font-semibold">{a.percentage.toFixed(1)}%</td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {passed ? 'Pass' : 'Fail'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#64748B]">
                        {new Date(a.submittedAt).toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/quizzes/${data.quiz.id}/result/${a.id}`}
                          className="font-semibold text-[#1D4ED8] hover:underline"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
