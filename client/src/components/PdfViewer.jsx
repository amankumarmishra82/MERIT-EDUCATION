import { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export function PdfViewer({
  fetchUrl,
  title = 'Document Preview',
  canDownload = false,
  onDownload,
  isSample = false,
}) {
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let loadingTask = null;

    async function loadPdf() {
      setLoading(true);
      setError('');
      setPdfDoc(null);
      setPageNumber(1);

      try {
        const res = await fetch(fetchUrl, {
          credentials: 'include',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) {
          let errMsg = 'Unable to load PDF document.';
          try {
            const j = await res.json();
            errMsg = j.message || errMsg;
          } catch {
            // ignore
          }
          throw new Error(errMsg);
        }
        const buffer = await res.arrayBuffer();
        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({ data: buffer });
        const doc = await loadingTask.promise;
        if (cancelled) return;

        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to render PDF.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (fetchUrl) {
      loadPdf();
    }

    return () => {
      cancelled = true;
      if (loadingTask && loadingTask.destroy) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [fetchUrl]);

  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // ignore
      }
    }

    try {
      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const renderTask = page.render({ canvasContext: context, viewport });
      renderTaskRef.current = renderTask;
      await renderTask.promise;
    } catch (err) {
      if (err && err.name !== 'RenderingCancelledException') {
        setError('Could not render this page.');
      }
    }
  }, [pdfDoc, pageNumber, scale]);

  useEffect(() => {
    renderPage();
  }, [renderPage]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#102D59] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#FFD600]" />
          <span className="max-w-[200px] truncate text-sm font-semibold sm:max-w-xs">{title}</span>
          {isSample && (
            <span className="rounded-full bg-[#FFD600] px-2.5 py-0.5 text-[11px] font-bold text-[#102D59]">
              Sample Preview
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Pagination controls */}
          <div className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs">
            <button
              type="button"
              disabled={pageNumber <= 1 || !pdfDoc}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              className="rounded p-1 transition hover:bg-white/15 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[68px] text-center font-medium">
              Page {numPages ? pageNumber : 0} / {numPages}
            </span>
            <button
              type="button"
              disabled={pageNumber >= numPages || !pdfDoc}
              onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
              className="rounded p-1 transition hover:bg-white/15 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs">
            <button
              type="button"
              disabled={!pdfDoc || scale <= 0.6}
              onClick={() => setScale((s) => Math.max(0.6, +(s - 0.15).toFixed(2)))}
              className="rounded p-1 transition hover:bg-white/15 disabled:opacity-40"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[44px] text-center font-medium">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              disabled={!pdfDoc || scale >= 2.2}
              onClick={() => setScale((s) => Math.min(2.2, +(s + 0.15).toFixed(2)))}
              className="rounded p-1 transition hover:bg-white/15 disabled:opacity-40"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!pdfDoc}
              onClick={() => setScale(1.15)}
              className="rounded p-1 transition hover:bg-white/15 disabled:opacity-40"
              title="Reset zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {canDownload && onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD600] px-3 py-1.5 text-xs font-bold text-[#102D59] transition hover:bg-[#f0c800]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
          )}
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="flex max-h-[75vh] min-h-[380px] items-start justify-center overflow-auto bg-slate-100 p-4 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-300 border-t-[#102D59]" />
            <p className="mt-3 text-sm font-medium text-[#64748B]">Loading PDF document...</p>
          </div>
        ) : error ? (
          <div className="flex max-w-md flex-col items-center justify-center rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>
          </div>
        ) : (
          <canvas ref={canvasRef} className="rounded-lg bg-white shadow-md" />
        )}
      </div>
    </div>
  );
}
