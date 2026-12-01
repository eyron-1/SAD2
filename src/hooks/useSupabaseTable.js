import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { friendlySupabaseError } from '../lib/validation';
import { getDateBasedProgramStatus, getPhilippineDateString } from '../lib/programStatus';

const DATE_TRACKED_PROGRAM_TABLES = new Set(['programs', 'sk_programs']);

// Scopes every query to the current barangay_id automatically, and
// gives every CRUD page the exact same loading/error/refetch shape.
export function useSupabaseTable(table, barangayId, { orderBy = 'created_at', ascending = false, select = '*', filter = {} } = {}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [today, setToday] = useState(() => getPhilippineDateString());

  useEffect(() => {
    if (!DATE_TRACKED_PROGRAM_TABLES.has(table)) return undefined;

    const timer = setInterval(() => {
      const currentDate = getPhilippineDateString();
      setToday((previousDate) => previousDate === currentDate ? previousDate : currentDate);
    }, 60_000);

    return () => clearInterval(timer);
  }, [table]);

  const refetch = useCallback(async () => {
    if (!barangayId) {
      setRows([]);
      setError('');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    let query = supabase
      .from(table)
      .select(select)
      .eq('barangay_id', barangayId);
    Object.entries(filter).forEach(([column, value]) => { query = query.eq(column, value); });
    const { data, error: qError } = await query.order(orderBy, { ascending });

    if (qError) {
      setError(friendlySupabaseError(qError));
    } else {
      setRows(data || []);
    }
    setLoading(false);
  }, [table, barangayId, orderBy, ascending, select, JSON.stringify(filter)]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const insertRow = async (payload) => {
    const { data, error: iError } = await supabase
      .from(table)
      .insert([{ ...payload, barangay_id: barangayId }])
      .select()
      .single();
    if (iError) return { error: friendlySupabaseError(iError) };
    setRows((prev) => [data, ...prev]);
    return { data };
  };

  const updateRow = async (id, payload) => {
    const { data, error: uError } = await supabase
      .from(table)
      .update(payload)
      .eq('id', id)
      .eq('barangay_id', barangayId)
      .select('id')
      .single();
    if (uError) return { error: friendlySupabaseError(uError) };
    const updatedRow = {
      ...rows.find((row) => row.id === id),
      ...payload,
      id: data.id,
    };
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...payload } : row)));
    return { data: updatedRow };
  };

  const deleteRow = async (id) => {
    const { error: dError } = await supabase
      .from(table)
      .delete()
      .eq('id', id)
      .eq('barangay_id', barangayId);
    if (dError) return { error: friendlySupabaseError(dError) };
    setRows((prev) => prev.filter((r) => r.id !== id));
    return {};
  };

  const visibleRows = useMemo(() => {
    if (!DATE_TRACKED_PROGRAM_TABLES.has(table)) return rows;

    return rows.map((row) => ({
      ...row,
      status: getDateBasedProgramStatus(row, today),
    }));
  }, [rows, table, today]);

  return { rows: visibleRows, loading, error, refetch, insertRow, updateRow, deleteRow };
}
