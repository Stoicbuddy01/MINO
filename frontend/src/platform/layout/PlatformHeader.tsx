import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, Sparkles, Menu } from 'lucide-react';

export const PlatformHeader: React.FC = () => {
  const location = useLocation();

  // Create breadcrumbs based on route
  const getBreadcrumbs = () => {
    const path = location.pathname.split('/').filter(Boolean);
    if (path.length === 0) return [{ label: 'Dashboard', path: '/dashboard', isLast: true }];
    
    return path.map((segment, index) => {
      const isLast = index === path.length - 1;
      const url = `/${path.slice(0, index + 1).join('/')}`;
      const label = segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ');
      return { label, path: url, isLast };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 border-b border-border glass-surface sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between">
      {/* Mobile Menu & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:bg-surface-elevated hover:text-foreground transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="hidden sm:flex items-center gap-2 text-sm">
          {breadcrumbs.map((bc, i) => (
            <React.Fragment key={bc.path}>
              {i > 0 && <span className="text-muted-foreground/50">/</span>}
              {bc.isLast ? (
                <span className="font-bold text-foreground">{bc.label}</span>
              ) : (
                <Link to={bc.path} className="font-medium text-muted-foreground hover:text-foreground transition-colors">
                  {bc.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* AI OS Active Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold shadow-sm shadow-primary/5 tracking-wide uppercase">
          <Sparkles className="w-3 h-3 animate-pulse" />
          <span>Core AI Active</span>
        </div>

        {/* Candidate Profile Avatar */}
        <Link
          to="/profile"
          className="flex items-center gap-2 p-1 rounded-xl border border-border bg-surface-elevated hover:border-primary/50 hover:shadow-[0_0_15px_rgba(170,59,255,0.15)] transition-all group"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            <User className="w-4 h-4" />
          </div>
        </Link>
      </div>
    </header>
  );
};

export default PlatformHeader;
