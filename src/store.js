import { defaults } from './content.js';

// With the two Supabase settings the admin panel saves for everyone.
// Without them it runs in preview mode and saves only in this browser.
const URL_ = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const live = Boolean(URL_ && KEY);
const CACHE = 'portfolio-content';

const merge = d => ({ ...defaults, ...d, theme: { ...defaults.theme, ...d?.theme }, person: { ...defaults.person, ...d?.person }, about: { ...defaults.about, ...d?.about }, education: { ...defaults.education, ...d?.education } });
const cached = () => { try { return JSON.parse(localStorage.getItem(CACHE)); } catch { return null; } };
const remember = d => { try { localStorage.setItem(CACHE, JSON.stringify(d)); return true; } catch { return false; } };

export async function load() {
  if (!live) return merge(cached());
  try {
    const r = await fetch(`${URL_}/rest/v1/portfolio_content?id=eq.1&select=data`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(3500) });
    if (!r.ok) throw new Error(r.status);
    const [row] = await r.json(); if (row) remember(row.data); return merge(row?.data);
  } catch (e) { console.warn('Using the last known content:', e); return merge(cached()); }
}

let client;
const db = async () => client ||= (await import('@supabase/supabase-js')).createClient(URL_, KEY);
const check = ({ data, error }) => { if (error) throw error; return data; };

export async function isAdmin() {
  if (!live) return true;
  const c = await db(), { data } = await c.auth.getSession(); if (!data.session) return false;
  return check(await c.rpc('is_portfolio_admin')) === true;
}
export async function signIn(email, password) {
  const c = await db(); check(await c.auth.signInWithPassword({ email, password }));
  if (!await isAdmin()) { await c.auth.signOut(); throw new Error('This account is not an admin of this site.'); }
}
export const signOut = async () => { if (live) await (await db()).auth.signOut(); };

export async function save(content) {
  if (live) check(await (await db()).from('portfolio_content').upsert({ id: 1, data: content, updated_at: new Date().toISOString() }));
  if (!remember(content) && !live) throw new Error('This browser has no space left for more images.');
}
export const reset = () => { try { localStorage.removeItem(CACHE); } catch {} return merge(null); };

export async function upload(blob, name) { // returns the address to use on the site
  if (!live) return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
  const c = await db(), path = `${Date.now()}-${name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')}`;
  check(await c.storage.from('portfolio').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' }));
  return c.storage.from('portfolio').getPublicUrl(path).data.publicUrl;
}

export const link = u => /^https?:\/\//i.test(u || '') ? u : undefined; // web links only

export function applyTheme(t) {
  const s = document.documentElement.style; for (const k of ['main', 'glow', 'top', 'bottom']) s.setProperty('--' + k, t[k]);
  const [r, g, b] = [1, 3, 5].map(i => (parseInt(t.main.slice(i, i + 2), 16) / 255) ** 2.2);
  s.setProperty('--on', .2126 * r + .7152 * g + .0722 * b > .36 ? '#05070f' : '#fff'); // readable text on the main color
}
