import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const DEFAULT_SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

const STORAGE_KEY_URL = 'shoot_and_sell_supabase_url';
const STORAGE_KEY_KEY = 'shoot_and_sell_supabase_key';

let supabaseInstance: SupabaseClient | null = null;
let currentUrl = DEFAULT_SUPABASE_URL;
let currentKey = DEFAULT_SUPABASE_ANON_KEY;

export const initSupabase = async (): Promise<SupabaseClient | null> => {
  try {
    const savedUrl = await AsyncStorage.getItem(STORAGE_KEY_URL);
    const savedKey = await AsyncStorage.getItem(STORAGE_KEY_KEY);

    if (savedUrl && savedKey) {
      currentUrl = savedUrl;
      currentKey = savedKey;
    }

    if (currentUrl && currentKey && currentUrl.startsWith('http')) {
      supabaseInstance = createClient(currentUrl, currentKey, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      });
      return supabaseInstance;
    }
  } catch (e) {
    console.warn('Failed to initialize Supabase from stored credentials:', e);
  }
  return null;
};

export const getSupabase = (): SupabaseClient | null => {
  if (!supabaseInstance && currentUrl && currentKey && currentUrl.startsWith('http')) {
    try {
      supabaseInstance = createClient(currentUrl, currentKey, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      });
    } catch (err) {
      console.warn('Error creating Supabase client:', err);
    }
  }
  return supabaseInstance;
};

export const setCustomSupabaseConfig = async (url: string, anonKey: string) => {
  currentUrl = url.trim();
  currentKey = anonKey.trim();
  await AsyncStorage.setItem(STORAGE_KEY_URL, currentUrl);
  await AsyncStorage.setItem(STORAGE_KEY_KEY, currentKey);

  if (currentUrl && currentKey && currentUrl.startsWith('http')) {
    supabaseInstance = createClient(currentUrl, currentKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  } else {
    supabaseInstance = null;
  }
  return supabaseInstance;
};

export const getCurrentSession = async () => {
  let client = getSupabase();
  if (!client) client = await initSupabase();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session;
};

export const signIn = async (email: string, password: string) => {
  let client = getSupabase();
  if (!client) client = await initSupabase();
  if (!client) throw new Error('Supabase is not configured. Check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, then restart Expo.');
  return client.auth.signInWithPassword({ email, password });
};

export const signUp = async (email: string, password: string, name: string) => {
  let client = getSupabase();
  if (!client) client = await initSupabase();
  if (!client) throw new Error('Supabase is not configured. Check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, then restart Expo.');
  return client.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
};

export const signOut = async () => {
  const client = getSupabase();
  if (client) await client.auth.signOut();
};

export const getSupabaseConfig = async () => {
  const savedUrl = await AsyncStorage.getItem(STORAGE_KEY_URL);
  const savedKey = await AsyncStorage.getItem(STORAGE_KEY_KEY);
  return {
    url: savedUrl || currentUrl,
    anonKey: savedKey || currentKey,
    isConnected: !!(supabaseInstance || (currentUrl && currentKey && currentUrl.startsWith('http'))),
  };
};
