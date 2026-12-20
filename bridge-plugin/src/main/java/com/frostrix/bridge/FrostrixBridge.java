package com.frostrix.bridge;

import org.bukkit.Bukkit;
import org.bukkit.configuration.file.FileConfiguration;
import org.bukkit.plugin.java.JavaPlugin;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Отправляет экспорт ajLeaderboards на сайт Frostrix (Cloudflare Worker).
 * Экспорт берётся через во внутренний API плагина (без запуска команды игроком).
 */
public final class FrostrixBridge extends JavaPlugin {

    private FileConfiguration cfg;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        cfg = getConfig();

        int seconds = cfg.getInt("sync.interval-seconds", 300);
        if (seconds < 30) seconds = 30;

        Bukkit.getScheduler().runTaskTimerAsynchronously(this, this::sync, 20L, 20L * seconds);
        getLogger().info("FrostrixBridge включён. Синхронизация раз в " + seconds + " сек.");
    }

    private void sync() {
        try {
            Map<String, Object> export = buildExport();
            if (export == null || export.isEmpty()) return;
            upload(export);
        } catch (Exception e) {
            getLogger().warning("Не удалось синхронизировать топы: " + e.getMessage());
        }
    }

    /** Собираем JSON в формате, который ждёт js/tops-api.js. */
    private Map<String, Object> buildExport() {
        Map<String, Object> root = new LinkedHashMap<>();

        // Имена бордов берём из конфига (кто какие реальные — смотри /ajlb list)
        String kills  = cfg.getString("boards.kills");
        String online = cfg.getString("boards.online");
        String frostix= cfg.getString("boards.frostix");

        root.put(kills,   AjlbAdapter.rows(kills));
        root.put(online,  AjlbAdapter.rows(online));
        root.put(frostix, AjlbAdapter.rows(frostix));

        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("datestamp", System.currentTimeMillis());
        meta.put("version", getDescription().getVersion());
        root.put("meta", meta);
        return root;
    }

    private void upload(Map<String, Object> data) throws Exception {
        String urlStr = cfg.getString("server.url");
        String token = cfg.getString("server.token");
        if (urlStr == null || token == null || token.startsWith("ЗАМЕНИ")) {
            getLogger().warning("Не задан server.url / server.token в config.yml — пропускаю загрузку.");
            return;
        }

        HttpURLConnection con = (HttpURLConnection) new URL(urlStr).openConnection();
        con.setRequestMethod("POST");
        con.setRequestProperty("Authorization", "Bearer " + token);
        con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        con.setDoOutput(true);
        con.setConnectTimeout(10000);
        con.setReadTimeout(10000);

        try (OutputStream os = con.getOutputStream()) {
            os.write(toJson(data).getBytes(StandardCharsets.UTF_8));
        }

        int code = con.getResponseCode();
        if (code >= 200 && code < 300) {
            getLogger().info("Топы отправлены на Frostrix API (" + code + ")");
        } else {
            getLogger().warning("Ответ API: HTTP " + code);
        }
        con.disconnect();
    }

    /** Минимальный JSON-сериализатор, чтобы не тащить зависимости. */
    @SuppressWarnings("unchecked")
    private String toJson(Object o) {
        if (o == null) return "null";
        if (o instanceof Number || o instanceof Boolean) return String.valueOf(o);
        if (o instanceof String) return quote((String) o);
        if (o instanceof Map) {
            StringBuilder sb = new StringBuilder("{");
            boolean first = true;
            for (Map.Entry<?, ?> e : ((Map<?, ?>) o).entrySet()) {
                if (!first) sb.append(',');
                first = false;
                sb.append(quote(String.valueOf(e.getKey()))).append(':').append(toJson(e.getValue()));
            }
            return sb.append('}').toString();
        }
        if (o instanceof Iterable) {
            StringBuilder sb = new StringBuilder("[");
            boolean first = true;
            for (Object item : (Iterable<Object>) o) {
                if (!first) sb.append(',');
                first = false;
                sb.append(toJson(item));
            }
            return sb.append(']').toString();
        }
        return quote(String.valueOf(o));
    }

    private String quote(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
                    else sb.append(c);
            }
        }
        return sb.append('"').toString();
    }
}
