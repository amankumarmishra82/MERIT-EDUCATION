import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Download,
  Eye,
  FileText,
  Lock,
  LockOpen,
  UserCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PdfViewer } from '../components/PdfViewer';
import { PageLoader } from '../components/Skeletons';

export function MaterialDetailPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const requestedMode = searchParams.get('mode');
  const [viewMode, setViewMode] = useState(requestedMode === 'full' ? 'full' : 'sample');

  usePageMeta({
    title: material ? material.title : 'Study Material',
    description: material ? material.description : 'Free English learning PDF at MERIT EDUCATION.',
    canonicalPath: `/materials/${slug}`,
  });

  useEffect(() => {
    let active = true;
    async function loadMaterial() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/materials/${encodeURIComponent(slug)}`);
        if (!active) return;
        setMaterial(res.material);
        setIsBookmarked(Boolean(res.isBookmarked));

        if (user && (requestedMode === 'full' || !res.material.hasSample)) {
          setViewMode('full');
        } else if (res.material.hasSample) {
          setViewMode('sample');
        } else {
          setViewMode('full');
        }
      } catch (err) {
        if (active) setError(err.message || 'Study material not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMaterial();
    return () => {
      active = false;
    };
  }, [slug, user, requestedMode]);

  const handleToggleBookmark = async () => {
    if (!material || !user) return;
    try {
      if (isBookmarked) {
        await api.delete(`/student/bookmarks/${material.id}`);
        setIsBookmarked(false);
      } else {
        await api.post('/student/bookmarks', { materialId: material.id });
        setIsBookmarked(true);
      }
    } catch {
      // ignore
    }
  };

  const handleDownloadFull = async () => {
    if (!material || !user) return;
    setDownloading(true);
    try {
      const blob = await api.get(`/materials/${material.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${material.slug || 'merit-education-material'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Could not download PDF.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <PageLoader label="Loading study material..." />;

  if (error || !material) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="font-heading text-2xl font-bold text-[#102D59]">Material Not Found</h1>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <Link
            to="/materials"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Study Materials
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(material.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const canAccessFull = Boolean(user);
  const viewerUrl =
    viewMode === 'full' && canAccessFull
      ? `/api/materials/${material.id}/full`
      : material.hasSample
        ? `/api/materials/${material.id}/sample`
        : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/materials"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Study Materials
      </Link>

      {/* Material Header Card */}
      <div className="mt-4 grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12 sm:p-8">
        <div className="lg:col-span-4">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
            {material.thumbnailUrl ? (
              <img
                src={material.thumbnailUrl}
                alt={material.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#102D59] to-[#1D4ED8] text-white">
                <FileText className="h-12 w-12 text-[#FFD600]" />
                <span className="mt-2 text-xs font-semibold uppercase tracking-wider">
                  {material.category?.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                {material.category?.name}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                100% Free
              </span>
            </div>

            <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
              {material.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
              {material.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-5 text-xs font-medium text-[#64748B] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[#1D4ED8]" />
                {material.pageCount} {material.pageCount === 1 ? 'Page' : 'Pages'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#1D4ED8]" />
                Uploaded {formattedDate}
              </span>
              {material.uploaderName && (
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-[#1D4ED8]" />
                  {material.uploaderName}
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            {material.hasSample && (
              <button
                type="button"
                onClick={() => {
                  setViewMode('sample');
                  setSearchParams({ mode: 'sample' });
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  viewMode === 'sample'
                    ? 'bg-[#102D59] text-white'
                    : 'border border-slate-200 bg-[#F5F8FC] text-[#102D59] hover:bg-slate-100'
                }`}
              >
                <Eye className="h-4 w-4" />
                Preview Sample PDF
              </button>
            )}

            {canAccessFull ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('full');
                    setSearchParams({ mode: 'full' });
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    viewMode === 'full'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-[#1D4ED8]/30 bg-[#1D4ED8]/5 text-[#1D4ED8] hover:bg-[#1D4ED8]/10'
                  }`}
                >
                  <LockOpen className="h-4 w-4" />
                  Read Complete PDF
                </button>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadFull}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFD600] px-5 py-2.5 text-sm font-bold text-[#102D59] shadow-sm transition hover:bg-[#f0c800] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {downloading ? 'Downloading...' : 'Download Full PDF'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    isBookmarked
                      ? 'border-[#FFD600] bg-[#FFD600]/20 text-[#102D59]'
                      : 'border-slate-200 bg-white text-[#64748B] hover:text-[#102D59]'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current text-[#102D59]' : ''}`} />
                  {isBookmarked ? 'Saved' : 'Save'}
                </button>
              </>
            ) : (
              <Link
                to={`/login?next=/materials/${material.slug}?mode=full`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFD600] px-5 py-2.5 text-sm font-bold text-[#102D59] shadow-sm transition hover:bg-[#f0c800]"
              >
                <Lock className="h-4 w-4" />
                Login Free to Access &amp; Download Full PDF
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* PDF Viewer Section */}
      <div className="mt-8">
        {viewMode === 'full' && !canAccessFull ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#102D59]/10 text-[#102D59]">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-bold text-[#102D59]">
              Free Student Account Required for Complete PDF
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#64748B]">
              Create a free student account or log in to read and download the complete PDF document and track your downloads.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to={`/login?next=/materials/${material.slug}?mode=full`}
                className="rounded-xl bg-[#102D59] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Login Now
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-[#FFD600] px-6 py-2.5 text-sm font-bold text-[#102D59] hover:bg-[#f0c800]"
              >
                Register Free
              </Link>
            </div>
          </div>
        ) : viewerUrl ? (
          <PdfViewer
            fetchUrl={viewerUrl}
            title={material.title}
            isSample={viewMode === 'sample'}
            canDownload={canAccessFull && viewMode === 'full'}
            onDownload={handleDownloadFull}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[#64748B]">
            No sample preview is available for this material. Please log in to access the full PDF.
          </div>
        )}
      </div>
    </div>
  );
}
