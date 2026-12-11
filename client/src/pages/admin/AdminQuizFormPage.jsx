import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminQuizFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    durationMinutes: 15,
    marksPerQuestion: 1,
    negativeMarks: 0,
    passingPercentage: 40,
    maxAttempts: 3,
    shuffleQuestions: false,
    shuffleOptions: false,
    showAnswersAfterSubmission: true,
    status: 'DRAFT',
  });

  usePageMeta({ title: isEdit ? 'Edit Quiz Settings' : 'Create Online Quiz' });

  useEffect(() => {
    async function load() {
      try {
        const catRes = await api.get('/categories?type=QUIZ');
        const cats = catRes.categories || [];
        setCategories(cats);

        if (isEdit) {
          const res = await api.get(`/admin/quizzes/${id}`);
          const q = res.quiz;
          setForm({
            title: q.title,
            description: q.description,
            categoryId: String(q.categoryId),
            durationMinutes: q.durationMinutes,
            marksPerQuestion: q.marksPerQuestion,
            negativeMarks: q.negativeMarks,
            passingPercentage: q.passingPercentage,
            maxAttempts: q.maxAttempts,
            shuffleQuestions: q.shuffleQuestions,
            shuffleOptions: q.shuffleOptions,
            showAnswersAfterSubmission: q.showAnswersAfterSubmission,
            status: q.status,
          });
        } else if (cats.length > 0) {
          setForm((f) => ({ ...f, categoryId: String(cats[0].id) }));
        }
      } catch (err) {
        setError(err.message || 'Failed to load quiz.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        durationMinutes: Number(form.durationMinutes),
        marksPerQuestion: Number(form.marksPerQuestion),
        negativeMarks: Number(form.negativeMarks),
        passingPercentage: Number(form.passingPercentage),
        maxAttempts: Number(form.maxAttempts),
      };

      if (isEdit) {
        await api.put(`/admin/quizzes/${id}`, payload);
        navigate('/admin/quizzes');
      } else {
        const res = await api.post('/admin/quizzes', payload);
        navigate(`/admin/quizzes/${res.quiz.id}/questions`);
      }
    } catch (err) {
      setError(err.message || 'Could not save quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading quiz settings..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/admin/quizzes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Quizzes
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
          {isEdit ? 'Edit Quiz Configuration' : 'Create New Quiz'}
        </h1>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3.5 text-sm text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
              Quiz Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Category
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={1}
                max={300}
                required
                value={form.durationMinutes}
                onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Marks / Question
              </label>
              <input
                type="number"
                step="0.25"
                min={0.25}
                required
                value={form.marksPerQuestion}
                onChange={(e) => setForm((f) => ({ ...f, marksPerQuestion: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Negative Marks
              </label>
              <input
                type="number"
                step="0.25"
                min={0}
                required
                value={form.negativeMarks}
                onChange={(e) => setForm((f) => ({ ...f, negativeMarks: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Passing Percentage (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={form.passingPercentage}
                onChange={(e) => setForm((f) => ({ ...f, passingPercentage: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Max Attempts (0 = Unlimited)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={form.maxAttempts}
                onChange={(e) => setForm((f) => ({ ...f, maxAttempts: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl bg-[#F5F8FC] p-4 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#102D59]">
              <input
                type="checkbox"
                checked={form.shuffleQuestions}
                onChange={(e) => setForm((f) => ({ ...f, shuffleQuestions: e.target.checked }))}
                className="h-4 w-4 accent-[#102D59]"
              />
              Random Question Order
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#102D59]">
              <input
                type="checkbox"
                checked={form.shuffleOptions}
                onChange={(e) => setForm((f) => ({ ...f, shuffleOptions: e.target.checked }))}
                className="h-4 w-4 accent-[#102D59]"
              />
              Random Option Order
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#102D59]">
              <input
                type="checkbox"
                checked={form.showAnswersAfterSubmission}
                onChange={(e) =>
                  setForm((f) => ({ ...f, showAnswersAfterSubmission: e.target.checked }))
                }
                className="h-4 w-4 accent-[#102D59]"
              />
              Allow Answer Review
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-6 py-3 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <Save className="h-4 w-4 text-[#FFD600]" />
            {submitting ? 'Saving...' : isEdit ? 'Save Quiz Settings' : 'Create Quiz & Add Questions'}
          </button>
        </form>
      </div>
    </div>
  );
}
