// Subscribes this site to incoming WhatsApp messages in MagnetMation. Safe to run again.
// Reads and updates .vercel/cococrumb.env (never committed) and never prints a key.
import fs from 'node:fs';
const FILE = new URL('../.vercel/cococrumb.env', import.meta.url);
const HOOK = 'https://cococrumbcafe.vercel.app/api/wa-webhook';
let env = fs.readFileSync(FILE, 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1].trim() ?? '';
const base = get('MAGNETMATION_URL').replace(/\/$/, ''), key = get('MAGNETMATION_API_KEY');
const stop = (m) => { throw new Error(m); };
process.on('uncaughtException', (e) => { console.error('\nNot connected: ' + e.message); process.exitCode = 1; });
if (!/^mm_live_/.test(key)) stop('the MAGNETMATION_API_KEY line should start with mm_live_.');
const api = async (method, path, body) => {
  const r = await fetch(base + '/api/v1' + path, { method, headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) stop(`MagnetMation said "${j.error?.message ?? r.status}".`);
  return j.data;
};
const scopes = (await api('GET', '/me')).key?.scopes ?? [];
const missing = ['messages:send', 'contacts:read', 'webhooks:manage'].filter((s) => !scopes.includes(s));
if (missing.length) stop(`the key is missing: ${missing.join(', ')}. Make a new key with all three ticked.`);
const mine = (await api('GET', '/webhooks')).filter((h) => h.url === HOOK);
if (mine.length === 1 && get('MAGNETMATION_WEBHOOK_SECRET')) {
  await api('PATCH', `/webhooks/${mine[0].id}`, { is_active: true });
  console.log('\nAlready connected, and switched on.');
} else {
  for (const h of mine) await api('DELETE', `/webhooks/${h.id}`); // our own address, but its secret was lost
  const { secret } = await api('POST', '/webhooks', { url: HOOK, events: ['message.received'] });
  env = env.replace(/^MAGNETMATION_WEBHOOK_SECRET=.*\r?\n?/m, '').trimEnd() + `\nMAGNETMATION_WEBHOOK_SECRET=${secret}\n`;
  fs.writeFileSync(FILE, env);
  console.log('\nConnected. The signing secret is saved in .vercel/cococrumb.env.');
}
console.log('Next: copy that file into Vercel, then redeploy.');
