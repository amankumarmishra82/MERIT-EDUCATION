import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  HelpCircle,
  Award,
  AlertTriangle,
  CheckCircle2,
  Play,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageLoader } from '../components/Skeletons';

export function QuizInstructionsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [attemptInfo, setAttemptInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: quiz ? `${quiz.title} — Instructions` : 'Quiz Instructions',
    description: quiz ? quiz.description : 'Read quiz rules and instructions before starting.',
    canonicalPath: `/quizzes/${id}/instructions`,
  });

  useEffect(() => {
    let active = true;
    async function loadQuiz() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/quizzes/${id}`);
        if (!active) return;
        setQuiz(res.quiz);
        setAttemptInfo(res.attemptInfo || null);
      } catch (err) {
        if (active) setError(err.message || 'Quiz not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadQuiz();
    return () => {
      active = false;
    };
  }, [id, user]);

  if (loading) return <PageLoader label="Loading quiz instructions..." />;

  if (error || !quiz) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="font-heading text-2xl font-bold text-[#102D59]">Quiz Unavailable</h1>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <Link
            to="/quizzes"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  const questionCount = quiz.questionCount ?? 0;
  const maxMarks = quiz.maxMarks ?? Number((questionCount * (quiz.marksPerQuestion || 1)).toFixed(2));
  const usedAttempts = attemptInfo?.usedAttempts ?? 0;
  const hasInProgress = Boolean(attemptInfo?.inProgressAttemptId);
  const limitReached =
    quiz.maxAttempts > 0 && usedAttempts >= quiz.maxAttempts && !hasInProgress;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/quizzes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Quizzes
      </Link>

      <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-[#102D59] p-6 text-white sm:p-8">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#FFD600]">
            {quiz.category?.name}
          </span>
          <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">{quiz.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">{quiz.description}</p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Metrics */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-[#F5F8FC] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
                <Clock className="h-4 w-4 text-[#1D4ED8]" />
                Duration
              </div>
              <p className="mt-1 font-heading text-xl font-extrabold text-[#102D59]">
                {quiz.durationMinutes} Mins
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F8FC] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
                <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
                Questions
              </div>
              <p className="mt-1 font-heading text-xl font-extrabold text-[#102D59]">
                {questionCount} MCQs
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F8FC] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
                <Award className="h-4 w-4 text-[#1D4ED8]" />
                Max Marks
              </div>
              <p className="mt-1 font-heading text-xl font-extrabold text-[#102D59]">
                {maxMarks}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F8FC] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Passing Score
              </div>
              <p className="mt-1 font-heading text-xl font-extrabold text-[#102D59]">
                {quiz.passingPercentage}%
              </p>
            </div>
          </div>

          {/* Marking & Attempt Rules */}
          <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-sm sm:grid-cols-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Marks / Question
              </span>
              <p className="mt-0.5 font-bold text-[#102D59]">+{quiz.marksPerQuestion}</p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Negative Marking
              </span>
              <p className="mt-0.5 font-bold text-[#102D59]">
                {quiz.negativeMarks > 0 ? `-${quiz.negativeMarks} per wrong answer` : 'No negative marking'}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Maximum Attempts
              </span>
              <p className="mt-0.5 font-bold text-[#102D59]">
                {quiz.maxAttempts === 0
                  ? 'Unlimited'
                  : `${quiz.maxAttempts} ${user ? `(Used: ${usedAttempts})` : ''}`}
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6">
            <h2 className="font-heading text-lg font-bold text-[#102D59]">
              Examination Instructions
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#172554]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>
                  The countdown timer is strictly maintained on the server. When time expires, your quiz will be submitted automatically.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>
                  Your selected answers are saved automatically as you progress. If your page refreshes, you can resume from where you left off.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>
                  Use the question navigation palette to jump between questions, clear a response, or mark questions for review.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>
                  {quiz.showAnswersAfterSubmission
                    ? 'Detailed answer keys and explanations will be shown immediately after submission.'
                    : 'Only your score summary will be shown after submission.'}
                </span>
              </li>
            </ul>
          </div>

          {/* Action CTA */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            {questionCount === 0 ? (
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-800">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                This quiz does not have any questions yet.
              </div>
            ) : !user ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F5F8FC] p-5">
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-[#102D59]" />
                  <div>
                    <p className="text-sm font-bold text-[#102D59]">Free Student Account Required</p>
                    <p className="text-xs text-[#64748B]">
                      Sign in so we can save your quiz progress, attempts, and score history.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Link
                    to={`/login?next=/quizzes/${quiz.id}/instructions`}
                    className="rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-xl bg-[#FFD600] px-5 py-2.5 text-sm font-bold text-[#102D59] hover:bg-[#f0c800]"
                  >
                    Sign Up Free
                  </Link>
                </div>
              </div>
            ) : limitReached ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <div className="flex items-center gap-3 text-amber-900">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Maximum Attempts Reached</p>
                    <p className="text-xs">
                      You have completed all {quiz.maxAttempts} allowed attempts for this quiz.
                    </p>
                  </div>
                </div>
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-[#102D59] px-4 py-2 text-xs font-semibold text-white"
                >
                  View Past Results
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#64748B]">
                  {hasInProgress
                    ? 'You have an active in-progress attempt that you can resume.'
                    : 'Click below when you are ready to start the timer.'}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(`/quizzes/${quiz.id}/attempt`)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFD600] px-7 py-3.5 text-sm font-bold text-[#102D59] shadow-sm transition hover:bg-[#f0c800]"
                >
                  {hasInProgress ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {hasInProgress ? 'Resume Active Quiz' : 'Start Quiz Now'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
