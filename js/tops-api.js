/* ============================================================
   FROSTRIX — загрузка реальных топов с API (ajLeaderboards)
   Fallback: если API недоступно, показываем демо-данные из TOPS.
   ============================================================ */
const TopsAPI = {
  // Один и тот же домен: сайт и API лежат на Cloudflare Workers
  endpoint: 'https://frostrix.shinomontazh-tula.workers.dev/api/tops',

  // Какой board из ajLeaderboards соответствует какому блоку на сайте.
  // ВАЖНО: поменяй строки ниже на реальные имена из /plugins/ajLeaderboards/config.yml
  boardMap: {
    kills:  'statistic_player_kills',
    online: 'statistic_hours_played',
    frostix:'vaut_eco_balance'
  },

  cacheKey: 'frx_tops_cache_v1',
  ttlMs: 5 * 60 * 1000, // 5 минут

  _cache: null,

  /**
   * Привести "сырой" экспорт ajLeaderboards к формату TOPS.
   * Ожидаемый формат (из /ajlb export):
   * { "boardName": [ {"id": "<uuid>", "value": 123, "namecache": "Nick", ...}, ... ], "meta": {...} }
   */
  normalize(raw) {
    if (!raw || typeof raw !== 'object') return null;

    // Если имя борда в API отличается от boardMap — находим его по смыслу имени.
    const pickBoard = (boardId) => {
      const configured = this.boardMap[boardId];
      if (configured && Array.isArray(raw[configured]) && raw[configured].length) return configured;

      const patterns = {
        kills:   /kill|убий|убив/i,
        online:  /playtime|hours|time|online|врем/i,
        frostix: /balance|coins|money|eco|монет/i
      };
      const keys = Object.keys(raw).filter(k =>
        k !== 'meta' && Array.isArray(raw[k]) && raw[k].length);
      const found = keys.find(k => patterns[boardId] && patterns[boardId].test(k));
      return found || configured;
    };

    const mk = (boardId, meta) => {
      const boardName = pickBoard(boardId);
      const list = Array.isArray(raw[boardName]) ? raw[boardName] : [];
      const src = TOPS.find(t => t.id === boardId) || TOPS[0];
      const reward = (src.rows[0] && src.rows[0][2]) || 'Награда не предусмотрена';

      const liveRows = list
        .map(r => ({
          // ex-style результат может приходить как "name=...&uuid=..." — берём ник оттуда
          name: String(this.nameFromExtras(r.extra || r.extras) || r.name || r.namecache || r.displaynamecache || r.uuid || r.id || 'Игрок')
            .replace(/§[0-9a-fk-orx]/gi, '').trim(),
          value: Number(r.value ?? 0),
          reward
        }))
        .filter(r => r.name && isFinite(r.value))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10)
        .map(r => [r.name, r.value, r.reward]);

      // Если по этому борду данных нет — показываем демо, но не ломаем карусель
      const rows = liveRows.length ? liveRows : (src.rows || []).slice(0, 10);

      return {
        id: src.id,
        icon: src.icon,
        title: src.title,
        sub: src.sub,
        unit: src.unit,
        head: true,
        note: src.note,
        rows,
        updatedAt: meta?.datestamp || null,
        live: liveRows.length > 0
      };
    };

    const meta = raw.meta || null;
    return ['kills', 'online', 'frostix'].map(id => mk(id, meta));
  },

  nameFromExtras(extra) {
    if (!extra) return null;
    if (typeof extra === 'string') {
      const m = extra.match(/(?:^|&)name=([^&]+)/i);
      if (m) return decodeURIComponent(m[1].replace(/\+/g, ' '));
    }
    if (Array.isArray(extra)) {
      const n = extra.find(x => /name/i.test(String(x?.key || x?.placeholder || '')));
      if (n) return String(n.value ?? n.val ?? '').replace(/&amp;/g, '&') || null;
    }
    if (typeof extra === 'object') {
      const v = extra.name || extra.namecache || extra['%player_name%'];
      if (v) return String(v).replace(/&amp;/g, '&');
    }
    return null;
  },

  readCache() {
    try {
      const cached = JSON.parse(localStorage.getItem(this.cacheKey) || 'null');
      if (cached && cached.at && Date.now() - cached.at < this.ttlMs && cached.tops) {
        return cached.tops;
      }
    } catch (e) { /* ignore */ }
    return null;
  },

  writeCache(tops) {
    try { localStorage.setItem(this.cacheKey, JSON.stringify({ at: Date.now(), tops })); }
    catch (e) { /* ignore */ }
  },

  /** Всегда возвращает массив топов (живой или запасной). */
  async load() {
    const cached = this.readCache();
    if (cached) { this._cache = cached; return cached; }

    try {
      const res = await fetch(this.endpoint, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.json();
      const tops = this.normalize(raw);
      if (tops) { this._cache = tops; this.writeCache(tops); return tops; }
      throw new Error('Некорректный ответ API');
    } catch (e) {
      console.warn('[TopsAPI] Не удалось загрузить живые топы, показываем демо:', e.message);
      return this._cache || TOPS.map(t => ({ ...t, live: false }));
    }
  }
};
