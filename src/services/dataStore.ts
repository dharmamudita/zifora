import { useEffect, useState } from 'react';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import {
  Program,
  WakafAsset,
  Mustahik,
  Transaction,
  DistributionReport,
  PlatformSettings,
} from '../types';
import { isLiveSupabaseConfigured, supabase } from './supabaseClient';
import { DEFAULT_STATIC_QRIS } from '../utils/qris';

export type RealtimeConnectionState = 'live' | 'connecting' | 'error' | 'unconfigured';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const DATA_CHANGE_EVENT = 'zifora_data_change';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  id: 'default',
  gold_price_per_gram: 1350000,
  fitrah_per_soul: 45000,
  disbursement_ratio_pct: 91,
  qris_static_payload: DEFAULT_STATIC_QRIS,
  qris_merchant_name: 'ZIFORA, Organisasi',
  bank_name: '',
  bank_account_number: '',
  bank_account_holder: '',
  updated_at: new Date().toISOString(),
};

// Pure in-memory reactive stores (zero localStorage, zero pre-populated fake records)
let programsStore: Program[] = [];
let assetsStore: WakafAsset[] = [];
let mustahikStore: Mustahik[] = [];
let transactionsStore: Transaction[] = [];
let reportsStore: DistributionReport[] = [];
let settingsStore: PlatformSettings = { ...DEFAULT_PLATFORM_SETTINGS };

let realtimeState: RealtimeConnectionState = isLiveSupabaseConfigured()
  ? 'connecting'
  : 'unconfigured';
let realtimeErrorMessage = '';
let hasFinishedInitialFetch = !isLiveSupabaseConfigured();
let syncInFlight: Promise<void> | null = null;
let realtimeChannel: RealtimeChannel | null = null;
let visibilityBound = false;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

function notifyDataChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DATA_CHANGE_EVENT));
  }
}

function toNum(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function normalizeProgram(row: Record<string, unknown>): Program {
  return {
    id: String(row.id ?? ''),
    title: String(row.title ?? ''),
    slug: String(row.slug ?? ''),
    category: (row.category as Program['category']) || 'zakat',
    subcategory: String(row.subcategory ?? ''),
    description: String(row.description ?? ''),
    target_amount: toNum(row.target_amount),
    collected_amount: toNum(row.collected_amount),
    image_url: String(row.image_url ?? ''),
    location_name: String(row.location_name ?? ''),
    latitude: toNum(row.latitude),
    longitude: toNum(row.longitude),
    status: (row.status as Program['status']) || 'ACTIVE',
    beneficiary_count: toNum(row.beneficiary_count),
    featured: Boolean(row.featured),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function normalizeAsset(row: Record<string, unknown>): WakafAsset {
  const photos = Array.isArray(row.documentation_photos)
    ? row.documentation_photos.map((p) => String(p))
    : [];
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    asset_type: (row.asset_type as WakafAsset['asset_type']) || 'produktif',
    location: String(row.location ?? ''),
    latitude: toNum(row.latitude),
    longitude: toNum(row.longitude),
    area_sqm: row.area_sqm != null ? toNum(row.area_sqm) : undefined,
    estimated_value: toNum(row.estimated_value),
    yield_monthly: row.yield_monthly != null ? toNum(row.yield_monthly) : undefined,
    manager_nazhir: String(row.manager_nazhir ?? ''),
    documentation_photos: photos,
    progress_percentage: toNum(row.progress_percentage),
    description: String(row.description ?? ''),
    status: (row.status as WakafAsset['status']) || 'PROGRES',
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function normalizeMustahik(row: Record<string, unknown>): Mustahik {
  return {
    id: String(row.id ?? ''),
    full_name: String(row.full_name ?? ''),
    nik_masked: String(row.nik_masked ?? ''),
    asnaf_category: (row.asnaf_category as Mustahik['asnaf_category']) || 'fakir',
    city: String(row.city ?? ''),
    province: String(row.province ?? ''),
    latitude: toNum(row.latitude),
    longitude: toNum(row.longitude),
    verification_status: (row.verification_status as Mustahik['verification_status']) || 'MENUNGGU',
    assistance_received_amount: toNum(row.assistance_received_amount),
    story: String(row.story ?? ''),
  };
}

function normalizeTransaction(row: Record<string, unknown>): Transaction {
  return {
    id: String(row.id ?? ''),
    order_number: String(row.order_number ?? ''),
    program_id: String(row.program_id ?? ''),
    program_title: String(row.program_title ?? ''),
    program_type: (row.program_type as Transaction['program_type']) || 'zakat',
    donor_name: String(row.donor_name ?? ''),
    donor_email: String(row.donor_email ?? ''),
    donor_phone: String(row.donor_phone ?? ''),
    base_amount: toNum(row.base_amount),
    unique_code: toNum(row.unique_code),
    total_amount: toNum(row.total_amount),
    payment_method: (row.payment_method as Transaction['payment_method']) || 'QRIS_DANA',
    payment_proof_url: row.payment_proof_url != null ? String(row.payment_proof_url) : undefined,
    status: (row.status as Transaction['status']) || 'PENDING',
    notes: row.notes != null ? String(row.notes) : undefined,
    is_anonymous: Boolean(row.is_anonymous),
    created_at: String(row.created_at ?? new Date().toISOString()),
    verified_at: row.verified_at != null ? String(row.verified_at) : undefined,
  };
}

function normalizeReport(row: Record<string, unknown>): DistributionReport {
  return {
    id: String(row.id ?? ''),
    doc_number: String(row.doc_number ?? ''),
    title: String(row.title ?? ''),
    report_date: String(row.report_date ?? ''),
    partner: String(row.partner ?? ''),
    amount: String(row.amount ?? ''),
    status: String(row.status ?? 'Selesai Disalurkan'),
    summary: String(row.summary ?? ''),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function normalizeSettings(row: Record<string, unknown>): PlatformSettings {
  const rawQris = String(row.qris_static_payload ?? '').trim();
  return {
    id: String(row.id ?? 'default'),
    gold_price_per_gram: toNum(row.gold_price_per_gram, DEFAULT_PLATFORM_SETTINGS.gold_price_per_gram),
    fitrah_per_soul: toNum(row.fitrah_per_soul, DEFAULT_PLATFORM_SETTINGS.fitrah_per_soul),
    disbursement_ratio_pct: Math.min(
      100,
      Math.max(1, toNum(row.disbursement_ratio_pct, DEFAULT_PLATFORM_SETTINGS.disbursement_ratio_pct))
    ),
    qris_static_payload: rawQris || DEFAULT_PLATFORM_SETTINGS.qris_static_payload,
    qris_merchant_name:
      String(row.qris_merchant_name ?? '').trim() || DEFAULT_PLATFORM_SETTINGS.qris_merchant_name,
    bank_name: String(row.bank_name ?? '').trim(),
    bank_account_number: String(row.bank_account_number ?? '').trim(),
    bank_account_holder: String(row.bank_account_holder ?? '').trim(),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function applyRealtimeChange<T extends { id: string }>(
  items: T[],
  payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
  normalize: (row: Record<string, unknown>) => T
): T[] {
  if (payload.eventType === 'DELETE') {
    const removedId = String((payload.old as Record<string, unknown>)?.id ?? '');
    return removedId ? items.filter((item) => item.id !== removedId) : items;
  }

  const nextItem = normalize(payload.new as Record<string, unknown>);
  if (!nextItem.id) return items;

  const existingIdx = items.findIndex((item) => item.id === nextItem.id);
  if (existingIdx >= 0) {
    const copy = [...items];
    copy[existingIdx] = nextItem;
    return copy;
  }
  return [nextItem, ...items];
}

function upsertInList<T extends { id: string }>(items: T[], item: T): T[] {
  const idx = items.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    const copy = [...items];
    copy[idx] = item;
    return copy;
  }
  return [item, ...items];
}

function formatSupabaseError(err: { message?: string; code?: string }): string {
  if (err.code === 'PGRST205') {
    return `Tabel database belum dibuat di Supabase (${err.message}). Jalankan migrasi SQL terlebih dahulu.`;
  }
  if (err.code === '42501') {
    return 'Akses ditolak oleh kebijakan RLS Supabase. Pastikan Anda login dengan akun administrator valid.';
  }
  return err.message || 'Operasi database Supabase gagal.';
}

async function persistMutation(
  run: () => PromiseLike<{ error: { message?: string; code?: string } | null }>,
  rollback: () => void
): Promise<ActionResult> {
  if (!isLiveSupabaseConfigured()) {
    const msg = 'Konfigurasi Supabase (.env) belum diisi.';
    realtimeErrorMessage = msg;
    rollback();
    notifyDataChange();
    return { ok: false, error: msg };
  }

  try {
    const { error } = await run();
    if (error) {
      const msg = formatSupabaseError(error);
      realtimeErrorMessage = msg;
      rollback();
      notifyDataChange();
      return { ok: false, error: msg };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Koneksi ke Supabase terputus.';
    realtimeErrorMessage = msg;
    rollback();
    notifyDataChange();
    return { ok: false, error: msg };
  }
}

export function ensureRealtimeSubscribed(): void {
  if (!isLiveSupabaseConfigured()) return;

  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void syncAllFromSupabase();
      }
    });
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        void syncAllFromSupabase();
      });
    }
  }

  if (realtimeChannel) return;

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  realtimeChannel = supabase
    .channel('zifora-realtime-db')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'programs' }, (payload) => {
      programsStore = applyRealtimeChange(programsStore, payload, normalizeProgram);
      notifyDataChange();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'wakaf_assets' }, (payload) => {
      assetsStore = applyRealtimeChange(assetsStore, payload, normalizeAsset);
      notifyDataChange();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'mustahik' }, (payload) => {
      mustahikStore = applyRealtimeChange(mustahikStore, payload, normalizeMustahik);
      notifyDataChange();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, (payload) => {
      transactionsStore = applyRealtimeChange(transactionsStore, payload, normalizeTransaction);
      notifyDataChange();
    })
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'distribution_reports' },
      (payload) => {
        reportsStore = applyRealtimeChange(reportsStore, payload, normalizeReport);
        notifyDataChange();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'platform_settings' },
      (payload) => {
        if (payload.eventType !== 'DELETE' && payload.new) {
          settingsStore = normalizeSettings(payload.new as Record<string, unknown>);
          notifyDataChange();
        }
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
        realtimeErrorMessage = '';
        realtimeState = 'live';
        notifyDataChange();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        if (realtimeChannel) {
          void supabase.removeChannel(realtimeChannel);
          realtimeChannel = null;
        }
        if (!realtimeErrorMessage) {
          realtimeState = 'connecting';
          realtimeErrorMessage = 'Menyambungkan ulang WebSocket Realtime...';
        }
        notifyDataChange();
        if (!reconnectTimer && typeof window !== 'undefined') {
          reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            void syncAllFromSupabase();
          }, 3500);
        }
      }
    });
}

export function getRealtimeInfo(): {
  state: RealtimeConnectionState;
  note: string;
  isLoading: boolean;
} {
  return {
    state: realtimeState,
    note: realtimeErrorMessage,
    isLoading: !hasFinishedInitialFetch,
  };
}

export async function syncAllFromSupabase(): Promise<void> {
  if (!isLiveSupabaseConfigured()) {
    realtimeState = 'unconfigured';
    realtimeErrorMessage = 'Env Supabase belum dikonfigurasi.';
    hasFinishedInitialFetch = true;
    return;
  }

  ensureRealtimeSubscribed();
  if (syncInFlight) return syncInFlight;

  syncInFlight = (async () => {
    try {
      const [progRes, assetRes, mstRes, trxRes, repRes, setRes] = await Promise.all([
        supabase.from('programs').select('*').order('created_at', { ascending: false }),
        supabase.from('wakaf_assets').select('*').order('updated_at', { ascending: false }),
        supabase.from('mustahik').select('*').order('id', { ascending: true }),
        supabase.from('transactions').select('*').order('created_at', { ascending: false }),
        supabase.from('distribution_reports').select('*').order('created_at', { ascending: false }),
        supabase.from('platform_settings').select('*').eq('id', 'default').maybeSingle(),
      ]);

      const firstError =
        progRes.error ||
        assetRes.error ||
        mstRes.error ||
        trxRes.error ||
        repRes.error ||
        setRes.error;

      if (firstError) {
        realtimeState = 'error';
        realtimeErrorMessage = formatSupabaseError(firstError);
        hasFinishedInitialFetch = true;
        notifyDataChange();
        return;
      }

      programsStore = (progRes.data || []).map((r) =>
        normalizeProgram(r as Record<string, unknown>)
      );
      assetsStore = (assetRes.data || []).map((r) => normalizeAsset(r as Record<string, unknown>));
      mustahikStore = (mstRes.data || []).map((r) =>
        normalizeMustahik(r as Record<string, unknown>)
      );
      transactionsStore = (trxRes.data || []).map((r) =>
        normalizeTransaction(r as Record<string, unknown>)
      );
      reportsStore = (repRes.data || []).map((r) => normalizeReport(r as Record<string, unknown>));

      if (setRes.data) {
        settingsStore = normalizeSettings(setRes.data as Record<string, unknown>);
      }

      realtimeErrorMessage = '';
      realtimeState = 'live';
      hasFinishedInitialFetch = true;
      notifyDataChange();
    } catch (err) {
      realtimeState = 'error';
      realtimeErrorMessage = err instanceof Error ? err.message : 'Koneksi Supabase terputus.';
      hasFinishedInitialFetch = true;
      notifyDataChange();
    } finally {
      syncInFlight = null;
    }
  })();

  return syncInFlight;
}

/**
 * Subscribe React views to Supabase Realtime updates & instant optimistic changes.
 */
export function useZiforaSync(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const handleChange = () => setVersion((v) => v + 1);
    window.addEventListener(DATA_CHANGE_EVENT, handleChange);
    void syncAllFromSupabase();
    return () => window.removeEventListener(DATA_CHANGE_EVENT, handleChange);
  }, []);

  return version;
}

export function getStoredPrograms(): Program[] {
  return programsStore;
}

export async function saveProgram(program: Program): Promise<ActionResult> {
  const snapshot = programsStore;
  programsStore = upsertInList(programsStore, program);
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.from('programs').upsert({
        id: program.id,
        title: program.title,
        slug: program.slug,
        category: program.category,
        subcategory: program.subcategory,
        description: program.description,
        target_amount: program.target_amount,
        collected_amount: program.collected_amount,
        image_url: program.image_url,
        location_name: program.location_name,
        latitude: program.latitude,
        longitude: program.longitude,
        status: program.status,
        beneficiary_count: program.beneficiary_count,
        featured: Boolean(program.featured),
        created_at: program.created_at,
      }),
    () => {
      programsStore = snapshot;
    }
  );
}

export async function deleteProgram(id: string): Promise<ActionResult> {
  const snapshot = programsStore;
  programsStore = programsStore.filter((p) => p.id !== id);
  notifyDataChange();

  return persistMutation(
    () => supabase.from('programs').delete().eq('id', id),
    () => {
      programsStore = snapshot;
    }
  );
}

export function getStoredAssets(): WakafAsset[] {
  return assetsStore;
}

export async function saveAsset(asset: WakafAsset): Promise<ActionResult> {
  const snapshot = assetsStore;
  assetsStore = upsertInList(assetsStore, asset);
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.from('wakaf_assets').upsert({
        id: asset.id,
        name: asset.name,
        asset_type: asset.asset_type,
        location: asset.location,
        latitude: asset.latitude,
        longitude: asset.longitude,
        area_sqm: asset.area_sqm ?? null,
        estimated_value: asset.estimated_value,
        yield_monthly: asset.yield_monthly ?? null,
        manager_nazhir: asset.manager_nazhir,
        documentation_photos: asset.documentation_photos,
        progress_percentage: asset.progress_percentage,
        description: asset.description,
        status: asset.status,
        updated_at: asset.updated_at,
      }),
    () => {
      assetsStore = snapshot;
    }
  );
}

export async function deleteAsset(id: string): Promise<ActionResult> {
  const snapshot = assetsStore;
  assetsStore = assetsStore.filter((a) => a.id !== id);
  notifyDataChange();

  return persistMutation(
    () => supabase.from('wakaf_assets').delete().eq('id', id),
    () => {
      assetsStore = snapshot;
    }
  );
}

export function getStoredMustahik(): Mustahik[] {
  return mustahikStore;
}

export async function saveMustahik(item: Mustahik): Promise<ActionResult> {
  const snapshot = mustahikStore;
  mustahikStore = upsertInList(mustahikStore, item);
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.from('mustahik').upsert({
        id: item.id,
        full_name: item.full_name,
        nik_masked: item.nik_masked,
        asnaf_category: item.asnaf_category,
        city: item.city,
        province: item.province,
        latitude: item.latitude,
        longitude: item.longitude,
        verification_status: item.verification_status,
        assistance_received_amount: item.assistance_received_amount,
        story: item.story,
      }),
    () => {
      mustahikStore = snapshot;
    }
  );
}

export async function deleteMustahik(id: string): Promise<ActionResult> {
  const snapshot = mustahikStore;
  mustahikStore = mustahikStore.filter((m) => m.id !== id);
  notifyDataChange();

  return persistMutation(
    () => supabase.from('mustahik').delete().eq('id', id),
    () => {
      mustahikStore = snapshot;
    }
  );
}

export async function updateMustahikStatus(
  id: string,
  verificationStatus: Mustahik['verification_status']
): Promise<ActionResult> {
  const snapshot = mustahikStore;
  mustahikStore = mustahikStore.map((m) =>
    m.id === id ? { ...m, verification_status: verificationStatus } : m
  );
  notifyDataChange();

  return persistMutation(
    () =>
      supabase
        .from('mustahik')
        .update({ verification_status: verificationStatus })
        .eq('id', id),
    () => {
      mustahikStore = snapshot;
    }
  );
}

export function getStoredTransactions(): Transaction[] {
  return transactionsStore;
}

export async function createTransaction(trx: Transaction): Promise<ActionResult> {
  const snapshot = transactionsStore;
  transactionsStore = [trx, ...transactionsStore];
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.from('transactions').insert({
        id: trx.id,
        order_number: trx.order_number,
        program_id: trx.program_id,
        program_title: trx.program_title,
        program_type: trx.program_type,
        donor_name: trx.donor_name,
        donor_email: trx.donor_email,
        donor_phone: trx.donor_phone,
        base_amount: trx.base_amount,
        unique_code: trx.unique_code,
        total_amount: trx.total_amount,
        payment_method: trx.payment_method,
        payment_proof_url: trx.payment_proof_url ?? null,
        status: trx.status,
        notes: trx.notes ?? null,
        is_anonymous: trx.is_anonymous,
        created_at: trx.created_at,
      }),
    () => {
      transactionsStore = snapshot;
    }
  );
}

export async function attachTransactionProof(
  orderNumber: string,
  proofUrl: string
): Promise<ActionResult> {
  const snapshot = transactionsStore;
  transactionsStore = transactionsStore.map((t) =>
    t.order_number === orderNumber ? { ...t, payment_proof_url: proofUrl } : t
  );
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.rpc('attach_zifora_payment_proof', {
        p_order_number: orderNumber,
        p_proof_url: proofUrl,
      }),
    () => {
      transactionsStore = snapshot;
    }
  );
}

export async function verifyTransaction(
  orderNumber: string
): Promise<{ ok: boolean; transaction: Transaction | null; error?: string }> {
  const idx = transactionsStore.findIndex((t) => t.order_number === orderNumber);
  if (idx < 0) {
    return { ok: false, transaction: null, error: 'Nomor invoice tidak ditemukan.' };
  }

  const trxSnapshot = transactionsStore;
  const progSnapshot = programsStore;

  const trx = { ...transactionsStore[idx] };
  const wasVerified = trx.status === 'VERIFIED';
  trx.status = 'VERIFIED';
  trx.verified_at = trx.verified_at || new Date().toISOString();

  const nextTrxs = [...transactionsStore];
  nextTrxs[idx] = trx;
  transactionsStore = nextTrxs;

  if (!wasVerified) {
    programsStore = programsStore.map((p) =>
      p.id === trx.program_id
        ? { ...p, collected_amount: p.collected_amount + trx.base_amount }
        : p
    );
  }
  notifyDataChange();

  const res = await persistMutation(
    () => supabase.rpc('verify_zifora_transaction', { p_order_number: orderNumber }),
    () => {
      transactionsStore = trxSnapshot;
      programsStore = progSnapshot;
    }
  );

  if (res.ok) {
    void syncAllFromSupabase();
    return { ok: true, transaction: trx };
  }

  return { ok: false, transaction: null, error: res.error };
}

export function getStoredReports(): DistributionReport[] {
  return reportsStore;
}

export async function saveReport(report: DistributionReport): Promise<ActionResult> {
  const snapshot = reportsStore;
  reportsStore = upsertInList(reportsStore, report);
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.from('distribution_reports').upsert({
        id: report.id,
        doc_number: report.doc_number,
        title: report.title,
        report_date: report.report_date,
        partner: report.partner,
        amount: report.amount,
        status: report.status,
        summary: report.summary,
        created_at: report.created_at,
      }),
    () => {
      reportsStore = snapshot;
    }
  );
}

export async function deleteReport(id: string): Promise<ActionResult> {
  const snapshot = reportsStore;
  reportsStore = reportsStore.filter((r) => r.id !== id);
  notifyDataChange();

  return persistMutation(
    () => supabase.from('distribution_reports').delete().eq('id', id),
    () => {
      reportsStore = snapshot;
    }
  );
}

export function getStoredSettings(): PlatformSettings {
  return settingsStore;
}

export async function saveSettings(next: PlatformSettings): Promise<ActionResult> {
  const snapshot = settingsStore;
  settingsStore = { ...next, id: 'default' };
  notifyDataChange();

  return persistMutation(
    () =>
      supabase.from('platform_settings').upsert({
        id: 'default',
        gold_price_per_gram: next.gold_price_per_gram,
        fitrah_per_soul: next.fitrah_per_soul,
        disbursement_ratio_pct: next.disbursement_ratio_pct,
        qris_static_payload: next.qris_static_payload,
        qris_merchant_name: next.qris_merchant_name,
        bank_name: next.bank_name,
        bank_account_number: next.bank_account_number,
        bank_account_holder: next.bank_account_holder,
        updated_at: next.updated_at,
      }),
    () => {
      settingsStore = snapshot;
    }
  );
}

export function generateOrderNumber(): string {
  const now = new Date();
  return `ZFR-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
}

export function buildNewTransaction(params: {
  orderNumber: string;
  program: Program;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  baseAmount: number;
  uniqueCode?: number;
  totalAmount?: number;
  paymentMethod?: Transaction['payment_method'];
  notes: string;
  isAnonymous: boolean;
}): Transaction {
  const code = params.uniqueCode ?? 0;
  const total = params.totalAmount ?? params.baseAmount + code;
  return {
    id: `trx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    order_number: params.orderNumber,
    program_id: params.program.id,
    program_title: params.program.title,
    program_type: params.program.category,
    donor_name: params.isAnonymous ? 'Donatur Anonim' : params.donorName.trim() || 'Donatur ZIFORA',
    donor_email: params.donorEmail.trim(),
    donor_phone: params.donorPhone.trim(),
    base_amount: params.baseAmount,
    unique_code: code,
    total_amount: total,
    payment_method: params.paymentMethod || 'QRIS_DINAMIS',
    status: 'PENDING',
    notes: params.notes.trim(),
    is_anonymous: params.isAnonymous,
    created_at: new Date().toISOString(),
  };
}

/**
 * Generate unique verification code between 1 and 499 (strictly under 500 IDR)
 */
export function generateUniqueCode(): number {
  return Math.floor(Math.random() * 498) + 1;
}
