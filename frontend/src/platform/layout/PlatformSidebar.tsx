import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  User,
  KanbanSquare,
  LogOut
} from 'lucide-react';
import { useAuth } from '@hooks/useAuth';

type NavSection = {
  section: string;
  items: { label: string; path: string; icon: React.ElementType }[];
};

const navSections: NavSection[] = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Profile', path: '/profile', icon: User },
    ],
  },
  {
    section: 'Career Pipeline',
    items: [
      { label: 'Jobs Feed', path: '/jobs', icon: Briefcase },
      { label: 'Application Tracker', path: '/applications', icon: KanbanSquare },
    ],
  },
  {
    section: 'Flagship Tools',
    items: [
      { label: 'Resume Builder', path: '/resumes', icon: FileText },
    ],
  }
];

export const PlatformSidebar: React.FC = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 border-r border-border bg-background flex flex-col justify-between hidden md:flex shrink-0 overflow-y-auto relative z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-6">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-3 mb-8 group block">
          <img src="/mino-logo-v2.png" alt="MINO Logo" className="h-12 w-auto object-contain drop-shadow-md" />
        </Link>

        {/* Sectioned Nav */}
        <nav className="space-y-6">
          {navSections.map((section) => (
            <div key={section.section}>
              <p className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase px-3 mb-2">
                {section.section}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path + item.label}
                      to={item.path}
                      end={item.path === '/dashboard'}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${isActive
                          ? 'bg-primary/10 text-primary font-bold'
                          : 'text-muted-foreground hover:text-foreground hover:bg-surface-elevated'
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

      <div className="p-6">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all group"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
        <div className="mt-4 p-4 rounded-xl bg-surface-elevated border border-border">
          <p className="font-bold text-xs text-foreground mb-1 font-heading">AI Career Operating System</p>
          <p className="text-[10px] leading-relaxed text-muted-foreground font-medium">Focused Core Experience</p>
        </div>
      </div>
    </aside>
  );
};

export default PlatformSidebar;
