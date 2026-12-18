const $ = id => document.getElementById(id);
const key = sessionStorage.getItem('sasuke_access_key');
let db = null, expiry = null;
const configured = window.SUPABASE_URL && !window.SUPABASE_URL.startsWith('PASTE_') &&
  window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith('PASTE_');
if (!key || !configured) location.replace('index.html');
else db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
async function verifyAccess() {
  if (!db || !key) return;
  const { data, error } = await db.rpc('redeem_access_key', { p_key_code: key });
  if (error || !data || !data.valid) {
    sessionStorage.removeItem('sasuke_access_key'); location.replace('index.html'); return;
  }
  expiry = new Date(data.expires_at);
  $('licenseStatus').textContent = 'ACTIVE'; $('licenseBadge').textContent = 'ACTIVE';
  $('keyDisplay').textContent = key; $('expiresAt').textContent = expiry.toLocaleString();
  $('year').textContent = new Date().getFullYear(); updateRemaining();
}
function updateRemaining() {
  if (!expiry) return;
  const ms = expiry.getTime() - Date.now();
  if (ms <= 0) { sessionStorage.removeItem('sasuke_access_key'); location.replace('index.html'); return; }
  const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.floor(ms % 3600000 / 60000);
  $('timeRemaining').textContent = `${d}d ${h}h ${m}m`;
}
$('copyKey').onclick = async () => {
  try { await navigator.clipboard.writeText(key); $('copyKey').textContent = 'Copied!'; }
  catch { $('copyKey').textContent = 'Copy manually'; }
};
$('logoutBtn').onclick = () => { sessionStorage.removeItem('sasuke_access_key'); location.replace('index.html'); };
verifyAccess(); setInterval(updateRemaining, 60000);
