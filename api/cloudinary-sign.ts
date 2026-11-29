import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type ServerEnvMap = Record<string, string | undefined>;

const ADMIN_UPLOAD_FOLDER = 'zifora_programs';
const PROOF_UPLOAD_FOLDER = 'zifora_proofs';
const ORDER_NUMBER_PATTERN = /^ZFR-\d{6}-\d{3,8}$/;

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function verifyPendingInvoiceForProof(
  orderNumber: string,
  env: ServerEnvMap
): Promise<{ ok: boolean; error?: string }> {
  if (!ORDER_NUMBER_PATTERN.test(orderNumber)) {
    return { ok: false, error: 'Nomor invoice transaksi tidak valid untuk unggah bukti.' };
  }

  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('mock')) {
    return { ok: true };
  }

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/transactions?order_number=eq.${encodeURIComponent(orderNumber)}&select=id,status&limit=1`,
      {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
      }
    );
    if (!res.ok) {
      return { ok: false, error: 'Gagal memverifikasi nomor invoice transaksi.' };
    }
    const rows = (await res.json()) as Array<{ id?: string; status?: string }>;
    const row = rows[0];
    if (!row || !row.id) {
      return { ok: false, error: 'Invoice transaksi tidak ditemukan di database.' };
    }
    if (row.status !== 'PENDING') {
      return { ok: false, error: 'Transaksi sudah diverifikasi sehingga tidak perlu unggah ulang.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Koneksi ke Supabase gagal saat memvalidasi invoice.' };
  }
}

async function verifySupabaseBearer(
  authHeader: string | undefined,
  env: ServerEnvMap
): Promise<{ ok: boolean; error?: string }> {
  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('mock')) {
    return { ok: true };
  }

  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { ok: false, error: 'Sesi pengelola tidak ditemukan. Silakan login ulang.' };
  }

  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      return { ok: false, error: 'Token pengelola tidak valid atau kedaluwarsa.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal memverifikasi sesi Supabase Auth.' };
  }
}

export function createCloudinarySignature(
  cloudName: string,
  apiKey: string,
  apiSecret: string,
  folder = ADMIN_UPLOAD_FOLDER
): {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
} {
  const timestamp = Math.floor(Date.now() / 1000);
  const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(toSign).digest('hex');

  return {
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  };
}

export async function handleCloudinarySignRequest(
  req: IncomingMessage,
  res: ServerResponse,
  env: ServerEnvMap
): Promise<void> {
  if (req.method !== 'POST' && req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const scope = parsedUrl.searchParams.get('scope') || '';
  const orderNumber = (parsedUrl.searchParams.get('orderNumber') || '').trim();

  let targetFolder = ADMIN_UPLOAD_FOLDER;
  if (scope === 'payment_proof') {
    const proofCheck = await verifyPendingInvoiceForProof(orderNumber, env);
    if (!proofCheck.ok) {
      sendJson(res, 403, { error: proofCheck.error || 'Akses unggah bukti ditolak.' });
      return;
    }
    targetFolder = PROOF_UPLOAD_FOLDER;
  } else {
    const authCheck = await verifySupabaseBearer(req.headers.authorization, env);
    if (!authCheck.ok) {
      sendJson(res, 401, { error: authCheck.error || 'Unauthorized' });
      return;
    }
  }

  const cloudName = (env.CLOUDINARY_CLOUD_NAME || env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (env.CLOUDINARY_API_SECRET || '').trim();

  if (!cloudName || !apiKey || !apiSecret) {
    sendJson(res, 500, {
      error: 'Konfigurasi Cloudinary server (CLOUDINARY_API_KEY / SECRET) belum diatur.',
    });
    return;
  }

  const payload = createCloudinarySignature(cloudName, apiKey, apiSecret, targetFolder);
  sendJson(res, 200, payload);
}

/**
 * Self-contained Vercel Serverless Function handler for Cloudinary signed uploads.
 * Keeps zero relative imports to remain compatible with `"type": "module"` ESM runtimes.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleCloudinarySignRequest(req, res, process.env);
}
