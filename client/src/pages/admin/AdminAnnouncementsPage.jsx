import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit, Bell } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

const EMPTY_FORM = {
  title: '',
  description: '',
  isImportant: false,
  status: 'PUBLISHED',
  publishDate: new Date().toISOString().slice(0, 10),
  expiryDate: '',
};

export function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  usePageMeta({ title: 'Manage Announcements' });

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/announcements');
      setAnnouncements(res.announcements || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        publishDate: form.publishDate || null,
        expiryDate: form.expiryDate || null,
      };
      if (editingId) {
        await api.put(`/admin/announcements/${editingId}`, payload);
      } else {
        await api.post('/admin/announcements', payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadAnnouncements();
    } catch (err) {
      setError(err.message || 'Failed to save announcement.');
    }
  };

  const handleEdit = (ann) => {
    setEditingId(ann.id);
    setForm({
      title: ann.title,
      description: ann.description,
      isImportant: ann.isImportant,
      status: ann.status,
      publishDate: ann.publishDate ? ann.publishDate.slice(0, 10) : '',
      expiryDate: ann.expiryDate ? ann.expiryDate.slice(0, 10) : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    await api.delete(`/admin/announcements/${id}`);
    loadAnnouncements();
  };

  if (loading) return <PageLoader label="Loading announcements..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">Announcements</h1>
        <p className="text-sm text-[#64748B]">
          Published announcements automatically appear on the homepage and updates page.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="font-heading text-lg font-bold text-[#102D59]">
          {editingId ? 'Edit Announcement' : 'Create New Announcement'}
        </h2>

        {error && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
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

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm"
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Publish Date
            </label>
            <input
              type="date"
              value={form.publishDate}
              onChange={(e) => setForm((f) => ({ ...f, publishDate: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-end">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm font-semibold text-[#102D59]">
              <input
                type="checkbox"
                checked={form.isImportant}
                onChange={(e) => setForm((f) => ({ ...f, isImportant: e.target.checked }))}
                className="h-4 w-4 accent-[#102D59]"
              />
              Mark Important
            </label>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8]"
          >
            <Plus className="h-4 w-4 text-[#FFD600]" />
            {editingId ? 'Update Announcement' : 'Publish Announcement'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#64748B]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* List */}
      <div className="space-y-3">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Bell className="h-4 w-4 text-[#1D4ED8]" />
                {ann.isImportant && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    Important
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    ann.status === 'PUBLISHED'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-[#64748B]'
                  }`}
                >
                  {ann.status}
                </span>
                <span className="text-xs text-[#64748B]">
                  Publish: {new Date(ann.publishDate).toLocaleDateString('en-IN')}
                </span>
              </div>
              <h3 className="mt-2 font-heading text-base font-bold text-[#102D59]">{ann.title}</h3>
              <p className="mt-1 text-sm text-[#64748B]">{ann.description}</p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(ann)}
                className="rounded-lg border border-slate-200 p-2 text-[#1D4ED8] hover:bg-blue-50"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ann.id)}
                className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
