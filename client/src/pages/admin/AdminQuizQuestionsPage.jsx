import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

const createEmptyQuestion = (quiz) => ({
  questionText: '',
  explanation: '',
  marks: quiz?.marksPerQuestion ?? 1,
  negativeMarks: quiz?.negativeMarks ?? 0,
  options: [
    { optionText: '', isCorrect: true },
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
  ],
});

export function AdminQuizQuestionsPage() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(createEmptyQuestion(null));
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  usePageMeta({ title: quiz ? `Questions: ${quiz.title}` : 'Manage Questions' });

  const loadQuiz = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/quizzes/${id}`);
      setQuiz(res.quiz);
      if (!editingId) {
        setForm(createEmptyQuestion(res.quiz));
      }
    } finally {
      setLoading(false);
    }
  }, [id, editingId]);

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  const handleOptionTextChange = (idx, value) => {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, i) => (i === idx ? { ...o, optionText: value } : o)),
    }));
  };

  const handleCorrectSelect = (idx) => {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, i) => ({ ...o, isCorrect: i === idx })),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('questionText', form.questionText.trim());
      fd.append('explanation', form.explanation.trim());
      fd.append('marks', String(form.marks));
      fd.append('negativeMarks', String(form.negativeMarks));
      fd.append('options', JSON.stringify(form.options));
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        await api.upload(`/admin/questions/${editingId}`, fd, 'PUT');
      } else {
        await api.upload(`/admin/quizzes/${id}/questions`, fd, 'POST');
      }

      setEditingId(null);
      setImageFile(null);
      setForm(createEmptyQuestion(quiz));
      await loadQuiz();
    } catch (err) {
      setError(err.message || 'Could not save question.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (q) => {
    setEditingId(q.id);
    setForm({
      questionText: q.questionText,
      explanation: q.explanation || '',
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      options: q.options.map((o) => ({ optionText: o.optionText, isCorrect: o.isCorrect })),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm('Delete this question?')) return;
    await api.delete(`/admin/questions/${questionId}`);
    loadQuiz();
  };

  if (loading || !quiz) return <PageLoader label="Loading questions..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Quizzes
        </Link>
        <Link
          to={`/admin/quizzes/${id}/edit`}
          className="text-xs font-semibold text-[#102D59] hover:underline"
        >
          Edit Quiz Settings
        </Link>
      </div>

      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
          {quiz.title} — Questions ({quiz.questions?.length || 0})
        </h1>
        <p className="text-sm text-[#64748B]">
          Add 4 MCQ options and select the single correct answer.
        </p>
      </div>

      {/* Question Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="font-heading text-lg font-bold text-[#102D59]">
          {editingId ? 'Edit Question' : 'Add New Question'}
        </h2>

        {error && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
            Question Text *
          </label>
          <textarea
            rows={2}
            required
            value={form.questionText}
            onChange={(e) => setForm((f) => ({ ...f, questionText: e.target.value }))}
            placeholder="Enter the MCQ question..."
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {form.options.map((opt, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${
                opt.isCorrect ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200 bg-[#F5F8FC]'
              }`}
            >
              <input
                type="radio"
                name="correctOption"
                checked={opt.isCorrect}
                onChange={() => handleCorrectSelect(idx)}
                title="Mark as correct option"
                className="h-4 w-4 accent-emerald-600"
              />
              <input
                type="text"
                required
                value={opt.optionText}
                onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">Marks</label>
            <input
              type="number"
              step="0.25"
              min={0.25}
              value={form.marks}
              onChange={(e) => setForm((f) => ({ ...f, marks: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Negative Marks
            </label>
            <input
              type="number"
              step="0.25"
              min={0}
              value={form.negativeMarks}
              onChange={(e) => setForm((f) => ({ ...f, negativeMarks: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Image (Optional)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
            Explanation (Shown after submission if enabled)
          </label>
          <input
            type="text"
            value={form.explanation}
            onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
            placeholder="Briefly explain why the correct option is right..."
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <Plus className="h-4 w-4 text-[#FFD600]" />
            {saving ? 'Saving...' : editingId ? 'Update Question' : 'Add Question'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(createEmptyQuestion(quiz));
              }}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#64748B]"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* Existing Questions List */}
      <div className="space-y-3">
        {(quiz.questions || []).map((q, idx) => (
          <div
            key={q.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#1D4ED8]">Question {idx + 1}</span>
                <p className="mt-1 font-bold text-[#102D59]">{q.questionText}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(q)}
                  className="rounded-lg border border-slate-200 p-1.5 text-[#1D4ED8] hover:bg-blue-50"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(q.id)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt) => (
                <div
                  key={opt.id}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${
                    opt.isCorrect
                      ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-800'
                      : 'border-slate-100 bg-slate-50 text-[#64748B]'
                  }`}
                >
                  {opt.isCorrect && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                  <span>{opt.optionText}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
