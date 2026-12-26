/**
 * Keep Awake — سيرفر تجديد دخول جوجل (Cloudflare Worker)
 *
 * وظيفته الوحيدة: يخلّي المزامنة مع Google Drive و Calendar شغالة على طول من غير ما الصفحة تسألك تسجّل تاني.
 * - أول مرة تسجّل دخول: الصفحة بتبعتله "كود" من جوجل، وهو بيبدّله بمفتاح (access token) + مفتاح تجديد (refresh token).
 * - مفتاح التجديد بيرجع للصفحة "متشفّر" بمفتاح سري محدش يعرفه غير السيرفر، فحتى لو حد شافه مش هيقدر يستخدمه.
 * - كل ما المفتاح يخلص (كل ساعة)، الصفحة بتطلب واحد جديد من هنا في الخلفية.
 *
 * المتغيرات اللي لازم تتحط في Settings → Variables and Secrets:
 *   GOOGLE_CLIENT_ID      (Text)    الـ Client ID بتاعك
 *   GOOGLE_CLIENT_SECRET  (Secret)  الـ Client Secret (اعمله Reset الأول، وأوعى تحطه في أي مكان تاني)
 *   ENC_KEY               (Secret)  أي كلام عشوائي طويل (40 حرف أو أكتر)
 *   ALLOWED_ORIGINS       (Text)    https://mostafaakram.github.io
 */

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : allowed[0] || '',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: cors });
    const path = new URL(req.url).pathname;
    if (req.method === 'GET' && path === '/') return json({ ok: true, service: 'keep-awake-auth' });
    if (!ok) return json({ error: 'origin_not_allowed' }, 403);
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.ENC_KEY) return json({ error: 'server_not_configured' }, 500);

    let body = {};
    try { body = await req.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }

    try {
      // 1) أول تسجيل: نبدّل الكود بمفاتيح
      if (path === '/exchange') {
        if (!body.code) return json({ error: 'no_code' }, 400);
        const t = await google(env, { grant_type: 'authorization_code', code: body.code, redirect_uri: 'postmessage' });
        if (t.error) return json({ error: t.error, detail: t.error_description }, 400);
        return json({
          access_token: t.access_token, expires_in: t.expires_in, scope: t.scope,
          rt: t.refresh_token ? await encrypt(env.ENC_KEY, t.refresh_token) : null
        });
      }
      // 2) تجديد المفتاح في الخلفية
      if (path === '/refresh') {
        if (!body.rt) return json({ error: 'no_rt' }, 400);
        let rt;
        try { rt = await decrypt(env.ENC_KEY, body.rt); } catch (e) { return json({ error: 'invalid_grant' }, 400); }
        const t = await google(env, { grant_type: 'refresh_token', refresh_token: rt });
        if (t.error) return json({ error: t.error, detail: t.error_description }, 400);
        return json({ access_token: t.access_token, expires_in: t.expires_in, scope: t.scope });
      }
      // 3) تسجيل الخروج: نلغي مفتاح التجديد عند جوجل
      if (path === '/revoke') {
        if (body.rt) {
          try {
            const rt = await decrypt(env.ENC_KEY, body.rt);
            await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: rt }) });
          } catch (e) {}
        }
        return json({ ok: true });
      }
      return json({ error: 'not_found' }, 404);
    } catch (e) {
      return json({ error: 'server_error' }, 500);
    }
  }
};

async function google(env, params) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, ...params })
  });
  return r.json();
}

// تشفير AES-GCM بمفتاح مشتق من ENC_KEY
async function key(secret) {
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function encrypt(secret, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(secret), new TextEncoder().encode(text));
  return b64(iv) + '.' + b64(ct);
}
async function decrypt(secret, blob) {
  const [iv, ct] = blob.split('.');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await key(secret), unb64(ct));
  return new TextDecoder().decode(pt);
}
