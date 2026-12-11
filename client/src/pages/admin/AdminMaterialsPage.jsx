import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, EyeOff, FileText } from 'lucide-react';
import { api } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminMaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({ title: 'Manage Study Materials' });

  const loadMaterials = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/materials');
      setMaterials(res.materials || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const handleToggleStatus = async (material) => {
    const nextStatus = material.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const formData = new FormData();
    formData.append('status', nextStatus);
    await api.put(`/admin/materials/${material.id}`, formData);
    loadMaterials();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this PDF material permanently?')) return;
    await api.delete(`/admin/materials/${id}`);
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  if (loading) return <PageLoader label="Loading study materials..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
            Study Materials (PDFs)
          </h1>
          <p className="text-sm text-[#64748B]">
            Upload private study PDFs, public sample previews, and thumbnails.
          </p>
        </div>

        <Link
          to="/admin/materials/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4 text-[#FFD600]" />
          Upload New PDF
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Pages</th>
                <th className="px-5 py-3.5">Sample</th>
                <th className="px-5 py-3.5">Downloads</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {materials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#64748B]">
                    No PDFs uploaded yet.
                  </td>
                </tr>
              ) : (
                materials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
                        <div>
                          <p className="font-bold text-[#102D59]">{m.title}</p>
                          <p className="text-xs text-[#64748B]">/{m.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#172554]">{m.category?.name}</td>
                    <td className="px-5 py-3.5">{m.pageCount}</td>
                    <td className="px-5 py-3.5">
                      {m.hasSample ? (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          Yes
                        </span>
                      ) : (
                        <span className="text-xs text-[#64748B]">None</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">{m.downloads}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          m.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-[#64748B]'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(m)}
                          title={m.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                          className="rounded-lg border border-slate-200 p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#102D59]"
                        >
                          {m.status === 'PUBLISHED' ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                        <Link
                          to={`/admin/materials/${m.id}/edit`}
                          className="rounded-lg border border-slate-200 p-2 text-[#1D4ED8] hover:bg-blue-50"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id)}
                          className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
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
