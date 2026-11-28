import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Enrollment, LiveClass } from '../types';
import {
  BookOpen,
  Award,
  Video,
  CheckCircle2,
  Clock,
  PlayCircle,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [upcomingLive, setUpcomingLive] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getMyEnrollments(), api.getLiveClasses()])
      .then(([enrRes, liveRes]) => {
        if (enrRes.success && enrRes.enrollments) setEnrollments(enrRes.enrollments);
        if (liveRes.success && liveRes.liveClasses) setUpcomingLive(liveRes.liveClasses.slice(0, 3));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const completedCount = enrollments.filter((e) => e.isCompleted).length;
  const inProgressCount = enrollments.length - completedCount;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pick up where you left off or join your scheduled cohort live rooms.
          </p>
        </div>

        <Link
          to="/courses"
          className="self-start sm:self-auto px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl transition shadow-sm"
        >
          Browse More Courses
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-brand-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{enrollments.length}</p>
            <p className="text-xs text-slate-500">Enrolled Curriculums</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{completedCount}</p>
            <p className="text-xs text-slate-500">Completed Courses</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{upcomingLive.length}</p>
            <p className="text-xs text-slate-500">Live Sessions Queued</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Enrolled Courses & Live Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Enrolled Courses */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Enrolled Courses</h2>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
              ))}
            </div>
          ) : enrollments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center space-y-3">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No active course enrollments</p>
              <p className="text-xs text-slate-500">Explore the catalog to start learning.</p>
              <Link
                to="/courses"
                className="inline-block mt-2 px-4 py-2 bg-brand-50 text-brand-700 rounded-lg text-xs font-semibold"
              >
                Find a Course
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {enrollments.map((en) => {
                const firstLessonId = en.course.modules?.[0]?.lessons?.[0]?.id;
                return (
                  <div
                    key={en.id}
                    className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                        <img
                          src={en.course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800'}
                          alt={en.course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                          {en.course.category?.name || 'Curriculum'}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 leading-snug">{en.course.title}</h3>
                        <p className="text-xs text-slate-400">
                          Instructor: {en.course.instructor?.firstName} {en.course.instructor?.lastName}
                        </p>
                      </div>
                    </div>

                    <div className="w-full sm:w-48 space-y-2 shrink-0">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-500">Progress</span>
                        <span className="text-brand-600">{Math.round(en.progressPercent)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-brand-600 rounded-full"
                          style={{ width: `${en.progressPercent}%` }}
                        ></div>
                      </div>

                      {firstLessonId && (
                        <Link
                          to={`/learn/${firstLessonId}`}
                          className="w-full mt-2 py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition"
                        >
                          <PlayCircle className="w-3.5 h-3.5 text-brand-600" />
                          {en.progressPercent > 0 ? 'Resume Course' : 'Start Course'}
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Classes Queued */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Upcoming Live</h2>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4 shadow-sm">
            {upcomingLive.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No scheduled live sessions yet.</p>
            ) : (
              upcomingLive.map((lc) => (
                <div key={lc.id} className="p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
                  <span className="text-[10px] font-bold text-accent-orange uppercase bg-orange-50 px-1.5 py-0.5 rounded">
                    Live Broadcast
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 leading-snug">{lc.title}</h4>
                  <p className="text-[11px] text-slate-500">
                    {new Date(lc.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <Link
                    to={`/live/${lc.id}`}
                    className="inline-block w-full text-center py-1.5 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 transition"
                  >
                    Enter Live Room
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
