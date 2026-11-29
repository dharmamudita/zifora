import { isLiveSupabaseConfigured, supabase } from './supabaseClient';

/**
 * Cloudinary Upload Helper for ZIFORA Admin
 * Prefers server-signed upload via /api/cloudinary-sign (keeps API secret off the browser),
 * with unsigned preset fallback when configured.
 */

const CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
const UPLOAD_PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();

export interface UploadResult {
  url: string;
  publicId: string;
  format?: string;
  width?: number;
  height?: number;
}

interface SignPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

async function fetchSignedParams(querySuffix = ''): Promise<SignPayload | null> {
  const headers: Record<string, string> = {};
  if (!querySuffix && isLiveSupabaseConfigured()) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`/api/cloudinary-sign${querySuffix}`, {
    method: 'POST',
    headers,
  });

  if (res.status === 404) {
    return null;
  }

  const data = (await res.json().catch(() => ({}))) as Partial<SignPayload> & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Gagal memperoleh signature upload (${res.status}).`);
  }

  if (!data.cloudName || !data.apiKey || !data.signature || !data.timestamp) {
    throw new Error('Respons signature Cloudinary tidak lengkap.');
  }

  return {
    cloudName: data.cloudName,
    apiKey: data.apiKey,
    timestamp: data.timestamp,
    folder: data.folder || 'zifora_programs',
    signature: data.signature,
  };
}

async function uploadFormToCloudinary(
  cloudName: string,
  formData: FormData
): Promise<UploadResult> {
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    secure_url?: string;
    public_id?: string;
    format?: string;
    width?: number;
    height?: number;
    error?: { message?: string };
  };

  if (!response.ok || !payload.secure_url) {
    throw new Error(
      payload.error?.message || `Unggah Cloudinary gagal dengan status ${response.status}.`
    );
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id || `zifora_${Date.now()}`,
    format: payload.format,
    width: payload.width,
    height: payload.height,
  };
}

async function uploadWithSignedOrPreset(
  file: File,
  options?: { querySuffix?: string; presetFolder?: string }
): Promise<UploadResult> {
  const maxBytes = 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('Ukuran gambar melebihi batas 10 MB.');
  }

  // 1. Try signed upload via /api/cloudinary-sign (works out of the box without preset setup)
  let signError: Error | null = null;
  try {
    const signed = await fetchSignedParams(options?.querySuffix || '');
    if (signed) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signed.apiKey);
      formData.append('timestamp', String(signed.timestamp));
      formData.append('signature', signed.signature);
      formData.append('folder', signed.folder);
      return await uploadFormToCloudinary(signed.cloudName, formData);
    }
  } catch (err) {
    signError = err instanceof Error ? err : new Error('Signed upload gagal.');
  }

  // 2. Fallback to unsigned preset if configured
  if (CLOUD_NAME && !CLOUD_NAME.includes('YOUR_') && UPLOAD_PRESET) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', options?.presetFolder || 'zifora_programs');
    return await uploadFormToCloudinary(CLOUD_NAME, formData);
  }

  if (signError) {
    throw signError;
  }

  throw new Error(
    'Konfigurasi Cloudinary belum aktif. Pastikan CLOUD_NAME, API_KEY, dan API_SECRET terpasang.'
  );
}

export async function uploadToCloudinary(file: File): Promise<UploadResult> {
  return uploadWithSignedOrPreset(file, { presetFolder: 'zifora_programs' });
}

export async function uploadPaymentProofToCloudinary(
  file: File,
  orderNumber: string
): Promise<UploadResult> {
  const query = `?scope=payment_proof&orderNumber=${encodeURIComponent(orderNumber)}`;
  return uploadWithSignedOrPreset(file, {
    querySuffix: query,
    presetFolder: 'zifora_proofs',
  });
}
