import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import AuditLogList from "../../components/ui/AuditLogList";
import ErrorBanner from "../../components/ui/ErrorBanner";
import { supabase } from "../../lib/supabaseClient";
import { friendlySupabaseError } from "../../lib/validation";
import {
  isBarangayEditor,
  isSkEditor,
  isSkRole,
} from "../../utils/roles";
import { History, Trash2 } from "lucide-react";

const PAGE_SIZE = 50;

export default function AuditHistory() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const scope = isSkRole(profile?.role) ? "sk" : "barangay";
  const canManageHistory = scope === "sk"
    ? isSkEditor(profile?.role)
    : isBarangayEditor(profile?.role);

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      if (!profile?.barangay_id) {
        setRows([]);
        setHasMore(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setRows([]);
      setHasMore(false);
      try {
        const { data, error: queryError } = await supabase
          .from("audit_logs")
          .select(
            "id, barangay_id, scope, entity_table, record_id, action, actor_id, actor_name, actor_role, before_data, after_data, created_at",
          )
          .eq("barangay_id", profile.barangay_id)
          .eq("scope", scope)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(0, PAGE_SIZE - 1);

        if (!active) return;
        if (queryError) {
          setError(friendlySupabaseError(queryError));
          setRows([]);
          setHasMore(false);
        } else {
          setRows(data || []);
          setHasMore((data || []).length === PAGE_SIZE);
        }
      } catch (queryError) {
        if (active) {
          setError(friendlySupabaseError(queryError));
          setRows([]);
          setHasMore(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHistory();
    return () => {
      active = false;
    };
  }, [profile?.barangay_id, scope, refreshKey]);

  const loadMore = async () => {
    if (!profile?.barangay_id || loadingMore || !hasMore || deletingId !== null || clearingHistory) return;

    setLoadingMore(true);
    setError("");
    try {
      const { data, error: queryError } = await supabase
        .from("audit_logs")
        .select(
          "id, barangay_id, scope, entity_table, record_id, action, actor_id, actor_name, actor_role, before_data, after_data, created_at",
        )
        .eq("barangay_id", profile.barangay_id)
        .eq("scope", scope)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(rows.length, rows.length + PAGE_SIZE - 1);

      if (queryError) {
        setError(friendlySupabaseError(queryError));
      } else {
        const nextRows = data || [];
        setRows((currentRows) => [...currentRows, ...nextRows]);
        setHasMore(nextRows.length === PAGE_SIZE);
      }
    } catch (queryError) {
      setError(friendlySupabaseError(queryError));
    } finally {
      setLoadingMore(false);
    }
  };

  const handleDelete = async (row) => {
    if (!profile?.barangay_id || deletingId !== null || clearingHistory || loadingMore) return;
    if (!window.confirm("Delete this audit event? This action cannot be undone.")) return;

    setDeletingId(row.id);
    setError("");
    try {
      const { error: deleteError } = await supabase
        .from("audit_logs")
        .delete()
        .eq("id", row.id)
        .eq("barangay_id", profile.barangay_id)
        .eq("scope", scope);

      if (deleteError) {
        setError(friendlySupabaseError(deleteError));
      } else {
        setRefreshKey((key) => key + 1);
      }
    } catch (deleteError) {
      setError(friendlySupabaseError(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearHistory = async () => {
    if (!profile?.barangay_id || clearingHistory || deletingId !== null || loadingMore) return;
    const scopeLabel = scope === "sk" ? "SK" : "Barangay";
    if (!window.confirm(`Permanently clear all ${scopeLabel} audit history for this barangay? This action cannot be undone.`)) return;

    setClearingHistory(true);
    setError("");
    try {
      const { error: deleteError } = await supabase
        .from("audit_logs")
        .delete()
        .eq("barangay_id", profile.barangay_id)
        .eq("scope", scope);

      if (deleteError) {
        setError(friendlySupabaseError(deleteError));
      } else {
        setRefreshKey((key) => key + 1);
      }
    } catch (deleteError) {
      setError(friendlySupabaseError(deleteError));
    } finally {
      setClearingHistory(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-civic-emerald/10 text-civic-emerald">
          <History className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-civic-navy sm:text-3xl">
            Audit history
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review recorded changes made by officials in your{" "}
            {isSkRole(profile?.role) ? "SK" : "barangay"} portal.
          </p>
        </div>
      </header>

      <ErrorBanner
        message={error}
        onRetry={() => setRefreshKey((key) => key + 1)}
      />

      {canManageHistory && rows.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-50"
            onClick={handleClearHistory}
            disabled={loading || loadingMore || clearingHistory || deletingId !== null}
          >
            <Trash2 className="h-4 w-4" />
            {clearingHistory ? "Clearing history…" : "Clear all history"}
          </button>
        </div>
      )}

      <AuditLogList
        rows={rows}
        loading={loading}
        emptyMessage="No changes have been recorded yet."
        canDelete={canManageHistory}
        deletingId={deletingId}
        actionsDisabled={loadingMore || clearingHistory}
        onDelete={handleDelete}
      />

      {hasMore && (
        <div className="flex justify-center">
          <button
            type="button"
            className="btn-secondary"
            onClick={loadMore}
            disabled={loadingMore || clearingHistory || deletingId !== null}
          >
            {loadingMore ? "Loading history…" : "Load older events"}
          </button>
        </div>
      )}
    </div>
  );
}
