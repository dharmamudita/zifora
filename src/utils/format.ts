import { Program, ProgramType } from '../types';

export const CURRENT_YEAR = new Date().getFullYear();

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
      return 'bg-[#E8F0FC] text-[#1F3A8B] border-[#C5D8F8]';
    case 'wakaf':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'infak':
    case 'sedekah':
    case 'infak_sedekah':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'mustahik':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

/**
 * Resolve map points dynamically to a real active program in Supabase without hardcoded IDs.
 */
export function resolveCheckoutTargetForPoint(
  point: {
    id: string;
    type: 'zakat' | 'wakaf' | 'infak_sedekah' | 'mustahik';
    location: string;
  },
  programs: Program[]
): { programId: string; type: ProgramType } | null {
  if (programs.length === 0) return null;

  if (point.type === 'zakat') {
    return { programId: point.id, type: 'zakat' };
  }
  if (point.type === 'infak_sedekah') {
    return { programId: point.id, type: 'infak' };
  }

  const loc = point.location.toLowerCase();

  if (point.type === 'wakaf') {
    const wakafProgs = programs.filter((p) => p.category === 'wakaf');
    const matched =
      wakafProgs.find((p) =>
        loc.split(/[, ]+/).some((w) => w.length > 3 && p.location_name.toLowerCase().includes(w))
      ) || wakafProgs[0];
    if (matched) return { programId: matched.id, type: 'wakaf' };
  }

  const areaMatch = programs.find((p) =>
    loc.split(/[, ]+/).some((w) => w.length > 3 && p.location_name.toLowerCase().includes(w))
  );
  if (areaMatch) {
    return { programId: areaMatch.id, type: areaMatch.category };
  }

  const fallback = programs.find((p) => p.status === 'ACTIVE') || programs[0];
  return { programId: fallback.id, type: fallback.category };
}
