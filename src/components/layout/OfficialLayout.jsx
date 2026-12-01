import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isSkRole, isBarangayEditor, isSkEditor, roleLabel, ROLES } from '../../utils/roles';
import FloatingAIChat from '../ai/FloatingAIChat';
import ErrorBanner from '../ui/ErrorBanner';
import SystemLogo from '../ui/SystemLogo';
import { friendlySupabaseError } from '../../lib/validation';
import {
  LayoutDashboard,
  PieChart,
  Receipt,
  Landmark,
  FolderKanban,
  MessageSquare,
  Users,
  BarChart3,
  History,
  Bot,
  Settings,
  LogOut,
  Building2,
  Menu,
  X,
  ShieldAlert,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  FileText,
} from 'lucide-react';

const BARANGAY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/dashboard/funds', label: 'Fund Sourcing', icon: Landmark },
  { to: '/dashboard/budget', label: 'Budget Allocation', icon: PieChart },
  { to: '/dashboard/expenses', label: 'Expenses', icon: Receipt },
  { to: '/dashboard/programs', label: 'Programs & Projects', icon: FolderKanban },
  { to: '/dashboard/documents', label: 'Public Documents', icon: FileText },
  { to: '/dashboard/feedback', label: 'Community Feedback', icon: MessageSquare },
  { to: '/dashboard/officials', label: 'Officials & Handover', icon: Users },
  { to: '/dashboard/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/dashboard/audit-history', label: 'Audit History', icon: History },
  { to: '/dashboard/ai-assistant', label: 'AI Assistant', icon: Bot },
  { to: '/dashboard/settings', label: 'Barangay Settings', icon: Settings },
];

const SK_NAV = [
  { to: '/sk', label: 'SK Dashboard', icon: LayoutDashboard },
  { to: '/sk/funds', label: 'SK Fund Sourcing', icon: Landmark },
  { to: '/sk/budget', label: 'SK Budget', icon: PieChart },
  { to: '/sk/expenses', label: 'SK Expenses', icon: Receipt },
  { to: '/sk/programs', label: 'SK Programs', icon: FolderKanban },
  { to: '/sk/documents', label: 'SK Documents', icon: FileText },
  { to: '/sk/feedback', label: 'SK Community Feedback', icon: MessageSquare },
  { to: '/sk/officials', label: 'SK Officials & Handover', icon: Users },
  { to: '/sk/reports', label: 'SK Reports & Analytics', icon: BarChart3 },
  { to: '/sk/audit-history', label: 'Audit History', icon: History },
  { to: '/sk/kk-monitoring', label: 'KK Youth Monitoring', icon: Users },
  { to: '/sk/ai-assistant', label: 'AI Assistant', icon: Bot },
  { to: '/sk/settings', label: 'SK Settings', icon: Settings },
];

export default function OfficialLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  const skMember = isSkRole(profile?.role);
  const nav = skMember ? SK_NAV : BARANGAY_NAV;
  const canEdit = skMember ? isSkEditor(profile?.role) : isBarangayEditor(profile?.role);
  const showFloatingAI = !/^\/(dashboard|sk)\/ai-assistant\/?$/.test(location.pathname);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleSignOut = async () => {
    if (!window.confirm('Are you sure you want to sign out?')) return;
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      setSignOutError(friendlySupabaseError(error));
    }
  };

  const handlePublicPortalNavigation = (event) => {
    const portalType = skMember ? 'SK' : 'Barangay';
    if (!window.confirm(`Are you sure you want to leave the ${portalType} dashboard and open its public portal?`)) {
      event.preventDefault();
    }
  };

  const bgyName = profile?.barangays?.name || 'Barangay Portal';
  const logoUrl = skMember ? profile?.barangays?.sk_logo_url : profile?.barangays?.logo_url;
  const slug = profile?.barangays?.slug;
  const publicPortalPath = skMember && slug ? `/b/${slug}/sk` : slug ? `/b/${slug}` : '';

  return (
    <div className="min-h-screen flex bg-slate-50 font-body">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-[min(18rem,calc(100vw-2rem))] border-r border-white/10 bg-gradient-to-b from-civic-dark via-[#102f49] to-[#091e31] text-white flex flex-col z-50 transition-transform duration-300 ease-in-out ${
          mobileOpen
            ? 'visible translate-x-0'
            : 'invisible -translate-x-full lg:visible lg:translate-x-0'
        }`}
      >
        {/* Sidebar Header with Barangay Logo */}
        <div className="p-5 border-b border-white/10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 border border-white/30 overflow-hidden shadow-inner">
            {logoUrl ? (
              <img src={logoUrl} alt={bgyName} className="w-full h-full object-contain rounded-lg" />
            ) : (
              <SystemLogo className="w-full h-full object-contain rounded-lg" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-base text-white truncate leading-tight">{bgyName}</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <p className="text-xs text-slate-300 truncate font-medium">{roleLabel(profile?.role)}</p>
            </div>
            {!canEdit && profile?.role === ROLES.STAFF && (
              <span className="mt-1 inline-flex items-center gap-1 rounded border border-civic-emerald/20 bg-civic-emerald/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" /> Handover Editor
              </span>
            )}
            {!canEdit && profile?.role !== ROLES.STAFF && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20 mt-1">
                <ShieldAlert className="w-3 h-3" /> View Only
              </span>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Public View Quick Access */}
        {slug && (
          <div className="px-3 pt-3 pb-1">
            <Link
              to={publicPortalPath}
              onClick={handlePublicPortalNavigation}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition-colors"
            >
              <span className="flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-civic-emerald" /> Public Resident Portal
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
            </Link>
          </div>
        )}

        {/* Navigation Items */}
        <nav id="portal-navigation" aria-label="Portal navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard' || item.to === '/sk'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex min-h-11 items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-white/[0.12] text-white shadow-sm ring-1 ring-inset ring-white/10 font-semibold'
                      : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive ? 'bg-civic-emerald text-white' : 'bg-white/[0.06] text-slate-300 group-hover:bg-white/[0.1]'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer User Info & Sign out */}
        <div className="p-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-civic-emerald/20 text-civic-emerald border border-civic-emerald/30 font-bold text-xs flex items-center justify-center shrink-0">
              {profile?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{profile?.full_name}</p>
              <p className="text-[10px] text-slate-400 truncate">{profile?.position_title || roleLabel(profile?.role)}</p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            title="Sign Out"
            aria-label="Sign out"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72">
        {/* Top Navbar */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="portal-navigation"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                {logoUrl ? (
                  <img src={logoUrl} alt={bgyName} className="h-full w-full rounded-lg object-contain" />
                ) : (
                  <SystemLogo className="h-full w-full rounded-lg object-contain" />
                )}
              </span>
              <h1 className="font-bold text-slate-800 text-lg hidden sm:block truncate">{bgyName}</h1>
            </div>
          </div>

        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <ErrorBanner message={signOutError} />
          <div className="portal-page-content">
            <Outlet />
          </div>
        </main>
      </div>

      {showFloatingAI && <FloatingAIChat />}
    </div>
  );
}