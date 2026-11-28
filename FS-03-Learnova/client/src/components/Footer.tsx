import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Github, Twitter, Linkedin, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-100 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-slate-900">Learnova</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              India's premier Learning Management System with interactive live classes, adaptive video delivery, UPI payments, and verifiable certifications.
            </p>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="#" className="hover:text-slate-600 transition"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="hover:text-slate-600 transition"><Github className="w-4 h-4" /></a>
              <a href="#" className="hover:text-slate-600 transition"><Linkedin className="w-4 h-4" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/courses" className="hover:text-brand-600 transition">Course Catalog</Link></li>
              <li><Link to="/live" className="hover:text-brand-600 transition">Live Class Schedule</Link></li>
              <li><Link to="/courses?category=technology" className="hover:text-brand-600 transition">Cloud & Engineering</Link></li>
              <li><Link to="/courses?category=design" className="hover:text-brand-600 transition">Design Systems</Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Teaching</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/instructor/dashboard" className="hover:text-brand-600 transition">Instructor Portal</Link></li>
              <li><Link to="/instructor/courses/new" className="hover:text-brand-600 transition">Publish a Course</Link></li>
              <li><Link to="/instructor/analytics" className="hover:text-brand-600 transition">Revenue & Payouts</Link></li>
            </ul>
          </div>

          {/* Legal / System */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Trust & Security</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-medium"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> LiveKit Rooms Online</span></li>
              <li><span className="inline-flex items-center gap-1.5 text-xs text-brand-600 font-medium"><span className="w-2 h-2 rounded-full bg-brand-500"></span> Stripe Sandbox Active</span></li>
              <li><span className="text-xs text-slate-400">Transcoded HLS / CloudFront ready</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} Learnova India. Empowering learners across Bharat.</p>
          <p className="flex items-center gap-1">Crafted with pride in India for world-class education.</p>
        </div>
      </div>
    </footer>
  );
};
