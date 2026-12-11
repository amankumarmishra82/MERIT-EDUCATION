import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '', type: 'BOTH' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', type: 'BOTH' });
  const [error, setError] = useState('');

  usePageMeta({ title: 'Manage Categories' });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/categories', form);
      setForm({ name: '', description: '', type: 'BOTH' });
      loadCategories();
    } catch (err) {
      setError(err.message || 'Could not create category.');
    }
  };

  const handleSaveEdit = async (id) => {
    setError('');
    try {
      await api.put(`/admin/categories/${id}`, editForm);
      setEditingId(null);
      loadCategories();
    } catch (err) {
      setError(err.message || 'Could not update category.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    setError('');
    try {
      await api.delete(`/admin/categories/${id}`);
      loadCategories();
    } catch (err) {
      setError(err.message || 'Cannot delete category.');
    }
  };

  if (loading) return <PageLoader label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">Categories</h1>
        <p className="text-sm text-[#64748B]">
          Organize PDF study materials and online quizzes by topic.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-3.5 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-12"
      >
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="New category name"
          className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white md:col-span-4"
        />
        <input
          type="text"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Short description (optional)"
          className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white md:col-span-4"
        />
        <select
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2.5 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white md:col-span-2"
        >
          <option value="BOTH">Both PDFs &amp; Quizzes</option>
          <option value="MATERIAL">PDFs Only</option>
          <option value="QUIZ">Quizzes Only</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#102D59] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8] md:col-span-2"
        >
          <Plus className="h-4 w-4 text-[#FFD600]" />
          Add
        </button>
      </form>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">PDFs</th>
                <th className="px-5 py-3">Quizzes</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => {
                const isEditing = editingId === c.id;
                return (
                  <tr key={c.id}>
                    <td className="px-5 py-3">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm"
                        />
                      ) : (
                        <div>
                          <p className="font-bold text-[#102D59]">{c.name}</p>
                          {c.description && (
                            <p className="text-xs text-[#64748B]">{c.description}</p>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {isEditing ? (
                        <select
                          value={editForm.type}
                          onChange={(e) => setEditForm((f) => ({ ...f, type: e.target.value }))}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                        >
                          <option value="BOTH">BOTH</option>
                          <option value="MATERIAL">MATERIAL</option>
                          <option value="QUIZ">QUIZ</option>
                        </select>
                      ) : (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#102D59]">
                          {c.type}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">{c._count?.materials ?? 0}</td>
                    <td className="px-5 py-3">{c._count?.quizzes ?? 0}</td>
                    <td className="px-5 py-3 text-right">
                      {isEditing ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(c.id)}
                            className="rounded-lg bg-emerald-600 p-1.5 text-white"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg bg-slate-200 p-1.5 text-slate-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(c.id);
                              setEditForm({
                                name: c.name,
                                description: c.description || '',
                                type: c.type,
                              });
                            }}
                            className="rounded-lg border border-slate-200 p-1.5 text-[#1D4ED8] hover:bg-blue-50"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
