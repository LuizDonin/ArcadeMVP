import { supabase, isSupabaseConfigured } from './supabaseClient';

export { isSupabaseConfigured };
import type { ArcadeState } from '../types';

const TABLE = 'arcades';

export type ArcadeRow = {
  id: string;
  name: string;
  data: ArcadeState;
  updated_at?: string;
  created_at?: string;
};

/**
 * Busca todas as demandas (arcades) no Supabase.
 */
export async function fetchArcades(): Promise<ArcadeState[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, name, data, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[Arcade] Supabase fetchArcades:', error);
    return [];
  }
  if (!data?.length) return [];
  return (data as ArcadeRow[]).map((row) => {
    const state = row.data as ArcadeState;
    return {
      ...state,
      id: row.id,
      name: row.name,
      createdAt: state.createdAt ?? (row as { created_at?: string }).created_at ?? new Date().toISOString(),
    } as ArcadeState;
  });
}

/**
 * Salva a lista de demandas no Supabase (upsert por id e remove as que não estão na lista).
 */
export async function saveArcades(arcades: ArcadeState[]): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { ok: true };
  const currentIds = new Set(arcades.map((a) => a.id));

  const now = new Date().toISOString();
  const rows = arcades.map((a) => ({
    id: a.id,
    name: a.name,
    data: a,
    updated_at: now,
  }));

  const { error: upsertError } = await supabase.from(TABLE).upsert(rows, {
    onConflict: 'id',
  });
  if (upsertError) {
    console.error('[Arcade] Supabase saveArcades upsert:', upsertError);
    return { ok: false, error: upsertError.message };
  }

  const { data: existing } = await supabase.from(TABLE).select('id');
  const toRemove = (existing ?? []).map((r: { id: string }) => r.id).filter((id: string) => !currentIds.has(id));
  if (toRemove.length > 0) {
    const { error: deleteError } = await supabase.from(TABLE).delete().in('id', toRemove);
    if (deleteError) console.error('[Arcade] Supabase saveArcades delete:', deleteError);
  }

  return { ok: true };
}

/**
 * Remove uma demanda pelo id.
 */
export async function deleteArcadeById(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { ok: true };
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) {
    console.error('[Arcade] Supabase deleteArcade:', error);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
