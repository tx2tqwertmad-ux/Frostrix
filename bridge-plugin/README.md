#这个小 плагин: ajLeaderboards -> Frostrix API

Зачем: `ajLeaderboards` умеет экспортировать топы (`/ajlb export` / `viewer`),
но не умеет сам слать их по расписанию на твой сайт. Этот плагин раз в N секунд
читает экспорт и отправляет его POST-запросом на `/api/tops` твоего Worker.

## Установка

1. Скопируй папку `frostrix-bridge` в `/plugins/` сервера.
2. В `plugins/frostrix-bridge/config.yml` укажи:

```yaml
server:
  url: "https://frostrix.shinomontazh-tula.workers.dev/api/tops"
  token: "ТВОЙ_ТОКЕН_ИЗ_WRANGLER_SECRET"

sync:
  interval-seconds: 300   # раз в 5 минут

boards:
  kills: "kills"          # ← реальное имя борда из ajLeaderboards
  online: "playtime"
  frostix: "coins"
```

3. Перезапусти сервер. В логах должно быть:
   `[FrostrixBridge] Uploaded tops to Frostrix API`.

## Где взять имена бордов

Открой `/plugins/ajLeaderboards/config.yml` — секция `boards` (или выполни
`/ajlb list`). Пример:

```yaml
boards:
  kills:
    placeholder: "%player_kills%"
  playtime:
    placeholder: "%statistic_time_played%"
  coins:
    placeholder: "%vault_eco_balance%"
```

Имена слева (`kills`, `playtime`, `coins`) и есть то, что надо написать в
`bridge` и в `js/tops-api.js` (поле `boardMap`).

## Альтернатива без плагина

Можно поставить cron на VPS/компе и раз в 5 минут выполнять:

```bash
curl -X POST https://frostrix.shinomontazh-tula.workers.dev/api/tops \
  -H "Authorization: Bearer ТВОЙ_ТОКЕН" \
  -H "Content-Type: application/json" \
  --data-binary @/path/to/plugins/ajLeaderboards/exports/latest.json
```

Но файл всё равно надо получить через `/ajlb export <file>` — поэтому плагин удобнее.
