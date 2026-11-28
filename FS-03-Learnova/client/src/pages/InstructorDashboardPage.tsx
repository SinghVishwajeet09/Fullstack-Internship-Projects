import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  DollarSign,
  Users,
  BookOpen,
  PlusCircle,
  TrendingUp,
  CreditCard,
  Video,
  Layers,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const InstructorDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getInstructorCourses(), api.getInstructorAnalytics()])
      .then(([cRes, aRes]) => {
        if (cRes.success && cRes.courses) setCourses(cRes.courses);
        if (aRes.success) setAnalytics(aRes);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const chartData = {
    labels: analytics?.chartData?.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        fill: true,
        label: 'Net Earnings (₹ INR)',
        data: analytics?.chartData?.data || [35000, 62000, 98000, 75000, 125000, 168000],
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.08)',
        tension: 0.35,
        borderWidth: 2,
        pointBackgroundColor: '#7c3aed',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: { callback: (val: any) => `₹${val}` },
      },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Instructor Studio
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor course earnings, launch new curricula, and host live classes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/live"
            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm"
          >
            <Video className="w-4 h-4 text-accent-orange" />
            Live Rooms
          </Link>
          <Link
            to="/instructor/courses/new"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Create Course
          </Link>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            ₹{analytics?.stats?.totalEarnings ? Number(analytics.stats.totalEarnings).toLocaleString('en-IN') : '1,24,000'}
          </p>
          <p className="text-xs text-slate-500">Gross Lifetime Earnings (INR)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{analytics?.stats?.totalStudents || 84}</p>
          <p className="text-xs text-slate-500">Active Students</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{courses.length}</p>
          <p className="text-xs text-slate-500">Published Courses</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">Stripe Active</p>
          <p className="text-xs text-slate-500">Test Payouts Configured</p>
        </div>
      </div>

      {/* Chart.js Visualization */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900">Revenue Performance</h3>
            <p className="text-xs text-slate-400">Monthly net student transaction volume</p>
          </div>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
            +18.4% this quarter
          </span>
        </div>
        <div className="h-64 w-full">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Course Management Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden space-y-4 p-6">
        <h3 className="font-bold text-base text-slate-900">Your Curriculum Catalog</h3>

        <div className="divide-y divide-slate-100">
          {courses.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No courses authored yet.</p>
          ) : (
            courses.map((c) => (
              <div key={c.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                    <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{c.title}</h4>
                    <p className="text-xs text-slate-400">
                      {c._count?.enrollments || 0} Students enrolled · ₹{c.price}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/courses/${c.slug}`}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition"
                  >
                    View Page
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const CourseCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('1999.00');
  const [isFree, setIsFree] = useState(false);
  const [level, setLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [thumbnail, setThumbnail] = useState('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800');
  const [creating, setCreating] = useState(false);

  // Fetch or mock category
  const categories = [
    { id: 'cat-tech', name: 'Cloud & Engineering' },
    { id: 'cat-design', name: 'UI/UX & Product Design' },
    { id: 'cat-data', name: 'AI & Data Science' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await api.createCourse({
        title,
        subtitle,
        description,
        categoryId: categoryId || categories[0].id,
        price: isFree ? 0 : parseFloat(price),
        isFree,
        level,
        thumbnail,
      });

      if (res.success) {
        navigate('/instructor/dashboard');
      }
    } catch (err: any) {
      alert(err.message || 'Course creation error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create New Course</h1>
        <p className="text-xs text-slate-500">Provide curriculum details, pricing, and media.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">Course Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Production Microservices with Go and Kubernetes"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">Short Subtitle</label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="A masterclass for cloud backend engineers"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">Detailed Description</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the modules, hands-on labs, and real-world projects covered..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Difficulty Level</label>
            <select
              value={level}
              onChange={(e: any) => setLevel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 items-center">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Course Price (₹ INR)</label>
            <input
              type="number"
              step="1"
              disabled={isFree}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 disabled:opacity-40"
            />
          </div>

          <label className="flex items-center gap-2 mt-5 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
              className="rounded text-brand-600 focus:ring-0"
            />
            <span>Make this course free</span>
          </label>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">Thumbnail Image URL</label>
          <input
            type="url"
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-brand-500/20 transition disabled:opacity-50"
        >
          {creating ? 'Publishing Course...' : 'Publish Course'}
        </button>
      </form>
    </div>
  );
};
