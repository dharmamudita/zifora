import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type ServerEnvMap = Record<string, string | undefined>;

const UPLOAD_FOLDER = 'zifora_programs';

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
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
  folder = UPLOAD_FOLDER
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

  const authCheck = await verifySupabaseBearer(req.headers.authorization, env);
  if (!authCheck.ok) {
    sendJson(res, 401, { error: authCheck.error || 'Unauthorized' });
    return;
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

  const payload = createCloudinarySignature(cloudName, apiKey, apiSecret);
  sendJson(res, 200, payload);
}
