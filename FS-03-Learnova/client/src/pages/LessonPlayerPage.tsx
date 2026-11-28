import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  Play,
  CheckCircle,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Award,
  Video,
  FileText,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';

export const LessonPlayerPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [certificateData, setCertificateData] = useState<any>(null);

  // Quiz submission state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  useEffect(() => {
    if (!lessonId) return;
    setLoading(true);
    setQuizResult(null);
    setQuizAnswers({});

    api
      .getLesson(lessonId)
      .then((res) => {
        if (res.success && res.lesson) {
          setLesson(res.lesson);
          setProgress(res.progress);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [lessonId]);

  const handleToggleComplete = async () => {
    if (!lesson) return;
    setMarking(true);
    try {
      const isCompletedNow = !progress?.isCompleted;
      const res = await api.updateLessonProgress(lesson.id, {
        isCompleted: isCompletedNow,
      });

      if (res.success) {
        setProgress(res.progress);
        if (res.certificate) {
          setCertificateData(res.certificate);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update progress');
    } finally {
      setMarking(false);
    }
  };

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson?.quiz) return;
    setQuizSubmitting(true);

    try {
      const res = await api.submitQuiz(lesson.quiz.id, quizAnswers);
      if (res.success) {
        setQuizResult(res);
        if (res.isPassed) {
          // auto mark lesson complete on pass
          handleToggleComplete();
        }
      }
    } catch (err: any) {
      alert(err.message || 'Quiz submission failed');
    } finally {
      setQuizSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <p className="text-sm font-medium animate-pulse">Loading course player...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Lesson not found.</p>
      </div>
    );
  }

  const getYouTubeEmbedUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    try {
      // Handles https://www.youtube.com/watch?v=ID or https://youtu.be/ID or https://www.youtube.com/embed/ID
      if (url.includes('youtube.com/embed/')) {
        return url;
      }
      if (url.includes('youtu.be/')) {
        const id = url.split('youtu.be/')[1]?.split('?')[0];
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
      }
      if (url.includes('youtube.com/watch')) {
        const urlParams = new URL(url).searchParams;
        const v = urlParams.get('v');
        return v ? `https://www.youtube.com/embed/${v}?autoplay=1&rel=0` : null;
      }
      return null;
    } catch {
      return null;
    }
  };

  const youtubeEmbedUrl = getYouTubeEmbedUrl(lesson.videoUrl);

  const course = lesson.module.course;
  const allModules = course.modules || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Learning Bar */}
      <div className="h-14 border-b border-slate-800 bg-slate-900/90 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to={`/courses/${course.slug}`}
            className="text-xs text-slate-400 hover:text-white transition flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Exit to Course
          </Link>
          <span className="text-slate-700">|</span>
          <span className="text-xs font-semibold text-slate-300 truncate max-w-sm sm:max-w-md">
            {course.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {certificateData && (
            <a
              href={certificateData.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg transition flex items-center gap-1.5 shadow-sm"
            >
              <Award className="w-3.5 h-3.5" /> Download Certificate
            </a>
          )}

          <button
            onClick={handleToggleComplete}
            disabled={marking}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              progress?.isCompleted
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-brand-600 hover:bg-brand-700 text-white'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            {progress?.isCompleted ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      {/* Main Workspace (Player + Sidebar) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Video / Interactive Workspace */}
        <div className="lg:col-span-8 flex flex-col bg-black overflow-y-auto">
          {/* Video Player Display */}
          <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center">
            {youtubeEmbedUrl ? (
              <iframe
                src={youtubeEmbedUrl}
                title={lesson.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : lesson.videoUrl ? (
              <video
                controls
                src={lesson.videoUrl}
                className="w-full h-full object-contain"
                poster={course.thumbnail}
              />
            ) : (
              <div className="text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-brand-400">
                  <Play className="w-8 h-8 fill-current ml-1" />
                </div>
                <h3 className="text-base font-bold text-slate-200">{lesson.title}</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Stream ready: Adaptive HLS transcoding active. Use the video player controls or review the interactive lesson material below.
                </p>
              </div>
            )}
          </div>

          {/* Lesson Notes & Interactive Quiz Tab */}
          <div className="p-6 bg-slate-900 flex-1 space-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                {lesson.module.title}
              </span>
              <h2 className="text-xl font-bold text-white mt-1.5">{lesson.title}</h2>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                {lesson.description || 'Follow along with the hands-on code examples and complete the check for understanding below.'}
              </p>
            </div>

            {/* Quiz Section if lesson has quiz */}
            {lesson.quiz && (
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-accent-purple" />
                    <h3 className="font-bold text-sm text-white">Lesson Quiz: {lesson.quiz.title}</h3>
                  </div>
                  <span className="text-xs text-slate-400">Passing Score: {lesson.quiz.passingScore}%</span>
                </div>

                {quizResult ? (
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">Your Score: {quizResult.score}%</span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded ${
                          quizResult.isPassed
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {quizResult.isPassed ? 'PASSED' : 'RETRY NEEDED'}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      {quizResult.results.map((r: any, idx: number) => (
                        <div key={idx} className="p-2.5 rounded bg-slate-950 border border-slate-800 space-y-1">
                          <p className="font-semibold text-slate-200">
                            {idx + 1}. {r.questionText}
                          </p>
                          <p className={r.isCorrect ? 'text-emerald-400' : 'text-red-400'}>
                            {r.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                          </p>
                          {r.explanation && <p className="text-slate-400 text-[11px]">{r.explanation}</p>}
                        </div>
                      ))}
                    </div>

                    {!quizResult.isPassed && (
                      <button
                        onClick={() => setQuizResult(null)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-white"
                      >
                        Try Again
                      </button>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleQuizSubmit} className="space-y-4">
                    {lesson.quiz.questions.map((q: any, idx: number) => (
                      <div key={q.id} className="space-y-2">
                        <p className="text-xs font-semibold text-slate-300">
                          {idx + 1}. {q.questionText}
                        </p>
                        <div className="space-y-1.5 pl-2">
                          {q.options.map((opt: any) => (
                            <label
                              key={opt.id}
                              className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer border transition ${
                                quizAnswers[q.id] === opt.id
                                  ? 'bg-brand-600/20 border-brand-500 text-white'
                                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                value={opt.id}
                                checked={quizAnswers[q.id] === opt.id}
                                onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt.id })}
                                className="text-brand-500 focus:ring-0"
                              />
                              <span>{opt.optionText}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      type="submit"
                      disabled={quizSubmitting || Object.keys(quizAnswers).length < lesson.quiz.questions.length}
                      className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white text-xs font-bold rounded-lg transition"
                    >
                      {quizSubmitting ? 'Scoring...' : 'Submit Quiz'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Course Syllabus Sidebar */}
        <div className="lg:col-span-4 bg-slate-900 border-l border-slate-800 flex flex-col h-full overflow-y-auto">
          <div className="p-4 border-b border-slate-800">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Course Content</h3>
          </div>

          <div className="divide-y divide-slate-800/80">
            {allModules.map((mod: any, mIdx: number) => (
              <div key={mod.id} className="p-3">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Module {mIdx + 1}: {mod.title}
                </p>
                <div className="space-y-1">
                  {mod.lessons.map((les: any) => {
                    const isCurrent = les.id === lesson.id;
                    const course = lesson.module.course;
  const allModules = course.modules || [];

  return (
                      <button
                        key={les.id}
                        onClick={() => navigate(`/learn/${les.id}`)}
                        className={`w-full text-left p-2.5 rounded-lg text-xs flex items-center justify-between transition ${
                          isCurrent
                            ? 'bg-brand-600 text-white font-semibold'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Play className={`w-3.5 h-3.5 ${isCurrent ? 'fill-current' : 'text-slate-500'}`} />
                          <span className="truncate">{les.title}</span>
                        </div>
                        <span className="text-[10px] opacity-70 ml-2 shrink-0">{les.durationMinutes}m</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
