import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isSkRole } from '../../utils/roles';
import { ShieldAlert, LogOut, UserPlus } from 'lucide-react';
import ErrorBanner from '../ui/ErrorBanner';
import { friendlySupabaseError } from '../../lib/validation';

// scope: 'official' | 'sk' | 'any' — restricts by which dashboard the role belongs to
export default function ProtectedRoute({ children, scope = 'any' }) {
  const { session, profile, loading, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState('');

  useEffect(() => {
    if (session && profile?.is_active === false && profile.term_end) {
      signOut().catch((error) => {
        setSignOutError(friendlySupabaseError(error));
      });
    }
  }, [session, profile, signOut]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      setSignOutError(friendlySupabaseError(error));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-civic-emerald border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Verifying official credentials…</p>
        </div>
      </div>
    );
  }

  if (!session) return <Navigate to="/login" replace />;

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="card max-w-md w-full p-6 text-center space-y-4 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-civic-navy">Official Profile Not Found</h2>
          <ErrorBanner message={signOutError} />
          <p className="text-xs text-slate-500 leading-relaxed">
            You are signed in as <span className="font-semibold text-slate-700">{session.user?.email}</span>, but no active barangay official profile was found for this user ID.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <Link to="/signup" className="btn-emerald text-xs flex items-center justify-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5" /> Complete Registration
            </Link>
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to sign out?')) handleSignOut();
              }}
              className="btn-secondary text-xs flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (profile.is_active === false) {
    if (profile.term_end) {
      return <Navigate to="/" replace />;
    }

    const slug = profile.barangays?.slug;
    const publicPortalPath = slug
      ? isSkRole(profile.role)
        ? `/b/${slug}/sk`
        : `/b/${slug}`
      : '/';

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="card max-w-md w-full p-6 text-center space-y-4 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-civic-navy">
            {profile.term_end ? 'Official Term Ended' : 'Official Account Inactive'}
          </h2>
          <ErrorBanner message={signOutError} />
          <p className="text-xs text-slate-500 leading-relaxed">
            {profile.term_end ? (
              <>
                You are signed in as <span className="font-semibold text-slate-700">{session.user?.email}</span>, but this official account is no longer active because the seat was handed over or the term ended ({profile.term_end}). Former officials can no longer access the Official Portal.
              </>
            ) : (
              <>
                You are signed in as <span className="font-semibold text-slate-700">{session.user?.email}</span>, but this official account is currently inactive and awaiting handover completion.
              </>
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <Link to={publicPortalPath} className="btn-emerald text-xs flex items-center justify-center gap-1.5">
              View Public Portal
            </Link>
            <button
              onClick={handleSignOut}
              className="btn-secondary text-xs flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const skMember = isSkRole(profile.role);
  if (scope === 'sk' && !skMember) return <Navigate to="/dashboard" replace />;
  if (scope === 'official' && skMember) return <Navigate to="/sk" replace />;

  return children;
}
