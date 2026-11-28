import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Course } from '../types';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  Award,
  Video,
  PlayCircle,
  Lock,
  ArrowRight,
  ShieldCheck,
  Star,
  Layers,
} from 'lucide-react';

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    api
      .getCourseBySlug(slug)
      .then((res) => {
        if (res.success && res.course) {
          setCourse(res.course);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    // Check if enrolled
    if (user) {
      api.getMyEnrollments().then((res) => {
        if (res.success && res.enrollments) {
          const match = res.enrollments.find((e: any) => e.course?.slug === slug);
          if (match) setIsEnrolled(true);
        }
      });
    }
  }, [slug, user]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!course) return;

    setEnrolling(true);
    try {
      const res = await api.enroll(course.id);
      if (res.success) {
        setIsEnrolled(true);
        // Find first lesson to begin immediately
        const firstLessonId = course.modules?.[0]?.lessons?.[0]?.id;
        if (firstLessonId) {
          navigate(`/learn/${firstLessonId}`);
        } else {
          navigate('/student/dashboard');
        }
      }
    } catch (err: any) {
      alert(err.message || 'Enrollment error');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-96 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold">Course Not Found</h2>
        <Link to="/courses" className="text-brand-600 underline text-sm">Return to Catalog</Link>
      </div>
    );
  }

  const totalLessons = course.modules?.reduce((acc, m) => acc + m.lessons.length, 0) || 0;
  const totalDuration = course.modules?.reduce(
    (acc, m) => acc + m.lessons.reduce((lAcc, l) => lAcc + l.durationMinutes, 0),
    0
  ) || 0;

  return (
    <div className="pb-20">
      {/* Course Banner Header */}
      <section className="bg-white border-b border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-md">
                  {course.category?.name || 'Curriculum'}
                </span>
                <span className="text-xs font-semibold uppercase text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                  {course.level} Level
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {course.title}
              </h1>

              {course.subtitle && (
                <p className="text-base text-slate-600 leading-relaxed">
                  {course.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-500">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <div className="w-6 h-6 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs">
                    {course.instructor?.firstName?.[0] || 'I'}
                  </div>
                  <span>Instructor: {course.instructor?.firstName} {course.instructor?.lastName}</span>
                </div>
                <div className="flex items-center gap-1 text-amber-500 font-semibold">
                  <Star className="w-4 h-4 fill-current" /> 4.9 (Verified Reviews)
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" /> {totalLessons} Lessons ({Math.round(totalDuration / 60)} hrs)
                </div>
              </div>
            </div>

            {/* Sticky Action Card */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-6 space-y-5">
              <div className="aspect-video rounded-xl overflow-hidden relative bg-slate-100">
                <img
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800'}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-slate-900">
                  {course.isFree ? 'Free' : `₹${course.price}`}
                </span>
                <span className="text-xs text-slate-400 font-medium">Lifetime access · GST inclusive</span>
              </div>

              {isEnrolled ? (
                <button
                  onClick={() => {
                    const firstLessonId = course.modules?.[0]?.lessons?.[0]?.id;
                    if (firstLessonId) navigate(`/learn/${firstLessonId}`);
                    else navigate('/student/dashboard');
                  }}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <PlayCircle className="w-5 h-5" />
                  Continue Learning
                </button>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 disabled:opacity-50"
                >
                  {enrolling ? 'Enrolling...' : course.isFree ? 'Enroll for Free' : 'Enroll Now'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Live interactive session invites included
                </p>
                <p className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-brand-600" /> Official downloadable PDF certificate
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-slate-400" /> UPI, NetBanking & Cards accepted (Test Mode)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Breakdown */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-8">
            {/* Description */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Course Overview</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>

            {/* Modules and Lessons */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Curriculum Structure</h2>
              <div className="space-y-3">
                {course.modules?.map((mod, index) => (
                  <div key={mod.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                    <div className="p-4 bg-slate-50/60 flex items-center justify-between border-b border-slate-100">
                      <div>
                        <span className="text-xs font-semibold text-brand-600 uppercase">Module {index + 1}</span>
                        <h3 className="font-bold text-sm text-slate-800">{mod.title}</h3>
                      </div>
                      <span className="text-xs text-slate-500">{mod.lessons.length} lessons</span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {mod.lessons.map((lesson) => (
                        <div key={lesson.id} className="p-3.5 px-4 flex items-center justify-between text-sm hover:bg-slate-50/50 transition">
                          <div className="flex items-center gap-3">
                            {isEnrolled || lesson.isFreePreview ? (
                              <PlayCircle className="w-4 h-4 text-brand-600" />
                            ) : (
                              <Lock className="w-4 h-4 text-slate-400" />
                            )}
                            <span className="text-slate-700 font-medium">{lesson.title}</span>
                            {lesson.isFreePreview && (
                              <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                Preview
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400">{lesson.durationMinutes} min</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
