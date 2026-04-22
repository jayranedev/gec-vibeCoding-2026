import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

// Force fresh client after code changes (HMR)
if (import.meta.hot) { delete globalThis.__leadflow_supabase; }

// True singleton — survives Vite HMR to prevent duplicate clients
if (supabaseUrl && supabaseKey && !globalThis.__leadflow_supabase) {
  globalThis.__leadflow_supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      storageKey: 'leadflow-auth',
      flowType: 'implicit',
      detectSessionInUrl: false,
      // Bypass navigator.locks to prevent multi-tab timeout errors
      lock: async (_name, _acquireTimeout, fn) => await fn(),
    },
  });
}
export const supabase = globalThis.__leadflow_supabase || null;

export const isSupabaseConfigured = () => !!supabase;

// ==================== AUTH ====================

export async function signUp(email, password, fullName) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });
  if (error) return { error };

  // Create profile row
  if (data.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      full_name: fullName,
      email: email,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  return { data };
}

export async function signIn(email, password) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getCurrentUser() {
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getSession() {
  if (!supabase) return null;
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export function onAuthStateChange(callback) {
  if (!supabase) return { data: { subscription: { unsubscribe: () => {} } } };
  return supabase.auth.onAuthStateChange(callback);
}

// ==================== PROFILES ====================

export async function fetchProfile(userId) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) { console.error('fetchProfile:', error); return null; }
  return data;
}

export async function updateProfile(userId, updates) {
  if (!supabase) return null;
  // Try UPDATE first
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .maybeSingle();
  if (!error && data) return data;
  // If no row exists, INSERT
  const { data: inserted, error: insertErr } = await supabase
    .from('profiles')
    .insert({ id: userId, ...updates, created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .select()
    .single();
  if (insertErr) { console.error('updateProfile:', insertErr); return null; }
  return inserted;
}

// ==================== LEADS ====================

export async function fetchLeads() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) { console.error('fetchLeads:', error); return null; }
  return data;
}

export async function insertLead(lead) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('leads')
    .insert([lead])
    .select()
    .single();
  if (error) { console.error('insertLead:', error); return null; }
  return data;
}

export async function updateLeadInDB(id, updates) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('leads')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) { console.error('updateLead:', error); return null; }
  return data;
}

export async function deleteLeadFromDB(id) {
  if (!supabase) return false;
  const { error } = await supabase
    .from('leads')
    .delete()
    .eq('id', id);
  if (error) { console.error('deleteLead:', error); return false; }
  return true;
}

export async function bulkInsertLeads(leads) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('leads')
    .insert(leads)
    .select();
  if (error) { console.error('bulkInsert:', error); return null; }
  return data;
}

// ==================== ACTIVITIES ====================

export async function fetchActivities() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) { console.error('fetchActivities:', error); return null; }
  return data;
}

export async function insertActivity(activity) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('activities')
    .insert([activity])
    .select()
    .single();
  if (error) { console.error('insertActivity:', error); return null; }
  return data;
}

// ==================== EMAILS ====================

export async function fetchEmails(leadId = null) {
  if (!supabase) return null;
  let query = supabase
    .from('emails')
    .select('*')
    .order('sent_at', { ascending: true });
  if (leadId) query = query.eq('lead_id', leadId);
  const { data, error } = await query;
  if (error) { console.error('fetchEmails:', error); return null; }
  return data;
}

export async function insertEmail(email) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('emails')
    .insert([email])
    .select()
    .single();
  if (error) { console.error('insertEmail:', error); return null; }
  return data;
}

export async function updateEmail(id, updates) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('emails')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) { console.error('updateEmail:', error); return null; }
  return data;
}

export async function fetchEmailsByLead(leadId) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('emails')
    .select('*')
    .eq('lead_id', leadId)
    .order('sent_at', { ascending: true });
  if (error) { console.error('fetchEmailsByLead:', error); return null; }
  return data;
}

export async function fetchAllEmails() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('emails')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(200);
  if (error) { console.error('fetchAllEmails:', error); return null; }
  return data;
}
