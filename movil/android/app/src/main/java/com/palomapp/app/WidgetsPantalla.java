package com.palomapp.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/*
 9/12/2026 · Los 5 widgets nuevos de la pantalla de inicio: En qué gastas, Inversiones, Últimos movimientos, Juntos y Tu semana.
 Solo leen la «foto» que deja la app (PalomaWidgetsPlugin.guardar → preferencia "foto"; misma forma que widgetFoto() en app.js y
 que WidgetFoto en WidgetDatos.swift: si cambias uno, cambia los otros). Con «Ocultar cifras» la app ya manda «•••».
 Tamaño: se mira el alto y el ancho que tiene cada widget (redimensionables) y se enseña más o menos.
 Los gráficos (anillo, línea, semana) se dibujan en una imagen: Android no deja dibujar dentro de un widget.
 Inversiones: tocar la cifra cambia % ↔ € y tocar la tarjetita cambia el periodo (se guarda aquí, sin abrir la app).
*/
public final class WidgetsPantalla {
    private WidgetsPantalla() {}

    static final int TEXTO = 0xFFFFFFFF, SUAVE = 0xFFB4B4C4, ACENTO = 0xFFFFC93C, POSITIVO = 0xFF4ADE80, NEGATIVO = 0xFFFF8A8A, PISTA = 0xFF2C2C38;
    static final String[] PERIODOS = { "1s", "1m", "6m", "1a" };
    static final String ACCION_PER = "es.palomapp.finanzas.WIDGET_INV_PERIODO", ACCION_MODO = "es.palomapp.finanzas.WIDGET_INV_MODO";

    /** Base de los 5: pinta al añadirlos, al cambiarles el tamaño y cuando la app guarda. */
    public abstract static class Base extends AppWidgetProvider {
        abstract String tipo();
        @Override public void onUpdate(Context ctx, AppWidgetManager am, int[] ids) { for (int id : ids) pintar(ctx, am, id, tipo(), getClass()); }
        @Override public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager am, int id, Bundle o) { pintar(ctx, am, id, tipo(), getClass()); }
    }

    static Class<?>[] CLASES = { WidgetGastos.class, WidgetInv.class, WidgetUltimos.class, WidgetJuntos.class, WidgetSemana.class };
    static String[] TIPOS = { "gastos", "inv", "ultimos", "juntos", "semana" };

    /** Repinta todos los widgets nuevos que haya puestos (lo llama la app al guardar la foto). */
    public static void pintarTodos(Context ctx) {
        AppWidgetManager am = AppWidgetManager.getInstance(ctx);
        for (int k = 0; k < CLASES.length; k++) {
            int[] ids = am.getAppWidgetIds(new ComponentName(ctx, CLASES[k]));
            if (ids == null) continue;
            for (int id : ids) { try { pintar(ctx, am, id, TIPOS[k], CLASES[k]); } catch (Exception e) { /* que un widget no tumbe a los demás */ } }
        }
    }

    static SharedPreferences prefs(Context ctx) { return ctx.getSharedPreferences(WidgetQueda.PREFS, Context.MODE_PRIVATE); }

    static JSONObject foto(Context ctx) {
        SharedPreferences p = prefs(ctx);
        if (!p.getBoolean("sesion", false)) return null;
        try { return new JSONObject(p.getString("foto", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    /** El periodo de Inversiones que toca después de `actual` (Semana → Mes → 6 meses → Año → Semana). */
    static String siguientePeriodo(String actual) {
        int i = 1;
        for (int k = 0; k < PERIODOS.length; k++) if (PERIODOS[k].equals(actual)) i = k;
        return PERIODOS[(i + 1) % PERIODOS.length];
    }

    /** Lo que pide el toque en el widget de Inversiones. */
    static void alRecibir(Context ctx, Intent i) {
        if (i == null || i.getAction() == null) return;
        SharedPreferences p = prefs(ctx);
        if (ACCION_PER.equals(i.getAction())) p.edit().putString("invPer", siguientePeriodo(p.getString("invPer", "1m"))).apply();
        else if (ACCION_MODO.equals(i.getAction())) p.edit().putString("invModo", "eur".equals(p.getString("invModo", "pct")) ? "pct" : "eur").apply();
        else return;
        AppWidgetManager am = AppWidgetManager.getInstance(ctx);
        int[] ids = am.getAppWidgetIds(new ComponentName(ctx, WidgetInv.class));
        if (ids != null) for (int id : ids) pintar(ctx, am, id, "inv", WidgetInv.class);
    }

    static PendingIntent difundir(Context ctx, String accion, int codigo) {
        Intent i = new Intent(ctx, WidgetInv.class).setAction(accion);
        return PendingIntent.getBroadcast(ctx, codigo, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static int color(String s, int def) { try { return s != null && s.length() == 7 && s.charAt(0) == '#' ? (0xFF000000 | Integer.parseInt(s.substring(1), 16)) : def; } catch (Exception e) { return def; } }
    static String txt(JSONObject o, String k) { return o == null ? "" : o.optString(k, ""); }

    static void pintar(Context ctx, AppWidgetManager am, int id, String tipo, Class<?> clase) {
        Bundle op = am.getAppWidgetOptions(id);
        int ancho = op == null ? 180 : Math.max(op.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180), 110);
        int alto = op == null ? 180 : Math.max(op.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 180), 110);
        float dens = ctx.getResources().getDisplayMetrics().density;
        RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_p);
        for (int v : new int[] { R.id.wp_cifra_fila, R.id.wp_chip, R.id.wp_h, R.id.wp_v, R.id.wp_img, R.id.wp_vacio }) rv.setViewVisibility(v, View.GONE);
        rv.removeAllViews(R.id.wp_lista); rv.removeAllViews(R.id.wp_lista_h);
        rv.setTextViewText(R.id.wp_dcha, "");
        JSONObject f = foto(ctx);
        int codigo = 7400 + java.util.Arrays.asList(TIPOS).indexOf(tipo);
        rv.setOnClickPendingIntent(R.id.wp_raiz, WidgetQueda.abrir(ctx, tipo, codigo));
        Talla t = new Talla(ancho, alto, dens);
        try {
            if (f == null) vacio(rv, titulo(tipo), "Abre PalomApp");
            else if ("gastos".equals(tipo)) gastos(ctx, rv, f.optJSONObject("gastos"), t);
            else if ("inv".equals(tipo)) inv(ctx, rv, f.optJSONObject("inv"), t);
            else if ("ultimos".equals(tipo)) ultimos(ctx, rv, f.optJSONArray("ultimos"), t);
            else if ("juntos".equals(tipo)) juntos(ctx, rv, f.optJSONObject("juntos"), t);
            else if ("semana".equals(tipo)) semana(ctx, rv, f.optJSONObject("semana"), t);
        } catch (Exception e) { vacio(rv, titulo(tipo), "Abre PalomApp"); }
        am.updateAppWidget(id, rv);
    }

    static String titulo(String tipo) {
        switch (tipo) { case "gastos": return "En qué gastas"; case "inv": return "Inversiones"; case "ultimos": return "Últimos movimientos"; case "juntos": return "Juntos"; default: return "Tu semana"; }
    }

    /** Tamaño en dp y cómo de grande es (pequeño: 2×2; grande: alto de 4 filas o más) */
    static final class Talla {
        final int w, h; final float d;
        Talla(int w, int h, float d) { this.w = w; this.h = h; this.d = d; }
        boolean pequeno() { return w < 200 || h < 150; }
        boolean grande() { return h >= 280 && w >= 200; }
        int filasLista() { return Math.max(1, (h - 70) / 34); }
        int px(float dp) { return Math.max(1, Math.round(dp * d)); }
    }

    static void vacio(RemoteViews rv, String titulo, String texto) {
        rv.setTextViewText(R.id.wp_titulo, titulo);
        rv.setTextViewText(R.id.wp_vacio, texto);
        rv.setViewVisibility(R.id.wp_vacio, View.VISIBLE);
    }

    static RemoteViews fila(Context ctx, Bitmap ic, String t, String s, String v, int colorV) {
        RemoteViews f = new RemoteViews(ctx.getPackageName(), R.layout.widget_p_fila);
        if (ic != null) f.setImageViewBitmap(R.id.wf_ic, ic); else f.setViewVisibility(R.id.wf_ic, View.GONE);
        f.setTextViewText(R.id.wf_t, t);
        if (s != null && !s.isEmpty()) { f.setViewVisibility(R.id.wf_s, View.VISIBLE); f.setTextViewText(R.id.wf_s, s); }
        f.setTextViewText(R.id.wf_v, v == null ? "" : v);
        f.setTextColor(R.id.wf_v, colorV);
        return f;
    }

    // ---- dibujos ----
    static Bitmap punto(Talla t, int c, float dp) {
        int n = t.px(dp); Bitmap b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888); Canvas cv = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setColor(c); float r = n * 0.3f; cv.drawCircle(n / 2f, n / 2f, r, p); return b;
    }
    static Bitmap cara(Talla t, int c, String ini, float dp) {
        int n = t.px(dp); Bitmap b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888); Canvas cv = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setColor(c); cv.drawCircle(n / 2f, n / 2f, n / 2f, p);
        p.setColor(Color.WHITE); p.setTextSize(n * 0.42f); p.setTypeface(Typeface.DEFAULT_BOLD); p.setTextAlign(Paint.Align.CENTER);
        cv.drawText(ini == null ? "?" : ini, n / 2f, n / 2f - (p.descent() + p.ascent()) / 2, p); return b;
    }
    static Bitmap anillo(Talla t, JSONArray cats, String centro, float dp) {
        int n = t.px(dp); Bitmap b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888); Canvas cv = new Canvas(b);
        float g = n * 0.12f; RectF r = new RectF(g / 2, g / 2, n - g / 2, n - g / 2);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(g);
        p.setColor(PISTA); cv.drawArc(r, 0, 360, false, p);
        float ini = -90;
        for (int i = 0; cats != null && i < cats.length(); i++) {
            JSONObject c = cats.optJSONObject(i); if (c == null) continue;
            float barrido = (float) (c.optDouble("p", 0) * 360);
            p.setColor(color(c.optString("c"), SUAVE)); cv.drawArc(r, ini, Math.max(0, barrido - 2.5f), false, p); ini += barrido;
        }
        if (centro != null && !centro.isEmpty()) {
            Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG); tp.setColor(TEXTO); tp.setTypeface(Typeface.DEFAULT_BOLD); tp.setTextAlign(Paint.Align.CENTER);
            float tam = n * 0.16f; tp.setTextSize(tam); float max = n - g * 2.6f;
            while (tp.measureText(centro) > max && tam > 8) { tam -= 1; tp.setTextSize(tam); }
            cv.drawText(centro, n / 2f, n / 2f - (tp.descent() + tp.ascent()) / 2, tp);
        }
        return b;
    }
    static Bitmap linea(Talla t, JSONArray pts, double cero, int c, float wdp, float hdp) {
        int w = t.px(wdp), h = t.px(hdp); Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); Canvas cv = new Canvas(b);
        int n = pts == null ? 0 : pts.length(); if (n < 2) return b;
        float m = t.px(3), H = h - 2 * m, W = w - 2 * m;
        Paint z = new Paint(Paint.ANTI_ALIAS_FLAG); z.setColor(PISTA); z.setStrokeWidth(t.px(1)); z.setPathEffect(new DashPathEffect(new float[] { t.px(3), t.px(4) }, 0));
        float yc = m + H * (float) (1 - Math.max(0, Math.min(1, cero))); cv.drawLine(m, yc, w - m, yc, z);
        Path ln = new Path(); float px = m, py = m + H * (float) (1 - pts.optDouble(0, 0)); ln.moveTo(px, py);
        for (int i = 1; i < n; i++) {
            float x = m + W * i / (n - 1f), y = m + H * (float) (1 - Math.max(0, Math.min(1, pts.optDouble(i, 0))));
            ln.quadTo(px, py, (px + x) / 2, (py + y) / 2); px = x; py = y;
        }
        ln.lineTo(px, py);
        Path ar = new Path(ln); ar.lineTo(w - m, h); ar.lineTo(m, h); ar.close();
        Paint fp = new Paint(Paint.ANTI_ALIAS_FLAG); fp.setColor((c & 0x00FFFFFF) | 0x26000000); cv.drawPath(ar, fp);
        Paint lp = new Paint(Paint.ANTI_ALIAS_FLAG); lp.setStyle(Paint.Style.STROKE); lp.setColor(c); lp.setStrokeWidth(t.px(2.4f)); lp.setStrokeCap(Paint.Cap.ROUND); lp.setStrokeJoin(Paint.Join.ROUND);
        cv.drawPath(ln, lp);
        return b;
    }
    static Bitmap semanaDias(Talla t, JSONArray dias, float wdp) {
        int w = t.px(wdp), h = t.px(46); Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); Canvas cv = new Canvas(b);
        int n = dias == null ? 0 : dias.length(); if (n == 0) return b;
        float cw = w / (float) n; Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setTextAlign(Paint.Align.CENTER);
        for (int i = 0; i < n; i++) {
            JSONObject d = dias.optJSONObject(i); if (d == null) continue; float cx = cw * i + cw / 2; boolean hoy = d.optBoolean("hoy");
            if (hoy) { Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG); bg.setColor((ACENTO & 0x00FFFFFF) | 0x2E000000); cv.drawRoundRect(new RectF(cw * i + t.px(1), 0, cw * (i + 1) - t.px(1), h), t.px(9), t.px(9), bg); }
            p.setTypeface(Typeface.DEFAULT_BOLD); p.setTextSize(t.px(10)); p.setColor(hoy ? ACENTO : SUAVE); cv.drawText(d.optString("l"), cx, t.px(13), p);
            p.setTextSize(t.px(15)); p.setColor(hoy ? ACENTO : d.optBoolean("pasado") ? SUAVE : TEXTO); cv.drawText(String.valueOf(d.optInt("d")), cx, t.px(31), p);
            JSONArray cs = d.optJSONArray("c"); int k = cs == null ? 0 : Math.min(3, cs.length()); float r = t.px(2), sep = t.px(6), x0 = cx - (k - 1) * sep / 2;
            Paint dp = new Paint(Paint.ANTI_ALIAS_FLAG);
            for (int j = 0; j < k; j++) { dp.setColor(color(cs.optString(j), SUAVE)); cv.drawCircle(x0 + j * sep, t.px(40), r, dp); }
        }
        return b;
    }

    // ---- cada widget ----
    static void gastos(Context ctx, RemoteViews rv, JSONObject g, Talla t) {
        JSONArray cats = g == null ? null : g.optJSONArray("cats");
        rv.setTextViewText(R.id.wp_titulo, t.pequeno() ? txt(g, "mes") : "En qué gastas");
        if (cats == null || cats.length() == 0) { vacio(rv, "En qué gastas", "Aún no hay gastos este mes."); return; }
        if (!t.pequeno()) rv.setTextViewText(R.id.wp_dcha, txt(g, "mes"));
        if (t.pequeno()) {
            rv.setViewVisibility(R.id.wp_v, View.VISIBLE); rv.setViewVisibility(R.id.wp_img, View.VISIBLE);
            rv.setImageViewBitmap(R.id.wp_img, anillo(t, cats, txt(g, "total"), Math.min(t.w, t.h) - 50));
        } else if (!t.grande()) {
            rv.setViewVisibility(R.id.wp_h, View.VISIBLE);
            rv.setImageViewBitmap(R.id.wp_img_h, anillo(t, cats, txt(g, "total"), Math.min(110, t.h - 40)));
            for (int i = 0; i < Math.min(4, cats.length()); i++) { JSONObject c = cats.optJSONObject(i); rv.addView(R.id.wp_lista_h, fila(ctx, punto(t, color(c.optString("c"), SUAVE), 14), c.optString("n"), null, c.optString("v"), TEXTO)); }
        } else {
            rv.setViewVisibility(R.id.wp_v, View.VISIBLE); rv.setViewVisibility(R.id.wp_img, View.VISIBLE);
            rv.setImageViewBitmap(R.id.wp_img, anillo(t, cats, txt(g, "total"), Math.min(150, t.w - 40)));
            for (int i = 0; i < Math.min(6, cats.length()); i++) { JSONObject c = cats.optJSONObject(i); rv.addView(R.id.wp_lista, fila(ctx, punto(t, color(c.optString("c"), SUAVE), 14), c.optString("n"), null, c.optString("v"), TEXTO)); }
        }
        rv.setContentDescription(R.id.wp_raiz, "En qué gastas: " + txt(g, "total"));
    }

    static void inv(Context ctx, RemoteViews rv, JSONObject inv, Talla t) {
        rv.setTextViewText(R.id.wp_titulo, "Inversiones");
        JSONObject tabla = inv == null ? null : inv.optJSONObject("per");
        SharedPreferences p = prefs(ctx);
        String clave = p.getString("invPer", "1m"); boolean eur = "eur".equals(p.getString("invModo", "pct"));
        if (tabla == null || tabla.length() == 0) { vacio(rv, "Inversiones", "Abre PalomApp para cargar los precios."); return; }
        if (!tabla.has(clave)) for (String k : PERIODOS) if (tabla.has(k)) { clave = k; break; }
        JSONObject per = tabla.optJSONObject(clave); if (per == null) { vacio(rv, "Inversiones", "Abre PalomApp"); return; }
        boolean bien = eur ? per.optBoolean("bienEur", true) : per.optBoolean("bienPct", true);
        int c = bien ? POSITIVO : NEGATIVO;
        if (t.grande()) rv.setTextViewText(R.id.wp_dcha, txt(inv, "valor"));
        rv.setViewVisibility(R.id.wp_cifra_fila, View.VISIBLE); rv.setViewVisibility(R.id.wp_chip, View.VISIBLE);
        rv.setTextViewText(R.id.wp_cifra, eur ? per.optString("eur") : per.optString("pct")); rv.setTextColor(R.id.wp_cifra, c);
        rv.setTextViewText(R.id.wp_chip, per.optString("l"));
        rv.setOnClickPendingIntent(R.id.wp_cifra, difundir(ctx, ACCION_MODO, 7451));
        rv.setOnClickPendingIntent(R.id.wp_chip, difundir(ctx, ACCION_PER, 7452));
        rv.setViewVisibility(R.id.wp_v, View.VISIBLE); rv.setViewVisibility(R.id.wp_img, View.VISIBLE);
        rv.setImageViewBitmap(R.id.wp_img, linea(t, per.optJSONArray("pts"), per.optDouble("cero", 0), c, t.w - 28, Math.max(40, t.h - 90)));
        rv.setContentDescription(R.id.wp_raiz, "Inversiones, " + per.optString("l") + ": " + (eur ? per.optString("eur") : per.optString("pct")));
    }

    static void ultimos(Context ctx, RemoteViews rv, JSONArray l, Talla t) {
        rv.setTextViewText(R.id.wp_titulo, t.pequeno() ? "Lo último" : "Últimos movimientos");
        if (l == null || l.length() == 0) { vacio(rv, "Últimos movimientos", "Aún no has apuntado nada."); return; }
        rv.setViewVisibility(R.id.wp_v, View.VISIBLE);
        int n = Math.min(l.length(), Math.min(7, t.filasLista()));
        for (int i = 0; i < n; i++) {
            JSONObject m = l.optJSONObject(i); if (m == null) continue;
            rv.addView(R.id.wp_lista, fila(ctx, punto(t, color(m.optString("c"), SUAVE), 22), m.optString("d"), t.pequeno() ? m.optString("f") : m.optString("f") + " · " + m.optString("cat"),
                m.optString("imp"), m.optBoolean("ing") ? POSITIVO : TEXTO));
        }
    }

    static void juntos(Context ctx, RemoteViews rv, JSONObject j, Talla t) {
        rv.setTextViewText(R.id.wp_titulo, "Juntos");
        if (j == null) { vacio(rv, "Juntos", "Aún no compartes gastos con nadie."); return; }
        rv.setViewVisibility(R.id.wp_v, View.VISIBLE);
        int nd = j.optInt("nDebes"), nt = j.optInt("nTeDeben");
        rv.addView(R.id.wp_lista, fila(ctx, punto(t, NEGATIVO, 14), "Debes", nd == 0 ? "nadie" : nd == 1 ? "1 persona" : nd + " personas", j.optString("debes"), NEGATIVO));
        rv.addView(R.id.wp_lista, fila(ctx, punto(t, POSITIVO, 14), "Te deben", nt == 0 ? "nadie" : nt == 1 ? "1 persona" : nt + " personas", j.optString("teDeben"), POSITIVO));
        if (!t.pequeno()) {
            JSONArray ps = j.optJSONArray("personas"); int libres = Math.max(0, t.filasLista() - 2);
            for (int i = 0; ps != null && i < Math.min(ps.length(), Math.min(5, libres)); i++) {
                JSONObject x = ps.optJSONObject(i); if (x == null) continue; boolean b = x.optBoolean("bien");
                rv.addView(R.id.wp_lista, fila(ctx, cara(t, color(x.optString("c"), SUAVE), x.optString("ini"), 22), x.optString("n"), x.optString("t"), x.optString("s"), b ? POSITIVO : NEGATIVO));
            }
        }
        rv.setContentDescription(R.id.wp_raiz, "Juntos: debes " + j.optString("debes") + ", te deben " + j.optString("teDeben"));
    }

    static void semana(Context ctx, RemoteViews rv, JSONObject s, Talla t) {
        rv.setTextViewText(R.id.wp_titulo, "Tu semana");
        if (s == null) { vacio(rv, "Tu semana", "Abre PalomApp"); return; }
        if (!t.pequeno()) rv.setTextViewText(R.id.wp_dcha, s.optString("etq"));
        rv.setViewVisibility(R.id.wp_v, View.VISIBLE); rv.setViewVisibility(R.id.wp_img, View.VISIBLE);
        rv.setImageViewBitmap(R.id.wp_img, semanaDias(t, s.optJSONArray("dias"), t.w - 28));
        JSONArray pr = s.optJSONArray("prox"); int n = pr == null ? 0 : Math.min(pr.length(), t.grande() ? 6 : 1);
        if (n == 0) rv.addView(R.id.wp_lista, fila(ctx, null, "Nada en las próximas dos semanas.", null, "", SUAVE));
        for (int i = 0; i < n; i++) { JSONObject x = pr.optJSONObject(i); if (x == null) continue; rv.addView(R.id.wp_lista, fila(ctx, punto(t, color(x.optString("c"), ACENTO), 14), x.optString("t"), x.optString("cuando"), "", TEXTO)); }
    }
}
