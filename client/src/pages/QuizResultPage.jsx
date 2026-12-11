import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  ArrowLeft,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageLoader } from '../components/Skeletons';

function formatDuration(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function QuizResultPage() {
  const { id, attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: result ? `Result: ${result.quiz.title}` : 'Quiz Result',
    description: 'View your quiz score breakdown and answer explanations at MERIT EDUCATION.',
  });

  useEffect(() => {
    let active = true;
    async function loadResult() {
      setLoading(true);
      try {
        const res = await api.get(`/quizzes/attempts/${attemptId}/result`);
        if (active) setResult(res);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load result.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadResult();
    return () => {
      active = false;
    };
  }, [attemptId]);

  if (loading) return <PageLoader label="Calculating your result..." />;

  if (error || !result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="font-heading text-2xl font-bold text-[#102D59]">Result Unavailable</h1>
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

  const { attempt, quiz, review } = result;
  const passed = attempt.percentage >= quiz.passingPercentage;
  const totalQuestions = attempt.correctCount + attempt.incorrectCount + attempt.unansweredCount;
  const attemptedQuestions = attempt.correctCount + attempt.incorrectCount;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Quizzes
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102D59] hover:underline"
        >
          Go to Student Dashboard
        </Link>
      </div>

      {/* Summary Banner */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div
          className={`p-6 text-white sm:p-8 ${
            passed ? 'bg-gradient-to-r from-[#102D59] to-emerald-800' : 'bg-gradient-to-r from-[#102D59] to-rose-900'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                  passed ? 'bg-emerald-400/20 text-emerald-200' : 'bg-rose-400/20 text-rose-200'
                }`}
              >
                {passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {passed ? 'PASSED' : 'NEEDS IMPROVEMENT'}
              </span>
              <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">
                {quiz.title}
              </h1>
              <p className="mt-1 text-sm text-slate-200">
                Passing criteria: {quiz.passingPercentage}% &bull; Status: {attempt.status}
              </p>
            </div>

            <div className="rounded-2xl bg-white/15 px-6 py-4 text-center backdrop-blur-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD600]">
                Final Score
              </p>
              <p className="mt-1 font-heading text-3xl font-extrabold">
                {attempt.score} / {attempt.maxScore}
              </p>
              <p className="text-sm font-semibold text-slate-100">{attempt.percentage.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        {/* Stat Grid */}
        <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl bg-[#F5F8FC] p-4 text-center">
            <p className="text-xs text-[#64748B]">Total</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-[#102D59]">
              {totalQuestions}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F5F8FC] p-4 text-center">
            <p className="text-xs text-[#64748B]">Attempted</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-[#1D4ED8]">
              {attemptedQuestions}
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-4 text-center">
            <p className="text-xs text-emerald-700">Correct</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-emerald-700">
              {attempt.correctCount}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50 p-4 text-center">
            <p className="text-xs text-rose-700">Incorrect</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-rose-700">
              {attempt.incorrectCount}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-4 text-center">
            <p className="text-xs text-[#64748B]">Unanswered</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-[#64748B]">
              {attempt.unansweredCount}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F5F8FC] p-4 text-center">
            <p className="flex items-center justify-center gap-1 text-xs text-[#64748B]">
              <Clock className="h-3.5 w-3.5" /> Time Taken
            </p>
            <p className="mt-1 font-heading text-xl font-extrabold text-[#102D59]">
              {formatDuration(attempt.timeTakenSeconds)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <Award className="h-4 w-4 text-[#1D4ED8]" />
            <span>Result verified and saved to your student profile.</span>
          </div>
          <Link
            to={`/quizzes/${id}/instructions`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102D59] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retake / View Quiz
          </Link>
        </div>
      </div>

      {/* Answer Review */}
      {review && review.length > 0 ? (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-[#102D59]">
            <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
            Answer Review &amp; Explanations
          </h2>
          <div className="mt-4 space-y-4">
            {review.map((item, idx) => (
              <div
                key={item.questionId}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                    Question {idx + 1}
                  </span>
                  {item.selectedOptionId === null ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#64748B]">
                      <MinusCircle className="h-3.5 w-3.5" />
                      Unanswered (0)
                    </span>
                  ) : item.isCorrect ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Correct (+{item.marksAwarded})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                      <XCircle className="h-3.5 w-3.5" />
                      Incorrect ({item.marksAwarded})
                    </span>
                  )}
                </div>

                <p className="mt-2 font-heading text-base font-bold text-[#102D59]">
                  {item.questionText}
                </p>

                <div className="mt-4 grid gap-2">
                  {item.options.map((opt) => {
                    const isStudentChoice = opt.id === item.selectedOptionId;
                    const isCorrectOpt = opt.isCorrect;

                    let boxClass = 'border-slate-200 bg-slate-50/50 text-[#172554]';
                    if (isCorrectOpt) {
                      boxClass = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
                    } else if (isStudentChoice && !isCorrectOpt) {
                      boxClass = 'border-rose-300 bg-rose-50 text-rose-900';
                    }

                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm ${boxClass}`}
                      >
                        <span>{opt.optionText}</span>
                        <div className="flex items-center gap-2 text-xs">
                          {isStudentChoice && (
                            <span className="rounded bg-white/80 px-2 py-0.5 font-semibold text-[#102D59]">
                              Your Answer
                            </span>
                          )}
                          {isCorrectOpt && (
                            <span className="rounded bg-emerald-600 px-2 py-0.5 font-semibold text-white">
                              Correct
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {item.explanation && (
                  <div className="mt-4 rounded-xl border-l-4 border-[#1D4ED8] bg-[#F5F8FC] p-3.5 text-sm text-[#172554]">
                    <span className="font-bold text-[#102D59]">Explanation: </span>
                    {item.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-[#64748B]">
          Answer review is disabled for this quiz by the instructor.
        </div>
      )}
    </div>
  );
}
