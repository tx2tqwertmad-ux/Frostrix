/* ============================================================
   FROSTRIX CLOUDFLARE WORKER
   Статический сайт + API для живых топов с ajLeaderboards.

   Маршруты:
   - GET  /api/tops   -> возвращает свежий JSON топов
   - POST /api/tops   -> сервер Minecraft (/ajlb viewer) заливает сюда данные
   - GET  /api/status -> диагностика (есть ли данные и когда обновлены)
   - всё остальное    -> раздаём файлы сайта (index.html, css, js и т.д.)
   ============================================================ */

// Токен задаётся через: npx wrangler secret put API_TOKEN
// (для локального теста можно legacy-значение ниже, но в проде используй secret)
const API_TOKEN_FALLBACK = '';
const KV_NAME = 'FROSTRIX_TOPS';                 // ← имя KV namespace, привязанного к воркеру

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    try {
      if (url.pathname === '/api/tops') {
        if (request.method === 'GET')  return handleGet(env);
        if (request.method === 'POST') return await handlePost(request, env);
        return json({ error: 'Method not allowed' }, 405);
      }
      if (url.pathname === '/api/status') return handleStatus(env);
    } catch (e) {
      return json({ error: e.message || 'Internal error' }, 500);
    }

    return await serveStatic(request, env);
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    }
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

/** Отдаём статические файлы сайта из Worker Assets. */
async function serveStatic(request, env) {
  const res = await env.ASSETS.fetch(request);
  if (res.status === 404 && !new URL(request.url).pathname.includes('.')) {
    // SPA-подобный фолбэк на главную
    return env.ASSETS.fetch(new Request(new URL('/', request.url), request));
  }
  return res;
}

function getKV(env) {
  const kv = env[KV_NAME];
  if (!kv) throw new Error(`KV "${KV_NAME}" не привязан к Worker`);
  return kv;
}

async function handleGet(env) {
  const kv = getKV(env);
  const raw = await kv.get('latest', 'text');
  if (!raw) return json({ error: 'Данных ещё нет. Сначала выполни /ajlb viewer на сервере.' }, 404);

  const data = JSON.parse(raw);
  return json(data);
}

async function handlePost(request, env) {
  const expected = env.API_TOKEN || API_TOKEN_FALLBACK;
  if (!expected || request.headers.get('Authorization') !== `Bearer ${expected}`) {
    return json({ error: 'Unauthorized' }, 401);
  }

  const text = await request.text();
  let data;
  try { data = JSON.parse(text); }
  catch (e) { return json({ error: 'Invalid JSON' }, 400); }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return json({ error: 'Expected JSON object' }, 400);
  }

  // Гарантируем meta с временем обновления
  data.meta = data.meta && typeof data.meta === 'object' ? data.meta : {};
  data.meta.datestamp = Date.now();

  const kv = getKV(env);
  await kv.put('latest', JSON.stringify(data));
  return json({ ok: true, savedAt: data.meta.datestamp });
}

async function handleStatus(env) {
  const kv = getKV(env);
  const raw = await kv.get('latest', 'text');
  const data = raw ? JSON.parse(raw) : null;
  return json({
    ok: true,
    hasData: !!data,
    updatedAt: data?.meta?.datestamp || null,
    boards: data ? Object.keys(data).filter(k => k !== 'meta') : []
  });
}
