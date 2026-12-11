import { useEffect, useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useSiteSettings } from '../../contexts/SiteSettingsContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';
import { TeacherPortrait } from '../../components/TeacherPortrait';

export function AdminTeacherProfilePage() {
  const { refreshSettings } = useSiteSettings();
  const [form, setForm] = useState({
    teacherName: 'Naval Sir',
    teacherPhotoUrl: '',
    teacherIntro: '',
    teacherQualifications: '',
    teacherExperience: '',
    teacherPhilosophy: '',
    teachingSubjects: '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  usePageMeta({ title: 'Edit Teacher Profile' });

  useEffect(() => {
    api
      .get('/admin/teacher-profile')
      .then((res) => {
        if (res.profile) {
          setForm((prev) => ({ ...prev, ...res.profile }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v || ''));
      if (photoFile) {
        fd.append('image', photoFile);
      }
      const res = await api.upload('/admin/teacher-profile', fd, 'PUT');
      if (res.profile) setForm((prev) => ({ ...prev, ...res.profile }));
      setPhotoFile(null);
      await refreshSettings();
      setSavedMsg('Teacher profile updated across the website!');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading teacher profile..." />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">Teacher Profile</h1>
        <p className="text-sm text-[#64748B]">
          Update Naval Sir&apos;s photograph, introduction, qualifications, and teaching subjects shown on the homepage and About page.
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:col-span-4">
          <TeacherPortrait
            photoUrl={form.teacherPhotoUrl}
            teacherName={form.teacherName}
            className="aspect-[4/5] w-full"
          />
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-[#102D59]">
              Upload Teacher Photo
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] p-2 text-xs"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Teacher Name
            </label>
            <input
              type="text"
              required
              value={form.teacherName}
              onChange={(e) => setForm((f) => ({ ...f, teacherName: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Professional Introduction
            </label>
            <textarea
              rows={3}
              value={form.teacherIntro}
              onChange={(e) => setForm((f) => ({ ...f, teacherIntro: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
                Qualifications
              </label>
              <input
                type="text"
                value={form.teacherQualifications}
                onChange={(e) => setForm((f) => ({ ...f, teacherQualifications: e.target.value }))}
                placeholder="Enter verified qualifications"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
                Experience
              </label>
              <input
                type="text"
                value={form.teacherExperience}
                onChange={(e) => setForm((f) => ({ ...f, teacherExperience: e.target.value }))}
                placeholder="Enter verified teaching experience"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Teaching Subjects (Comma-separated)
            </label>
            <input
              type="text"
              value={form.teachingSubjects}
              onChange={(e) => setForm((f) => ({ ...f, teachingSubjects: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Teaching Philosophy
            </label>
            <textarea
              rows={3}
              value={form.teacherPhilosophy}
              onChange={(e) => setForm((f) => ({ ...f, teacherPhilosophy: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-6 py-3 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <Save className="h-4 w-4 text-[#FFD600]" />
            {saving ? 'Saving...' : 'Save Teacher Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
