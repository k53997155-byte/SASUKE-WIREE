const $ = id => document.getElementById(id);
let db = null, allKeys = [];
const configured = () => window.SUPABASE_URL && !window.SUPABASE_URL.startsWith('PASTE_') &&
  window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith('PASTE_');
if (configured()) db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
const say = (id, msg) => { $(id).textContent = msg; };
function keyCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => chars[b % chars.length]).join('');
  return `SASK-${part()}-${part()}-${part()}`;
}
async function signedIn() {
  if (!db) { say('loginStatus', 'Set your Supabase URL and public key in config.js.'); return; }
  const { data } = await db.auth.getSession();
  if (data.session) await showDashboard();
}
$('loginBtn').onclick = async () => {
  if (!db) { say('loginStatus', 'Configure Supabase in config.js first.'); return; }
  say('loginStatus', 'Signing in…');
  const { error } = await db.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
  if (error) { say('loginStatus', error.message); return; }
  await showDashboard();
};
async function showDashboard() {
  const { data, error } = await db.rpc('is_current_user_admin');
  if (error || data !== true) { await db.auth.signOut(); say('loginStatus', 'This account is not an administrator.'); return; }
  $('loginCard').classList.add('hidden'); $('dashboard').classList.remove('hidden'); await refresh();
}
function prettyDuration(s) { return s % 86400 === 0 ? (s / 86400) + ' day(s)' : (s / 3600) + ' hour(s)'; }
async function refresh() {
  const { data, error } = await db.from('access_keys').select('id,key_code,duration_seconds,activated_at,expires_at,revoked,created_at').order('created_at', { ascending: false });
  if (error) { say('createStatus', error.message); return; }
  allKeys = data || []; $('keyCount').textContent = allKeys.length;
  $('activeCount').textContent = allKeys.filter(k => !k.revoked && (!k.expires_at || new Date(k.expires_at) > new Date())).length;
  $('keyRows').replaceChildren();
  for (const k of allKeys) {
    const status = k.revoked ? 'revoked' : k.expires_at && new Date(k.expires_at) < new Date() ? 'expired' : k.activated_at ? 'active' : 'unused';
    const tr = document.createElement('tr');
    for (const v of [k.key_code, prettyDuration(k.duration_seconds), status]) { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }
    const action = document.createElement('td');
    if (!k.revoked) { const b = document.createElement('button'); b.textContent = 'Revoke'; b.onclick = () => revoke(k.id); action.appendChild(b); }
    else action.textContent = '—';
    tr.appendChild(action); $('keyRows').appendChild(tr);
  }
  await loadSettings();
}
async function loadSettings() {
  const { data, error } = await db.from('site_settings').select('*').eq('id', 1).maybeSingle();
  if (error || !data) return;
  $('siteName').value = data.site_name || ''; $('siteTagline').value = data.tagline || '';
  $('siteEmail').value = data.contact_email || ''; $('logoUrl').value = data.logo_url || '';
  $('maintenanceToggle').checked = !!data.maintenance_mode;
}
$('createBtn').onclick = async () => {
  const key = keyCode(), duration = Number($('duration').value);
  const { error } = await db.from('access_keys').insert({ key_code: key, duration_seconds: duration });
  if (error) { say('createStatus', error.message); return; }
  $('newKey').classList.remove('hidden'); $('newKeyText').textContent = key;
  say('createStatus', 'Key created. Copy it now.'); await refresh();
};
$('copyKey').onclick = async () => {
  try { await navigator.clipboard.writeText($('newKeyText').textContent); say('createStatus', 'Copied.'); }
  catch { say('createStatus', 'Copy unavailable; copy the key manually.'); }
};
async function revoke(id) {
  if (!confirm('Revoke this key?')) return;
  const { error } = await db.from('access_keys').update({ revoked: true }).eq('id', id);
  if (error) { say('createStatus', error.message); return; }
  await refresh();
}
$('refreshBtn').onclick = refresh;
$('saveSettings').onclick = async () => {
  const payload = { id: 1, site_name: $('siteName').value.trim(), tagline: $('siteTagline').value.trim(),
    contact_email: $('siteEmail').value.trim(), logo_url: $('logoUrl').value.trim() || null,
    maintenance_mode: $('maintenanceToggle').checked };
  const { error } = await db.from('site_settings').upsert(payload);
  say('settingsStatus', error ? error.message : 'Settings saved.');
};
$('logoutBtn').onclick = async () => { await db.auth.signOut(); location.reload(); };
signedIn();
