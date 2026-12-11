import { useEffect, useState, useCallback } from 'react';
import { Search, Mail, Users } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageLoader } from '../../components/Skeletons';

export function AdminStudentsPage() {
  const { isOwnerAdmin } = useAuth();
  const [tab, setTab] = useState('students'); // students | messages
  const [students, setStudents] = useState([]);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  usePageMeta({ title: 'Students & Contact Inbox' });

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const [stuRes, msgRes] = await Promise.all([
        api.get(`/admin/students${params}`),
        api.get('/admin/messages'),
      ]);
      setStudents(stuRes.students || []);
      setMessages(msgRes.messages || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadStudents, 200);
    return () => clearTimeout(t);
  }, [loadStudents]);

  const handleToggleActive = async (id) => {
    await api.patch(`/admin/students/${id}/toggle`, {});
    loadStudents();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#102D59]">
            Students &amp; Inquiries
          </h1>
          <p className="text-sm text-[#64748B]">
            Monitor registered student activity and read contact form submissions.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('students')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'students' ? 'bg-[#102D59] text-white' : 'bg-white text-[#64748B]'
            }`}
          >
            <Users className="h-4 w-4" />
            Students ({students.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('messages')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'messages' ? 'bg-[#102D59] text-white' : 'bg-white text-[#64748B]'
            }`}
          >
            <Mail className="h-4 w-4" />
            Messages ({messages.length})
          </button>
        </div>
      </div>

      {tab === 'students' && (
        <>
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students by name or email..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1D4ED8]"
            />
          </div>

          {loading ? (
            <PageLoader label="Loading students..." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-[#64748B]">
                    <tr>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Verified</th>
                      <th className="px-5 py-3">Downloads</th>
                      <th className="px-5 py-3">Quizzes</th>
                      <th className="px-5 py-3">Joined</th>
                      {isOwnerAdmin && <th className="px-5 py-3 text-right">Status</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-8 text-center text-[#64748B]">
                          No students found.
                        </td>
                      </tr>
                    ) : (
                      students.map((s) => (
                        <tr key={s.id}>
                          <td className="px-5 py-3">
                            <p className="font-bold text-[#102D59]">{s.fullName}</p>
                            <p className="text-xs text-[#64748B]">{s.email}</p>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                s.emailVerified
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {s.emailVerified ? 'Yes' : 'Pending'}
                            </span>
                          </td>
                          <td className="px-5 py-3">{s._count?.downloads ?? 0}</td>
                          <td className="px-5 py-3">{s._count?.quizAttempts ?? 0}</td>
                          <td className="px-5 py-3 text-xs text-[#64748B]">
                            {new Date(s.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          {isOwnerAdmin && (
                            <td className="px-5 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(s.id)}
                                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                                  s.isActive
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                }`}
                              >
                                {s.isActive ? 'Active' : 'Suspended'}
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-[#64748B]">
              No contact inquiries yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-[#102D59]">{m.subject}</h3>
                  <span className="text-xs text-[#64748B]">
                    {new Date(m.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#1D4ED8]">
                  From: {m.name} ({m.email}) {m.phone ? `• ${m.phone}` : ''}
                </p>
                <p className="mt-3 text-sm text-[#172554]">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
