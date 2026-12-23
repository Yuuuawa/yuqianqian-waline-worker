import { createWalineWorker } from '@waline/worker';

const waline = createWalineWorker();

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors } });

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function sha256(s: string) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
async function sign(payload: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(payload)));
}
async function makeToken(username: string, secret: string) {
  const payload = username + '.' + (Date.now() + 30 * 24 * 3600 * 1000);
  return btoa(payload) + '.' + (await sign(payload, secret));
}
async function checkToken(req: Request, secret: string) {
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace('Bearer ', '');
  const [b64, sig] = token.split('.');
  if (!b64 || !sig) return null;
  let payload: string;
  try { payload = atob(b64); } catch { return null; }
  if ((await sign(payload, secret)) !== sig) return null;
  const [username, exp] = payload.split('.');
  if (!username || Number(exp) < Date.now()) return null;
  return username;
}

async function blog(req: Request, env: any) {
  const url = new URL(req.url);
  const path = url.pathname;
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const secret = env.JWT_TOKEN || 'yuqianqian-blog';

  if (path === '/blog/posts' && req.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT id,title,content,created_at FROM blog_posts ORDER BY id DESC').all();
    return json({ posts: results });
  }
  if (path === '/blog/status' && req.method === 'GET') {
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM blog_users').first();
    return json({ hasAdmin: (row?.n ?? 0) > 0 });
  }
  if (path === '/blog/register' && req.method === 'POST') {
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM blog_users').first();
    if ((row?.n ?? 0) > 0) return json({ error: '管理员已注册，请直接登录' }, 403);
    const { username, password } = await req.json() as any;
    if (!username || !password || password.length < 6) return json({ error: '用户名必填，密码至少6位' }, 400);
    const salt = crypto.randomUUID();
    const hash = await sha256(salt + password);
    await env.DB.prepare('INSERT INTO blog_users (username,password_hash,salt,created_at) VALUES (?,?,?,?)')
      .bind(username, hash, salt, new Date().toISOString()).run();
    return json({ token: await makeToken(username, secret), username });
  }
  if (path === '/blog/login' && req.method === 'POST') {
    const { username, password } = await req.json() as any;
    const user = await env.DB.prepare('SELECT * FROM blog_users WHERE username=?').bind(username).first();
    if (!user) return json({ error: '用户名或密码不对' }, 401);
    if ((await sha256(user.salt + password)) !== user.password_hash) return json({ error: '用户名或密码不对' }, 401);
    return json({ token: await makeToken(username, secret), username });
  }
  if (path === '/blog/publish' && req.method === 'POST') {
    const username = await checkToken(req, secret);
    if (!username) return json({ error: '请先登录' }, 401);
    const { title, content } = await req.json() as any;
    if (!title?.trim() || !content?.trim()) return json({ error: '标题和正文都要写' }, 400);
    await env.DB.prepare('INSERT INTO blog_posts (title,content,created_at) VALUES (?,?,?)')
      .bind(title.trim(), content.trim(), new Date().toISOString()).run();
    return json({ ok: true });
  }
  if (path === '/blog/delete' && req.method === 'POST') {
    const username = await checkToken(req, secret);
    if (!username) return json({ error: '请先登录' }, 401);
    const { id } = await req.json() as any;
    await env.DB.prepare('DELETE FROM blog_posts WHERE id=?').bind(id).run();
    return json({ ok: true });
  }
  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(req: Request, env: any, ctx: any) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/blog/')) return blog(req, env);
    return waline.fetch(req, env, ctx);
  },
};
