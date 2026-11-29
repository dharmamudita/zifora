import { isLiveSupabaseConfigured, supabase } from './supabaseClient';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  phone?: string;
  level?: string;
}

// Ephemeral in-memory cache (zero localStorage usage)
let currentUserCache: UserProfile | null = null;
let authSessionInitialized = !isLiveSupabaseConfigured() || typeof window === 'undefined';

function notifyAuthChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('zifora_auth_change'));
  }
}

function buildAdminProfile(id: string, email: string, fullName?: string): UserProfile {
  return {
    id,
    name: fullName || 'Administrator ZIFORA',
    email,
    role: 'admin',
    level: 'Pengelola Pusat',
  };
}

export function isAuthSessionReady(): boolean {
  return authSessionInitialized;
}

export function getCurrentUser(): UserProfile | null {
  return currentUserCache;
}

export function setCurrentUser(user: UserProfile | null): void {
  currentUserCache = user;
  notifyAuthChange();
}

// Keep in-memory admin session aligned with Supabase Auth session
if (typeof window !== 'undefined' && isLiveSupabaseConfigured()) {
  void supabase.auth
    .getSession()
    .then(({ data }) => {
      const sessionUser = data.session?.user;
      if (sessionUser?.email) {
        const fullName =
          typeof sessionUser.user_metadata?.full_name === 'string'
            ? sessionUser.user_metadata.full_name
            : undefined;
        currentUserCache = buildAdminProfile(sessionUser.id, sessionUser.email, fullName);
      } else {
        currentUserCache = null;
      }
    })
    .finally(() => {
      authSessionInitialized = true;
      notifyAuthChange();
    });

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session?.user?.email) {
      if (event === 'SIGNED_OUT') {
        currentUserCache = null;
        notifyAuthChange();
      }
      return;
    }
    const fullName =
      typeof session.user.user_metadata?.full_name === 'string'
        ? session.user.user_metadata.full_name
        : undefined;
    currentUserCache = buildAdminProfile(session.user.id, session.user.email, fullName);
    authSessionInitialized = true;
    notifyAuthChange();
  });
}

export async function login(
  email: string,
  password: string
): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !password) {
    return {
      success: false,
      error: 'Masukkan email dan kata sandi pengelola.',
    };
  }

  if (!isLiveSupabaseConfigured()) {
    return {
      success: false,
      error: 'Konfigurasi Supabase (.env) belum aktif. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terlebih dahulu.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error || !data.user) {
    return {
      success: false,
      error: error?.message.includes('Invalid login')
        ? 'Email atau kata sandi admin tidak sesuai di Supabase Auth.'
        : error?.message || 'Gagal autentikasi dengan Supabase Auth.',
    };
  }

  const fullName =
    typeof data.user.user_metadata?.full_name === 'string'
      ? data.user.user_metadata.full_name
      : undefined;
  const adminUser = buildAdminProfile(data.user.id, data.user.email || cleanEmail, fullName);
  authSessionInitialized = true;
  setCurrentUser(adminUser);
  return { success: true, user: adminUser };
}

export function logout(): void {
  setCurrentUser(null);
  if (isLiveSupabaseConfigured()) {
    void supabase.auth.signOut();
  }
}
