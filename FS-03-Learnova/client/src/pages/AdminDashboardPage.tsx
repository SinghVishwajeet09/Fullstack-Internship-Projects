import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Users,
  ShieldCheck,
  BookOpen,
  DollarSign,
  Search,
  CheckCircle,
  XCircle,
  Layers,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([api.getAdminStats(), api.getAdminUsers()])
      .then(([sRes, uRes]) => {
        if (sRes.success) setStats(sRes.stats);
        if (uRes.success && uRes.users) setUsers(uRes.users);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleApproval = async (userId: string) => {
    try {
      const res = await api.toggleUserApproval(userId);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isApproved: !u.isApproved } : u))
        );
      }
    } catch (err: any) {
      alert(err.message || 'Approval update failed');
    }
  };

  const filteredUsers = users.filter((u) =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          System Administration
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor platform metrics, manage instructors, and review user accounts.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-brand-600 flex items-center justify-center mb-2">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.totalUsers || 142}</p>
          <p className="text-xs text-slate-500">Total Registered Users</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.totalInstructors || 18}</p>
          <p className="text-xs text-slate-500">Instructors</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
            <BookOpen className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.totalCourses || 24}</p>
          <p className="text-xs text-slate-500">Live Courses</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-2">
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            ₹{stats?.platformRevenue ? Number(stats.platformRevenue).toLocaleString('en-IN') : '24,500'}
          </p>
          <p className="text-xs text-slate-500">Platform Commission (INR)</p>
        </div>
      </div>

      {/* User Management Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-slate-900">User Directory</h3>
            <p className="text-xs text-slate-400">View and approve accounts across roles.</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-y border-slate-100">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Enrolled / Taught</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">
                      {u.firstName} {u.lastName}
                    </div>
                    <div className="text-slate-400 text-[11px]">{u.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold text-[10px] uppercase ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-700'
                          : u.role === 'INSTRUCTOR'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {u.role === 'INSTRUCTOR'
                      ? `${u._count?.taughtCourses || 0} Courses`
                      : `${u._count?.enrollments || 0} Enrollments`}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        u.isApproved ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {u.isApproved ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" /> Approved
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Pending
                        </>
                      )}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleToggleApproval(u.id)}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      {u.isApproved ? 'Revoke' : 'Approve'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
