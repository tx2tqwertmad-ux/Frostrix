FROSTRIX — версия с живымитопами с Minecraft-сервера
===================================================

ПОЛНАЯ ИНСТРУКЦИЯ: открой файл ИНСТРУКЦИЯ.md в этой папке.

Коротко:
1. Смотришь реальные имена бордов в /plugins/ajLeaderboards/config.yml.
2. Правишь boardMap в public/js/tops-api.js и boards в bridge-plugin/config.yml.
3. На Cloudflare: npx wrangler kv namespace create FROSTRIX_TOPS -> id в wrangler.toml.
4. npx wrangler secret put API_TOKEN -> запомни токен.
5. npx wrangler deploy -> сайт + API /api/tops залиты на твой домен.
6. Ставишь мост (bridge-plugin) на сервер — он раз в 5 мин шлёт топы на сайт.
7. Открываешь сайт -> вкладка «Топы» — реальные игроки с сервера.

Если API недоступно — показываются старые демо-топы (сайт не ломается).
Тест API: /test-api.html на сайте или /api/status.

Старый демо-форум (localStorage) остался без изменений внутри public/js/.
