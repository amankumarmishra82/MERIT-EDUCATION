import { Link } from 'react-router-dom';
import { Clock, HelpCircle, Award, ArrowRight, CheckCircle2 } from 'lucide-react';

export function QuizCard({ quiz }) {
  const questionCount = quiz.questionCount ?? quiz._count?.questions ?? 0;
  const maxMarks = quiz.maxMarks ?? Number((questionCount * (quiz.marksPerQuestion || 1)).toFixed(2));

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
          {quiz.category?.name || 'English Quiz'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          <CheckCircle2 className="h-3 w-3" />
          Free Quiz
        </span>
      </div>

      <h3 className="mt-3 line-clamp-2 font-heading text-lg font-bold text-[#102D59]">
        <Link to={`/quizzes/${quiz.id}/instructions`} className="hover:text-[#1D4ED8]">
          {quiz.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#64748B]">
        {quiz.description}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#F5F8FC] p-3 text-xs text-[#172554]">
        <div className="flex items-center gap-1.5">
          <HelpCircle className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span className="font-medium">{questionCount} Questions</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span className="font-medium">{quiz.durationMinutes} Mins</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Award className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span className="font-medium">{maxMarks} Marks</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-[#102D59]">Pass:</span>
          <span>{quiz.passingPercentage}%</span>
        </div>
      </div>

      <Link
        to={`/quizzes/${quiz.id}/instructions`}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#102D59] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
      >
        Start Quiz
        <ArrowRight className="h-4 w-4 text-[#FFD600]" />
      </Link>
    </article>
  );
}
