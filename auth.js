/* RateNile accounts.
   Sign-in is a link sent to the email; there is no password to store.
   The profile is one row per person, and the database's row-level security
   is what actually stops one person reading another's row. */
const SUPABASE_URL = 'https://ozhpvcdpjmrqzztkbrja.supabase.co';
const SUPABASE_KEY = 'sb_publishable_SfeymAtLSlUX92HnanwzzA_et4e0fyS';

let sb = null;
async function rnClient() {
  if (sb) return sb;
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb = mod.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return sb;
}

async function rnSession() {
  try {
    const c = await rnClient();
    const { data } = await c.auth.getSession();
    return data?.session || null;
  } catch (e) { return null; }
}

async function rnSendLink(email, redirectTo) {
  const c = await rnClient();
  const { error } = await c.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo || location.origin + location.pathname.replace(/[^/]*$/, '') + 'profile.html' },
  });
  if (error) throw error;
}

async function rnSignOut() {
  const c = await rnClient();
  await c.auth.signOut();
}

async function rnProfile() {
  const c = await rnClient();
  const { data: sess } = await c.auth.getSession();
  const user = sess?.session?.user;
  if (!user) return null;
  const { data, error } = await c.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) throw error;
  return { user, profile: data };
}

async function rnSaveProfile(patch) {
  const c = await rnClient();
  const { data: sess } = await c.auth.getSession();
  const user = sess?.session?.user;
  if (!user) throw new Error('not signed in');
  const row = { id: user.id, ...patch, updated_at: new Date().toISOString() };
  const { error } = await c.from('profiles').upsert(row, { onConflict: 'id' });
  if (error) throw error;
}

async function rnDeleteAccount() {
  const c = await rnClient();
  const { error } = await c.rpc('delete_my_account');
  if (error) throw error;
  await c.auth.signOut();
}

window.rnAuth = { client: rnClient, session: rnSession, sendLink: rnSendLink, signOut: rnSignOut, profile: rnProfile, save: rnSaveProfile, remove: rnDeleteAccount };
