import { ProgramType } from '../types';

export const CURRENT_YEAR = 2026;

export function formatRupiah(val: number): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeVal);
}

export function formatDateID(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeID(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function parsePositiveNumber(raw: string): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

export function getCategoryLabel(category: ProgramType | 'infak_sedekah' | 'mustahik'): string {
  switch (category) {
    case 'zakat':
      return 'Zakat';
    case 'wakaf':
      return 'Wakaf';
    case 'infak':
      return 'Infak';
    case 'sedekah':
      return 'Sedekah';
    case 'infak_sedekah':
      return 'Infak & Sedekah';
    case 'mustahik':
      return 'Mustahik';
  }
}

export function getCategoryBadgeClass(category: ProgramType | 'infak_sedekah' | 'mustahik'): string {
  switch (category) {
    case 'zakat':
      return 'bg-emerald-50 text-[#0F3E32] border-emerald-200';
    case 'wakaf':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'infak':
    case 'sedekah':
    case 'infak_sedekah':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'mustahik':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

/**
 * Resolve asset/mustahik map points to a concrete ZISWAF program ID
 * so checkout links never silently fall back to an unrelated program.
 */
export function resolveCheckoutTargetForPoint(point: {
  id: string;
  type: 'zakat' | 'wakaf' | 'infak_sedekah' | 'mustahik';
  location: string;
}): { programId: string; type: ProgramType } {
  if (point.type === 'zakat') {
    return { programId: point.id, type: 'zakat' };
  }
  if (point.type === 'infak_sedekah') {
    return { programId: point.id, type: 'infak' };
  }
  if (point.type === 'wakaf') {
    if (point.id === 'asset-3' || point.location.toLowerCase().includes('gunungkidul')) {
      return { programId: 'prog-wakaf-2', type: 'wakaf' };
    }
    return { programId: 'prog-wakaf-1', type: 'wakaf' };
  }

  // Mustahik points map to the regional active program serving that area
  const loc = point.location.toLowerCase();
  if (loc.includes('cianjur')) return { programId: 'prog-zakat-2', type: 'zakat' };
  if (loc.includes('demak')) return { programId: 'prog-infak-2', type: 'infak' };
  if (loc.includes('pandeglang')) return { programId: 'prog-wakaf-1', type: 'wakaf' };
  return { programId: 'prog-zakat-1', type: 'zakat' };
}
