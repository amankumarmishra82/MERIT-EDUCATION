import { useEffect, useState } from 'react';
import { Save, UserPlus, Trash2, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useSiteSettings } from '../../contexts/SiteSettingsContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminSettingsPage() {
  const { user } = useAuth();
  const { refreshSettings } = useSiteSettings();

  const [settingsForm, setSettingsForm] = useState({
    instituteName: '',
    tagline: '',
    instituteIntro: '',
    instituteMission: '',
    address: '',
    phone: '',
    whatsapp: '',
    email: '',
    mapUrl: '',
  });
  const [admins, setAdmins] = useState([]);
  const [newAdmin, setNewAdmin] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'TEACHER_ADMIN',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  usePageMeta({ title: 'Institute Settings & Admin Roles' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [setRes, admRes] = await Promise.all([
        api.get('/admin/settings'),
        api.get('/admin/admins'),
      ]);
      if (setRes.settings) {
        setSettingsForm((prev) => ({ ...prev, ...setRes.settings }));
      }
      setAdmins(admRes.admins || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.put('/admin/settings', settingsForm);
      await refreshSettings();
      setMessage('Institute settings saved successfully.');
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.post('/admin/admins', newAdmin);
      setNewAdmin({ fullName: '', email: '', password: '', role: 'TEACHER_ADMIN' });
      setMessage('Administrator account created.');
      loadAll();
    } catch (err) {
      setError(err.message || 'Could not create administrator.');
    }
  };

  const handleChangeRole = async (id, role) => {
    setError('');
    try {
      await api.patch(`/admin/admins/${id}/role`, { role });
      setMessage('Administrator role updated.');
      loadAll();
    } catch (err) {
      setError(err.message || 'Could not update role.');
    }
  };

  const handleDeleteAdmin = async (id) => {
    if (!window.confirm('Remove this administrator account?')) return;
    setError('');
    try {
      await api.delete(`/admin/admins/${id}`);
      loadAll();
    } catch (err) {
      setError(err.message || 'Could not remove administrator.');
    }
  };

  if (loading) return <PageLoader label="Loading settings..." />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
          Institute Settings &amp; Admin Roles
        </h1>
        <p className="text-sm text-[#64748B]">
          Owner Admin controls for institute details and administrator role management.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-800">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* Institute Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="font-heading text-lg font-bold text-[#102D59]">Institute Details</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Institute Name
            </label>
            <input
              type="text"
              value={settingsForm.instituteName}
              onChange={(e) => setSettingsForm((f) => ({ ...f, instituteName: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">Tagline</label>
            <input
              type="text"
              value={settingsForm.tagline}
              onChange={(e) => setSettingsForm((f) => ({ ...f, tagline: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">Phone</label>
            <input
              type="text"
              value={settingsForm.phone}
              onChange={(e) => setSettingsForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              WhatsApp Number
            </label>
            <input
              type="text"
              value={settingsForm.whatsapp}
              onChange={(e) => setSettingsForm((f) => ({ ...f, whatsapp: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
              Public Email
            </label>
            <input
              type="email"
              value={settingsForm.email}
              onChange={(e) => setSettingsForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">Address</label>
          <input
            type="text"
            value={settingsForm.address}
            onChange={(e) => setSettingsForm((f) => ({ ...f, address: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
            Google Maps Link
          </label>
          <input
            type="url"
            value={settingsForm.mapUrl}
            onChange={(e) => setSettingsForm((f) => ({ ...f, mapUrl: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
            Institute Introduction
          </label>
          <textarea
            rows={2}
            value={settingsForm.instituteIntro}
            onChange={(e) => setSettingsForm((f) => ({ ...f, instituteIntro: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#102D59]">
            Educational Mission
          </label>
          <textarea
            rows={2}
            value={settingsForm.instituteMission}
            onChange={(e) => setSettingsForm((f) => ({ ...f, instituteMission: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8]"
        >
          <Save className="h-4 w-4 text-[#FFD600]" />
          Save Institute Settings
        </button>
      </form>

      {/* Admin Role Management */}
      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-[#1D4ED8]" />
          <h2 className="font-heading text-lg font-bold text-[#102D59]">
            Administrator Accounts (Owner Admin Only)
          </h2>
        </div>

        <form onSubmit={handleCreateAdmin} className="grid gap-3 md:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={newAdmin.fullName}
            onChange={(e) => setNewAdmin((a) => ({ ...a, fullName: e.target.value }))}
            className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm md:col-span-3"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={newAdmin.email}
            onChange={(e) => setNewAdmin((a) => ({ ...a, email: e.target.value }))}
            className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm md:col-span-3"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (8+ chars)"
            value={newAdmin.password}
            onChange={(e) => setNewAdmin((a) => ({ ...a, password: e.target.value }))}
            className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm md:col-span-2"
          />
          <select
            value={newAdmin.role}
            onChange={(e) => setNewAdmin((a) => ({ ...a, role: e.target.value }))}
            className="rounded-xl border border-slate-200 bg-[#F5F8FC] px-3 py-2 text-sm md:col-span-2"
          >
            <option value="TEACHER_ADMIN">Teacher Admin</option>
            <option value="OWNER_ADMIN">Owner Admin</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#102D59] px-3 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] md:col-span-2"
          >
            <UserPlus className="h-4 w-4 text-[#FFD600]" />
            Add Admin
          </button>
        </form>

        <div className="divide-y divide-slate-100">
          {admins.map((adm) => (
            <div key={adm.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-bold text-[#102D59]">
                  {adm.fullName} {adm.id === user?.id ? '(You)' : ''}
                </p>
                <p className="text-xs text-[#64748B]">{adm.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  disabled={adm.id === user?.id}
                  value={adm.role}
                  onChange={(e) => handleChangeRole(adm.id, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-[#F5F8FC] px-3 py-1.5 text-xs font-bold text-[#102D59] disabled:opacity-60"
                >
                  <option value="OWNER_ADMIN">OWNER_ADMIN</option>
                  <option value="TEACHER_ADMIN">TEACHER_ADMIN</option>
                  <option value="STUDENT">Demote to STUDENT</option>
                </select>
                {adm.id !== user?.id && (
                  <button
                    type="button"
                    onClick={() => handleDeleteAdmin(adm.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
