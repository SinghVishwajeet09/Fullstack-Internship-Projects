import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Play,
  Users,
  Video,
  Award,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Star,
} from 'lucide-react';
import { api } from '../services/api';
import { Course } from '../types';

export const LandingPage: React.FC = () => {
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getCourses({ sort: 'created' })
      .then((res) => {
        if (res.success && res.courses) {
          setFeaturedCourses(res.courses.slice(0, 3));
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-700">
                <Sparkles className="w-3.5 h-3.5" />
                Live interactive cohort learning & self-paced mastery
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Master modern skills with <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-accent-purple to-accent-orange">real-time mentors</span>.
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
                Learnova bridges self-paced video curriculum with ultra-low latency live classes, interactive quizzes, automated PDF certifications, and mentor office hours.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  to="/courses"
                  className="px-6 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-xl shadow-lg shadow-brand-500/25 transition flex items-center justify-center gap-2"
                >
                  Explore Catalog
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/live"
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-medium rounded-xl border border-slate-200 transition flex items-center justify-center gap-2"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-accent-orange"></span>
                  Join a Live Class
                </Link>
              </div>

              {/* Social Proof Stats */}
              <div className="pt-8 grid grid-cols-3 gap-6 border-t border-slate-200/80">
                <div>
                  <p className="text-2xl font-bold text-slate-900">100%</p>
                  <p className="text-xs text-slate-500 mt-0.5">Verified Instructors</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">&lt;50ms</p>
                  <p className="text-xs text-slate-500 mt-0.5">LiveKit WebRTC</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">Instant</p>
                  <p className="text-xs text-slate-500 mt-0.5">PDF Certification</p>
                </div>
              </div>
            </div>

            {/* Right Hero Graphic Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-6 space-y-5">
                {/* Visual Header */}
                <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-100 border border-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800"
                    alt="Course Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent flex items-end p-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/90 text-white text-xs font-semibold backdrop-blur-sm">
                      <Video className="w-3.5 h-3.5" /> Next Live: Today, 6:30 PM (IST)
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span>ENTERPRISE CLOUD ARCHITECTURE</span>
                    <span className="text-brand-600 font-bold text-sm">₹2,499</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg leading-snug">
                    Architecting Enterprise Microservices & UPI Payment Scale on Cloud
                  </h3>
                </div>

                {/* Progress demo */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span className="font-medium">Curriculum Progress</span>
                    <span className="font-bold text-brand-600">85% Complete</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-brand-500 to-accent-purple w-[85%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Everything required to teach and excel</h2>
          <p className="text-slate-600 text-sm">A unified platform built for modern learners, professional mentors, and educational organizations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-brand-600 flex items-center justify-center">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Real-Time LiveKit Classes</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Join ultra low-latency WebRTC live broadcast rooms with synchronized chat, screen sharing, and mentor Q&A.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Transcoded Video Player</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Adaptive HLS bitrates powered by background transcode queues ensure buffer-free learning on mobile or broadband.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Automated Certificates</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Earn cryptographically signed, downloadable high-res PDF completion certificates with unique verification IDs.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Popular Courses</h2>
            <p className="text-sm text-slate-500">Pick from top-rated programs taught by industry authorities.</p>
          </div>
          <Link to="/courses" className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            View All Courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((c) => (
              <Link
                key={c.id}
                to={`/courses/${c.slug}`}
                className="group bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="aspect-video relative overflow-hidden bg-slate-100">
                  <img
                    src={c.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800'}
                    alt={c.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-white/95 text-slate-800 text-xs font-bold shadow-sm">
                    {c.isFree ? 'Free' : `₹${c.price}`}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                      {c.category?.name || 'Curriculum'}
                    </span>
                    <h3 className="font-bold text-slate-900 group-hover:text-brand-600 transition leading-snug line-clamp-2">
                      {c.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                    <span className="flex items-center gap-1 text-amber-500 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current" /> {c.averageRating || 5.0}
                    </span>
                    <span>{c.totalLessons || 12} Lessons</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
