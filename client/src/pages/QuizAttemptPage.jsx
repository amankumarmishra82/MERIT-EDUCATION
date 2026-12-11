import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  Eraser,
  Send,
  AlertTriangle,
  WifiOff,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageLoader } from '../components/Skeletons';

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function QuizAttemptPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Maps questionId -> { selectedOptionId: number | null, isMarkedForReview: boolean, visited: boolean }
  const [answerMap, setAnswerMap] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [savingStatus, setSavingStatus] = useState('saved'); // 'saved' | 'saving' | 'offline'
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const autoSubmittedRef = useRef(false);
  const attemptIdRef = useRef(null);

  usePageMeta({
    title: quiz ? `Attempting: ${quiz.title}` : 'Online Quiz',
    description: 'Interactive online examination at MERIT EDUCATION.',
  });

  // Start or resume quiz on mount
  useEffect(() => {
    let active = true;
    async function initQuiz() {
      setLoading(true);
      setError('');
      try {
        const res = await api.post(`/quizzes/${id}/start`, {});
        if (!active) return;

        if (res.alreadySubmitted && res.attemptId) {
          navigate(`/quizzes/${id}/result/${res.attemptId}`, { replace: true });
          return;
        }

        setQuiz(res.quiz);
        setAttempt(res.attempt);
        attemptIdRef.current = res.attempt.id;
        setQuestions(res.questions || []);
        setRemainingSeconds(res.remainingSeconds ?? res.quiz.durationMinutes * 60);

        const initialMap = {};
        const savedAnswers = res.savedAnswers || [];
        const savedByQ = new Map(savedAnswers.map((a) => [a.questionId, a]));

        (res.questions || []).forEach((q, idx) => {
          const saved = savedByQ.get(q.id);
          initialMap[q.id] = {
            selectedOptionId: saved?.selectedOptionId ?? null,
            isMarkedForReview: Boolean(saved?.isMarkedForReview),
            visited: idx === 0 || Boolean(saved),
          };
        });
        setAnswerMap(initialMap);
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to start quiz.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    initQuiz();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const submitQuiz = useCallback(
    async (isAuto = false) => {
      if (!attemptIdRef.current || submitting) return;
      setSubmitting(true);
      try {
        const res = await api.post(`/quizzes/attempts/${attemptIdRef.current}/submit`, {
          autoSubmitted: isAuto,
        });
        navigate(`/quizzes/${id}/result/${res.attemptId || attemptIdRef.current}`, {
          replace: true,
        });
      } catch (err) {
        setSubmitting(false);
        setError(err.message || 'Failed to submit quiz. Please retry.');
      }
    },
    [id, navigate, submitting]
  );

  // Countdown timer
  useEffect(() => {
    if (!attempt || loading) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            submitQuiz(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [attempt, loading, submitQuiz]);

  // Mark visited when navigating
  useEffect(() => {
    const q = questions[currentIndex];
    if (!q) return;
    setAnswerMap((prev) => {
      const existing = prev[q.id];
      if (existing && existing.visited) return prev;
      return {
        ...prev,
        [q.id]: {
          selectedOptionId: existing?.selectedOptionId ?? null,
          isMarkedForReview: existing?.isMarkedForReview ?? false,
          visited: true,
        },
      };
    });
  }, [currentIndex, questions]);

  const persistAnswer = async (questionId, selectedOptionId, isMarkedForReview) => {
    if (!attemptIdRef.current) return;
    setSavingStatus('saving');
    try {
      const res = await api.post(`/quizzes/attempts/${attemptIdRef.current}/answers`, {
        questionId,
        selectedOptionId,
        isMarkedForReview,
      });
      if (res.autoSubmitted) {
        navigate(`/quizzes/${id}/result/${attemptIdRef.current}`, { replace: true });
        return;
      }
      setSavingStatus('saved');
    } catch {
      setSavingStatus('offline');
    }
  };

  const handleSelectOption = (questionId, optionId) => {
    const current = answerMap[questionId] || { isMarkedForReview: false };
    setAnswerMap((prev) => ({
      ...prev,
      [questionId]: {
        selectedOptionId: optionId,
        isMarkedForReview: current.isMarkedForReview,
        visited: true,
      },
    }));
    persistAnswer(questionId, optionId, current.isMarkedForReview);
  };

  const handleClearResponse = (questionId) => {
    const current = answerMap[questionId] || { isMarkedForReview: false };
    setAnswerMap((prev) => ({
      ...prev,
      [questionId]: {
        selectedOptionId: null,
        isMarkedForReview: current.isMarkedForReview,
        visited: true,
      },
    }));
    persistAnswer(questionId, null, current.isMarkedForReview);
  };

  const handleToggleReview = (questionId) => {
    const current = answerMap[questionId] || { selectedOptionId: null, isMarkedForReview: false };
    const nextReview = !current.isMarkedForReview;
    setAnswerMap((prev) => ({
      ...prev,
      [questionId]: {
        selectedOptionId: current.selectedOptionId,
        isMarkedForReview: nextReview,
        visited: true,
      },
    }));
    persistAnswer(questionId, current.selectedOptionId, nextReview);
  };

  if (loading) return <PageLoader label="Preparing your quiz session..." />;

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 font-heading text-xl font-bold text-[#102D59]">
            Unable to Load Quiz
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to={`/quizzes/${id}/instructions`}
              className="rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Back to Instructions
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  const currentState = answerMap[currentQuestion.id] || {
    selectedOptionId: null,
    isMarkedForReview: false,
    visited: true,
  };

  // Counts for summary
  let answeredCount = 0;
  let reviewCount = 0;
  let notAnsweredCount = 0;
  let notVisitedCount = 0;

  questions.forEach((q) => {
    const st = answerMap[q.id];
    if (!st || !st.visited) {
      notVisitedCount++;
    } else if (st.isMarkedForReview) {
      reviewCount++;
    } else if (st.selectedOptionId !== null && st.selectedOptionId !== undefined) {
      answeredCount++;
    } else {
      notAnsweredCount++;
    }
  });

  const isLowTime = remainingSeconds <= 60;

  return (
    <div className="min-h-screen bg-[#F5F8FC] pb-12">
      {/* Sticky Exam Top Bar */}
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-[#102D59] text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFD600]">
              {quiz?.category?.name || 'Online Exam'}
            </p>
            <h1 className="truncate font-heading text-base font-bold sm:text-lg">{quiz?.title}</h1>
          </div>

          <div className="flex items-center gap-3">
            {savingStatus === 'offline' ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/20 px-2.5 py-1 text-xs font-medium text-red-200">
                <WifiOff className="h-3.5 w-3.5" />
                Connection issue — retrying on next click
              </span>
            ) : savingStatus === 'saving' ? (
              <span className="hidden text-xs text-slate-300 sm:inline">Saving...</span>
            ) : (
              <span className="hidden items-center gap-1 text-xs text-emerald-300 sm:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved
              </span>
            )}

            <div
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-sm font-bold sm:text-base ${
                isLowTime ? 'animate-pulse bg-red-600 text-white' : 'bg-white/15 text-[#FFD600]'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTimer(remainingSeconds)}
            </div>

            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD600] px-4 py-2 text-xs font-bold text-[#102D59] transition hover:bg-[#f0c800] sm:text-sm"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto mt-6 grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Question Area */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <span className="rounded-lg bg-[#102D59]/8 px-3 py-1 text-xs font-bold text-[#102D59]">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-xs font-medium text-[#64748B]">
                Marks: +{currentQuestion.marks}
                {currentQuestion.negativeMarks > 0 ? ` | Negative: -${currentQuestion.negativeMarks}` : ''}
              </span>
            </div>

            <h2 className="mt-5 font-heading text-lg font-bold leading-relaxed text-[#102D59] sm:text-xl">
              {currentQuestion.questionText}
            </h2>

            {currentQuestion.imagePath && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
                <img
                  src={currentQuestion.imagePath}
                  alt={`Question ${currentIndex + 1}`}
                  className="mx-auto max-h-64 rounded-lg object-contain"
                />
              </div>
            )}

            {/* Options */}
            <div className="mt-6 space-y-3">
              {(currentQuestion.options || []).map((opt, idx) => {
                const isSelected = currentState.selectedOptionId === opt.id;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[#1D4ED8] bg-[#1D4ED8]/8 ring-2 ring-[#1D4ED8]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        isSelected
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-slate-100 text-[#102D59]'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="pt-0.5 text-sm font-medium text-[#172554] sm:text-base">
                      {opt.optionText}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleReview(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    currentState.isMarkedForReview
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-white text-[#64748B] hover:bg-slate-50'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {currentState.isMarkedForReview ? 'Marked for Review' : 'Mark for Review'}
                </button>

                <button
                  type="button"
                  onClick={() => handleClearResponse(currentQuestion.id)}
                  disabled={currentState.selectedOptionId === null}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear Response
                </button>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#102D59] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#102D59] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowConfirmModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD600] px-5 py-2 text-sm font-bold text-[#102D59] hover:bg-[#f0c800]"
                  >
                    Finish &amp; Submit
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Question Navigation Palette */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#102D59]">
              Question Palette
            </h3>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const st = answerMap[q.id];
                const isCurrent = idx === currentIndex;
                let style = 'border-slate-200 bg-slate-50 text-[#64748B]'; // Not visited

                if (st?.visited) {
                  if (st.isMarkedForReview) {
                    style = 'border-amber-400 bg-amber-100 text-amber-900';
                  } else if (st.selectedOptionId !== null && st.selectedOptionId !== undefined) {
                    style = 'border-emerald-500 bg-emerald-500 text-white';
                  } else {
                    style = 'border-rose-300 bg-rose-50 text-rose-700';
                  }
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex h-10 items-center justify-center rounded-xl border text-xs font-bold transition ${style} ${
                      isCurrent ? 'ring-2 ring-[#102D59] ring-offset-1' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded bg-emerald-500" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded border border-rose-300 bg-rose-50" />
                <span>Not Answered ({notAnsweredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded border border-amber-400 bg-amber-100" />
                <span>Marked Review ({reviewCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded border border-slate-200 bg-slate-50" />
                <span>Not Visited ({notVisitedCount})</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-heading text-xl font-bold text-[#102D59]">Submit Quiz?</h3>
            <p className="mt-2 text-sm text-[#64748B]">
              Once submitted, you cannot change your answers for this attempt.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F5F8FC] p-3 text-center text-xs">
              <div>
                <p className="font-bold text-emerald-700">{answeredCount + reviewCount}</p>
                <p className="text-[#64748B]">Attempted</p>
              </div>
              <div>
                <p className="font-bold text-rose-700">{notAnsweredCount + notVisitedCount}</p>
                <p className="text-[#64748B]">Unanswered</p>
              </div>
              <div>
                <p className="font-bold text-amber-700">{reviewCount}</p>
                <p className="text-[#64748B]">For Review</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-[#64748B] hover:bg-slate-50"
              >
                Continue Quiz
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitQuiz(false)}
                className="rounded-xl bg-[#102D59] px-5 py-2 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
