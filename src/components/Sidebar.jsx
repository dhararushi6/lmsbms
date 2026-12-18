import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart,
  BarChart2,
  BookOpen,
  Briefcase,
  Brain,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  Compass,
  FileCode2,
  FolderGit2,
  Gauge,
  History,
  Home,
  Layers,
  Mic,
  Puzzle,
  Rocket,
  ShieldCheck,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  UserCircle,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_GROUPS = [
  {
    label: null,
    items: [{ label: 'Dashboard', to: '/dashboard', icon: Home }],
  },
  {
    label: 'ACADEMIC',
    items: [
      { label: 'My Courses', to: '/courses?tab=my', matchPath: '/courses', icon: BookOpen },
      { label: 'Join Course', to: '/courses', icon: UserPlus },
      { label: 'Assignments', to: '/courses/competitive-coding?tab=assignments', icon: FileCode2 },
      { label: 'Quizzes', to: '/quizzes', icon: ClipboardList },
      { label: 'Join Session', to: '/dashboard?session=1', icon: Video },
    ],
  },
  {
    label: 'COMPETITIVE',
    items: [
      { label: 'Assigned Problems', to: '/contests/cie-3-a-to-k', icon: Puzzle },
      { label: 'Contests', to: '/contests', matchPath: '/contests', icon: Swords },
      { label: 'My Submissions', to: '/contests/cie-3-a-to-k?tab=submissions', icon: History },
      { label: 'Leaderboard', to: '/contests/cie-3-a-to-k?leaderboard=1', icon: Trophy },
      { label: 'Skill Analytics', to: '/dashboard#analytics', icon: TrendingUp },
      { label: 'Coding Analytics', to: '/dashboard#coding', icon: BarChart2 },
      { label: 'AI Interviews', to: '/dashboard#interviews', icon: Mic },
    ],
  },
  {
    label: 'CAREER & PLACEMENT',
    items: [
      { label: 'My PRS', to: '/courses/placement-readiness-2028', icon: BarChart },
      { label: 'Competency Graph', to: '/dashboard#competency', icon: Target },
      { label: 'Career Studio', to: '/dashboard#career', icon: Compass },
      { label: 'Psychometric Profile', to: '/dashboard#psychometric', icon: Brain },
      { label: 'Aptitude Profile', to: '/dashboard#aptitude', icon: Gauge },
      { label: 'My Projects', to: '/dashboard#projects', icon: FolderGit2 },
      { label: 'Company Prep', to: '/dashboard#company', icon: Building2 },
      { label: 'Project Collaboratory', to: '/dashboard#collaboratory', icon: Users },
    ],
  },
  {
    label: 'READINESS ARENA',
    items: [
      { label: 'Industry Readiness', to: '/dashboard#readiness', icon: Briefcase },
      { label: 'Verification Lab', to: '/dashboard#verification', icon: ShieldCheck },
      { label: 'Coding Arena', to: '/contests/cie-3-a-to-k', icon: Code2 },
      { label: 'App Arena', to: '/dashboard#app-arena', icon: Layers },
      { label: 'Spec Studio', to: '/dashboard#spec', icon: Rocket },
      { label: 'My Profile', to: '/dashboard#profile', icon: UserCircle },
    ],
  },
];

export default function Sidebar({ expanded, onToggle, mobileOpen, onMobileClose }) {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState(null);

  const isItemActive = (item) => {
    if (location.pathname === '/quizzes' || /^\/contests\/[^/]+\/quiz/.test(location.pathname)) {
      return item.label === 'Quizzes';
    }
    if (location.pathname === '/contests' || location.pathname.startsWith('/contests/')) {
      return item.label === 'Contests';
    }
    if (item.matchPath) {
      if (item.to.includes('?')) {
        return location.pathname === item.matchPath && location.search.includes('tab=my');
      }
      return location.pathname.startsWith(item.matchPath) && !location.search.includes('tab=my');
    }
    if (item.to.includes('#')) {
      return location.pathname + location.hash === item.to;
    }
    if (item.to.includes('?')) {
      return location.pathname + location.search === item.to;
    }
    return location.pathname === item.to;
  };

  const renderContent = (isExpanded) => (
    <div className="flex flex-col h-full bg-canvas border-r border-border-subtle relative select-none">
      {/* Top logo bar */}
      <div className="h-topbar flex items-center justify-between px-4 border-b border-border-subtle shrink-0">
        <NavLink to="/dashboard" className="flex items-center overflow-hidden">
          <BrandLogo showText={isExpanded} gradientText size="sm" />
        </NavLink>
        {mobileOpen && (
          <button
            type="button"
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Collapse / expand button matching Screenshots 3, 4, 6 */}
      <button
        type="button"
        onClick={onToggle}
        title={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
        className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full bg-surface border border-border-subtle text-text-secondary hover:text-white hover:border-border-hover absolute -right-3 top-[66px] z-30 shadow-dark-card transition-colors"
      >
        {isExpanded ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
      </button>

      {/* Navigation */}
      <nav className="sidebar-nav flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
        {NAV_GROUPS.map((group, idx) => (
          <div key={idx} className="space-y-1">
            {group.label && isExpanded && (
              <div className="px-2.5 pt-2 pb-1 text-xs font-semibold tracking-wide uppercase text-text-muted">
                {group.label}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => !isExpanded && setHoveredItem(item.label)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <NavLink
                    to={item.to}
                    aria-current={active ? 'page' : 'false'}
                    onClick={() => mobileOpen && onMobileClose()}
                    className={`flex items-center gap-3 rounded-btn transition-colors ${
                      isExpanded ? 'px-2.5 py-2' : 'justify-center py-2.5 px-2'
                    } ${
                      active
                        ? 'bg-brand-blue/15 text-brand-blue border border-brand-blue/30'
                        : 'text-text-secondary hover:text-white hover:bg-elevated/70 border border-transparent'
                    }`}
                  >
                    <Icon size={18} className="shrink-0" strokeWidth={1.85} />
                    {isExpanded && <span className="text-[15px] font-medium truncate">{item.label}</span>}
                  </NavLink>

                  {/* Tooltip in collapsed mode */}
                  {!isExpanded && hoveredItem === item.label && (
                    <div className="hidden lg:block absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 whitespace-nowrap px-2.5 py-1.5 rounded-btn bg-surface border border-border-subtle text-xs font-medium text-white shadow-auth-card pointer-events-none">
                      {item.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          expanded ? 'w-sidebar-expanded' : 'w-sidebar-collapsed'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(expanded)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onMobileClose} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{renderContent(true)}</aside>
        </div>
      )}
    </>
  );
}

