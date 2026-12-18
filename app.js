const $ = id => document.getElementById(id);
let db = null, settings = {};
const configured = () => window.SUPABASE_URL && !window.SUPABASE_URL.startsWith('PASTE_') &&
  window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith('PASTE_');
if (configured()) db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
$('year').textContent = new Date().getFullYear();

async function loadSettings() {
  if (!db) return;
  const { data, error } = await db.rpc('get_public_settings');
  if (error || !data) return;
  settings = data;
  const name = data.site_name || 'SASUKE-WIRE';
  $('brandName').textContent = name; $('headline').textContent = name; $('footerName').textContent = name;
  $('tagline').textContent = data.tagline || 'No account. No password. Just your key.';
  $('contactLink').href = data.contact_email ? 'mailto:' + data.contact_email : '#';
  if (data.maintenance_mode) {
    $('maintenance').classList.remove('hidden');
    $('unlockBtn').disabled = true;
  }
}
$('pasteBtn').onclick = async () => {
  try { $('keyInput').value = await navigator.clipboard.readText(); $('status').textContent = 'Key pasted.'; }
  catch { $('status').textContent = 'Paste manually into the field.'; }
};
$('unlockBtn').onclick = async () => {
  const key = $('keyInput').value.trim().toUpperCase();
  if (!key) { $('status').textContent = 'Enter your access key.'; return; }
  if (!db) { $('status').textContent = 'Configure Supabase in config.js first.'; return; }
  if (settings.maintenance_mode) { $('status').textContent = 'Site is under maintenance.'; return; }
  $('unlockBtn').disabled = true; $('status').textContent = 'Checking key…';
  const { data, error } = await db.rpc('redeem_access_key', { p_key_code: key });
  $('unlockBtn').disabled = false;
  if (error) { $('status').textContent = 'Could not verify the key. Check the Supabase setup.'; return; }
  if (!data || !data.valid) { $('status').textContent = data?.message || 'Invalid, expired, or revoked key.'; return; }
  sessionStorage.setItem('sasuke_access_key', key);
  location.href = 'dashboard.html';
};
$('keyInput').addEventListener('keydown', e => { if (e.key === 'Enter') $('unlockBtn').click(); });
loadSettings();
