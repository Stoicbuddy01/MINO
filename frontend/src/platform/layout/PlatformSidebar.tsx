import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Target,
  GraduationCap,
  Award,
  Building2,
  Briefcase,
  Layers,
  Sparkles,
  ShieldCheck,
  Database,
  Bell,
  User,
  Bot,
  Code2,
  BarChart3,
  DollarSign,
  Compass,
  Cpu,
} from 'lucide-react';

type NavSection = {
  section: string;
  items: { label: string; path: string; icon: React.ElementType }[];
};

const navSections: NavSection[] = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Notifications', path: '/notifications', icon: Bell },
      { label: 'Profile', path: '/profile', icon: User },
    ],
  },
  {
    section: 'Career Intelligence',
    items: [
      { label: 'AI Copilot Hub', path: '/copilot', icon: Cpu },
      { label: 'Company Knowledge', path: '/company-intelligence', icon: Building2 },
      { label: 'Jobs Feed', path: '/jobs', icon: Briefcase },
      { label: 'Auto Apply Engine', path: '/auto-apply', icon: Target },
      { label: 'Application Tracker', path: '/applications', icon: BarChart3 },
      { label: 'Offer & Salary Hub', path: '/offers', icon: DollarSign },
    ],
  },
  {
    section: 'Preparation & Learning',
    items: [
      { label: 'Resume Builder', path: '/resumes', icon: FileText },
      { label: 'Interview Intelligence', path: '/interview-intelligence', icon: Sparkles },
      { label: 'Adaptive Learning', path: '/learning', icon: GraduationCap },
      { label: 'OA Assessment', path: '/oa-platform', icon: Award },
      { label: 'DSA Practice', path: '/dsa-prep', icon: Code2 },
    ],
  },
  {
    section: 'Portal',
    items: [
      { label: 'Recruiter Portal', path: '/recruiter', icon: Building2 },
      { label: 'Platform Admin', path: '/admin', icon: ShieldCheck },
      { label: 'Job Ingestion', path: '/admin/job-ingestion', icon: Database },
    ],
  },
];

export const PlatformSidebar: React.FC = () => {
  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-col justify-between hidden md:flex shrink-0 overflow-y-auto">
      <div className="p-5">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-7">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-base leading-none">Career OS</h1>
            <span className="text-[10px] text-blue-400 font-mono tracking-wider">PLATFORM V4</span>
          </div>
        </div>

        {/* Sectioned Nav */}
        <nav className="space-y-5">
          {navSections.map((section) => (
            <div key={section.section}>
              <p className="text-[9px] font-bold text-slate-600 tracking-widest uppercase px-3 mb-1.5">
                {section.section}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path + item.label}
                      to={item.path}
                      end={item.path === '/dashboard'}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20 font-bold'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 m-4 rounded-xl bg-slate-800/40 border border-slate-800/80 text-xs text-slate-400">
        <p className="font-medium text-slate-300 mb-1">AI Career Operating System</p>
        <p className="text-[11px] leading-relaxed text-slate-500">Candidate profile synced across all intelligence domains.</p>
      </div>
    </aside>
  );
};

export default PlatformSidebar;
