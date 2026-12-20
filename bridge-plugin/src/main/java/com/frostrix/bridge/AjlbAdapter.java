package com.frostrix.bridge;

import java.lang.reflect.Method;
import java.util.*;

/** Обращается к ajLeaderboards через reflection, чтобы не добавлять зависимость. */
final class AjlbAdapter {

    private AjlbAdapter() {}

    /**
     * Пытаемся получить список строк топа в формате Map(name, value).
     * Поддерживает несколько версий ajLeaderboards — если не получается,
     * возвращаем пустой список и сайт покажет демо-данные.
     */
    static List<Map<String, Object>> rows(String board) {
        List<Map<String, Object>> result = new ArrayList<>();
        if (board == null || board.isEmpty()) return result;

        try {
            Object plugin = org.bukkit.Bukkit.getPluginManager().getPlugin("ajLeaderboards");
            if (plugin == null) return result;

            Object cache = invoke(plugin, "getCache");
            if (cache == null) return result;

            Object rows = invoke(cache, "getRows", board);
            if (!(rows instanceof Collection)) return result;

            for (Object row : (Collection<?>) rows) {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("name", firstString(row, "namecache", "displayname", "name", "getName"));
                m.put("value", firstNumber(row, "value", "getValue"));
                if (m.get("name") != null && m.get("value") != null) result.add(m);
                if (result.size() >= 10) break;
            }
            result.sort((a, b) -> Double.compare(
                    ((Number) b.get("value")).doubleValue(),
                    ((Number) a.get("value")).doubleValue()));
        } catch (Exception ignored) {
            // Совместимость с разными версиями — тихо пропускаем
        }
        return result;
    }

    private static Object invoke(Object target, String name, Object... args) {
        try {
            Class<?>[] types = new Class<?>[args.length];
            for (int i = 0; i < args.length; i++) types[i] = args[i].getClass();
            Method m = target.getClass().getMethod(name, types);
            m.setAccessible(true);
            return m.invoke(target, args);
        } catch (Exception e) {
            return null;
        }
    }

    private static String firstString(Object bean, String... names) {
        for (String n : names) {
            Object v = read(bean, n);
            if (v != null) return String.valueOf(v);
        }
        return null;
    }

    private static Number firstNumber(Object bean, String... names) {
        for (String n : names) {
            Object v = read(bean, n);
            if (v instanceof Number) return (Number) v;
            if (v != null) {
                try { return Double.parseDouble(String.valueOf(v)); } catch (Exception ignored) {}
            }
        }
        return null;
    }

    private static Object read(Object bean, String name) {
        try {
            String cap = Character.toUpperCase(name.charAt(0)) + name.substring(1);
            for (String m : new String[]{"get" + cap, name}) {
                try {
                    Method method = bean.getClass().getMethod(m);
                    method.setAccessible(true);
                    return method.invoke(bean);
                } catch (NoSuchMethodException ignored) {}
            }
            java.lang.reflect.Field f = bean.getClass().getDeclaredField(name);
            f.setAccessible(true);
            return f.get(bean);
        } catch (Exception e) {
            return null;
        }
    }
}
