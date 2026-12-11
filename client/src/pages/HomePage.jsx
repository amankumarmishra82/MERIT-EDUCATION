import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Award,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  FileText,
  BrainCircuit,
  Bell,
  Phone,
  MapPin,
  MessageCircle,
  GraduationCap,
} from 'lucide-react';
import { api } from '../services/api';
import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { TeacherPortrait } from '../components/TeacherPortrait';
import { MaterialCard } from '../components/MaterialCard';
import { QuizCard } from '../components/QuizCard';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { CardSkeleton } from '../components/Skeletons';

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Free Study Materials',
    description: 'Download structured PDF notes and practice sheets without any fees or hidden charges.',
    icon: FileText,
  },
  {
    title: 'Easy Learning Resources',
    description: 'Clear explanations tailored for Hindi-medium and English-medium learners alike.',
    icon: BookOpen,
  },
  {
    title: 'English Grammar Practice',
    description: 'Step-by-step coverage of tenses, voice, narration, articles, and sentence structure.',
    icon: CheckCircle2,
  },
  {
    title: 'Vocabulary Development',
    description: 'Practical daily-use words, idioms, phrases, and contextual usage lists.',
    icon: Sparkles,
  },
  {
    title: 'Interactive Quizzes',
    description: 'Timed MCQ quizzes with instant server-verified scoring and detailed explanations.',
    icon: BrainCircuit,
  },
  {
    title: 'Regular Educational Updates',
    description: 'Stay informed about new study batches, material uploads, and important notices.',
    icon: Bell,
  },
];

export function HomePage() {
  const { settings } = useSiteSettings();
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: `${settings.instituteName} | ${settings.tagline}`,
    description:
      'Improve Your English. Build Your Confidence. Free English learning PDFs, grammar notes, vocabulary materials, and interactive MCQ quizzes by Naval Sir on EasyEnglish.',
    canonicalPath: '/',
  });

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [matRes, quizRes, annRes] = await Promise.all([
          api.get('/materials?limit=6&sort=newest').catch(() => ({ materials: [] })),
          api.get('/quizzes?limit=6&sort=popular').catch(() => ({ quizzes: [] })),
          api.get('/announcements?limit=3').catch(() => ({ announcements: [] })),
        ]);
        if (!active) return;
        setMaterials(matRes.materials || []);
        setQuizzes(quizRes.quizzes || []);
        setAnnouncements(annRes.announcements || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const subjects = (settings.teachingSubjects || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#102D59] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(29,78,216,0.45),_transparent_55%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFD600]">
              <GraduationCap className="h-4 w-4" />
              <span>{settings.instituteName} &bull; {settings.tagline}</span>
            </div>

            <h1 className="mt-5 font-heading text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Improve Your English. Build Your Confidence.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Explore free English learning resources, grammar notes, vocabulary materials and interactive quizzes.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/materials"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFD600] px-6 py-3.5 text-sm font-bold text-[#102D59] shadow-md transition hover:bg-[#f0c800]"
              >
                Explore Study Materials
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/quizzes"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Start Practicing
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-white/15 pt-6 text-xs text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#FFD600]" />
                100% Free Study PDFs
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#FFD600]" />
                Sample Preview Without Login
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#FFD600]" />
                Timed MCQ Quizzes
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <div className="relative w-full max-w-sm">
              <TeacherPortrait
                photoUrl={settings.teacherPhotoUrl}
                teacherName={settings.teacherName}
                className="aspect-[4/5] w-full"
              />
              <div className="mt-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-sm font-bold text-white">{settings.teacherName}</p>
                <p className="text-xs text-[#FFD600]">Spoken English &amp; Grammar Educator</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Teacher Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <TeacherPortrait
              photoUrl={settings.teacherPhotoUrl}
              teacherName={settings.teacherName}
              className="aspect-square w-full max-w-xs mx-auto"
            />
          </div>
          <div className="lg:col-span-8">
            <span className="inline-block rounded-full bg-[#1D4ED8]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Meet Your Teacher
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
              {settings.teacherName}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#64748B]">{settings.teacherIntro}</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {settings.teacherQualifications && (
                <div className="rounded-xl bg-[#F5F8FC] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#102D59]">
                    Qualifications
                  </p>
                  <p className="mt-1 text-sm text-[#172554]">{settings.teacherQualifications}</p>
                </div>
              )}
              {settings.teacherExperience && (
                <div className="rounded-xl bg-[#F5F8FC] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#102D59]">
                    Experience
                  </p>
                  <p className="mt-1 text-sm text-[#172554]">{settings.teacherExperience}</p>
                </div>
              )}
            </div>

            {subjects.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wide text-[#102D59]">
                  Teaching Focus
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {subjects.map((subject) => (
                    <span
                      key={subject}
                      className="rounded-full border border-slate-200 bg-[#F5F8FC] px-3 py-1 text-xs font-medium text-[#172554]"
                    >
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-[#102D59] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                View Profile
                <ArrowRight className="h-4 w-4 text-[#FFD600]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Latest Study Materials */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Free PDF Library
            </span>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
              Latest Study Materials
            </h2>
          </div>
          <Link
            to="/materials"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            Browse All PDFs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : materials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[#64748B]">
            Study materials will appear here once published by an administrator.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {materials.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Online Quizzes */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Test Your Skills
            </span>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
              Latest &amp; Popular Online Quizzes
            </h2>
          </div>
          <Link
            to="/quizzes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            View All Quizzes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : quizzes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[#64748B]">
            Quizzes will appear here once published by an administrator.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Important Updates */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Notice Board
            </span>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
              Important Updates &amp; Announcements
            </h2>
          </div>
          <Link
            to="/updates"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            All Updates
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : announcements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[#64748B]">
            No active announcements right now.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {announcements.map((item) => (
              <AnnouncementCard key={item.id} announcement={item} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Why Choose Merit Education? */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Student-First Learning
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#102D59] sm:text-3xl">
              Why Choose EasyEnglish?
            </h2>
            <p className="mt-3 text-sm text-[#64748B] sm:text-base">
              Built to make structured English learning accessible and free for every student.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-6 transition hover:border-[#1D4ED8]/30 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102D59] text-[#FFD600]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#102D59]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Institute Introduction & 8. Contact Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-3xl bg-[#102D59] p-8 text-white shadow-sm lg:col-span-7 sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFD600]">
              <Award className="h-4 w-4" />
              About Our Institute
            </div>
            <h2 className="mt-4 font-heading text-2xl font-extrabold sm:text-3xl">
              {settings.instituteName}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
              {settings.instituteIntro}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {settings.instituteMission}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="rounded-xl bg-[#FFD600] px-5 py-2.5 text-sm font-bold text-[#102D59] transition hover:bg-[#f0c800]"
              >
                Read Full Profile
              </Link>
              <Link
                to="/signup"
                className="rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Join Free Now
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-5 sm:p-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Get In Touch
              </span>
              <h2 className="mt-2 font-heading text-2xl font-extrabold text-[#102D59]">
                Contact {settings.instituteName}
              </h2>
              <div className="mt-5 space-y-4 text-sm text-[#172554]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                  <span>{settings.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
                  <a href={`tel:${settings.phone}`} className="font-semibold hover:text-[#1D4ED8]">
                    {settings.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 shrink-0 text-emerald-600" />
                  <a
                    href={`https://wa.me/91${(settings.whatsapp || settings.phone).replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Link
                to="/contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102D59] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                Open Contact Page &amp; Form
                <ArrowRight className="h-4 w-4 text-[#FFD600]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
