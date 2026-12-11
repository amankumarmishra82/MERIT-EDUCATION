import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminMaterialFormPage() {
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
    status: 'PUBLISHED',
    pageCount: '',
  });
  const [originalPdf, setOriginalPdf] = useState(null);
  const [samplePdf, setSamplePdf] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);

  usePageMeta({ title: isEdit ? 'Edit Study Material' : 'Upload Study Material' });

  useEffect(() => {
    async function load() {
      try {
        const catRes = await api.get('/categories?type=MATERIAL');
        const cats = catRes.categories || [];
        setCategories(cats);

        if (isEdit) {
          const matRes = await api.get(`/materials/${id}`);
          const m = matRes.material;
          setForm({
            title: m.title || '',
            description: m.description || '',
            categoryId: String(m.categoryId || ''),
            status: m.status || 'DRAFT',
            pageCount: String(m.pageCount || ''),
          });
        } else if (cats.length > 0) {
          setForm((f) => ({ ...f, categoryId: String(cats[0].id) }));
        }
      } catch (err) {
        setError(err.message || 'Failed to load data.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isEdit && !originalPdf) {
      setError('Please select the original PDF file to upload.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('categoryId', form.categoryId);
      fd.append('status', form.status);
      if (form.pageCount) fd.append('pageCount', form.pageCount);
      if (originalPdf) fd.append('originalPdf', originalPdf);
      if (samplePdf) fd.append('samplePdf', samplePdf);
      if (thumbnail) fd.append('thumbnail', thumbnail);

      if (isEdit) {
        await api.upload(`/admin/materials/${id}`, fd, 'PUT');
      } else {
        await api.upload('/admin/materials', fd, 'POST');
      }
      navigate('/admin/materials');
    } catch (err) {
      setError(err.message || 'Failed to save material.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading material form..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/admin/materials"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Study Materials
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
          {isEdit ? 'Edit Study Material' : 'Upload New Study PDF'}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Original PDFs are stored privately and require student login. Sample PDFs (optional) can be previewed publicly. Max 20 MB per PDF.
        </p>

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 p-3.5 text-sm text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
              Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Complete Tenses Grammar Notes"
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Category *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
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
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
              Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe what students will learn from this PDF..."
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Original PDF (Private) {isEdit ? '(Leave blank to keep existing)' : '*'}
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setOriginalPdf(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Sample PDF (Public Preview, Optional)
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setSamplePdf(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Thumbnail Image (JPG/PNG/WEBP, Optional)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
                Page Count (Auto-detected if blank)
              </label>
              <input
                type="number"
                min={1}
                value={form.pageCount}
                onChange={(e) => setForm((f) => ({ ...f, pageCount: e.target.value }))}
                placeholder="Auto-detected from PDF"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-6 py-3 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              <Upload className="h-4 w-4 text-[#FFD600]" />
              {submitting ? 'Uploading...' : isEdit ? 'Save Changes' : 'Upload Study Material'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
