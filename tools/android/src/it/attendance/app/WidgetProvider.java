package it.attendance.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/* Widget «Oggi»: dice a che punto è la giornata e permette di inserirla con un tocco («OK ✓»), senza orari.
   L'app web gli passa lo stato (Bridge.widget); l'OK scrive una voce «in attesa» che l'app importa alla prossima apertura. */
public class WidgetProvider extends AppWidgetProvider {
    static final String ACT_OK = "it.attendance.app.WIDGET_OK";
    static final String PREFS = "widget";

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c, m.getAppWidgetOptions(id)));
    }

    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle opt) {
        m.updateAppWidget(id, build(c, opt));
    }

    @Override public void onReceive(Context c, Intent i) {
        if (i != null && ACT_OK.equals(i.getAction())) {
            try { doOk(c); } catch (Exception e) { Toast.makeText(c, "Non riesco a inserire la giornata: aprila dall'app", Toast.LENGTH_LONG).show(); }
            return;
        }
        super.onReceive(c, i);
    }

    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, WidgetProvider.class));
            for (int id : ids) m.updateAppWidget(id, build(c, m.getAppWidgetOptions(id)));
        } catch (Exception e) { }
    }

    static int id(Context c, String name) { return c.getResources().getIdentifier(name, "id", c.getPackageName()); }

    static PendingIntent open(Context c, int code) {
        Intent i = new Intent(c, QuickActivity.class);          // finestrella sopra la Home: non apre l'app
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }

    static void put(RemoteViews v, Context c, String id, String text) { v.setTextViewText(id(c, id), text); }

    /* tre forme secondo la dimensione: icona (1×1), striscia (una riga), completo */
    static RemoteViews build(Context c, android.os.Bundle opt) {
        int w = opt != null ? opt.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) : 250;
        int h = opt != null ? opt.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110) : 110;
        int mode = w < 115 ? 0 : (h < 100 ? 1 : 2);
        String pkg = c.getPackageName();
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String tod = today();
        boolean done = false, hasTpl = false;
        String sub = "", count = "", tplText = "", shortCount = "";
        String head = new SimpleDateFormat("EEE d MMM", Locale.ITALIAN).format(new Date());
        try {
            String s = sp.getString("state", "");
            if (s.length() > 0) {
                JSONObject o = new JSONObject(s);
                if (tod.equals(o.optString("date"))) {
                    done = o.optBoolean("done", false);
                    sub = o.optString("summary", "");
                    int f = o.optInt("filled", 0), wk = o.optInt("work", 0);
                    if (wk > 0) { count = f + (f == 1 ? " giorno compilato su " : " giorni compilati su ") + wk; shortCount = f + "/" + wk; }
                }
                JSONObject t = o.optJSONObject("tpl");
                if (t != null && t.optString("act").length() > 0) {
                    hasTpl = true;
                    tplText = nice(t.optString("act"));
                    if (t.optString("nome").length() > 0) tplText += " · " + t.optString("nome");
                    if (t.optString("titolo").length() > 0) tplText += " · " + t.optString("titolo");
                }
            }
        } catch (Exception e) { }
        if (tod.equals(sp.getString("okDate", ""))) { done = true; sub = sp.getString("okSummary", sub); }
        String layout = mode == 0 ? "widget_s" : mode == 1 ? "widget_m" : "widget";
        RemoteViews v = new RemoteViews(pkg, c.getResources().getIdentifier(layout, "layout", pkg));
        PendingIntent okPi = PendingIntent.getBroadcast(c, 2, new Intent(c, WidgetProvider.class).setAction(ACT_OK), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
        v.setOnClickPendingIntent(id(c, "w_root"), open(c, 3));
        if (mode == 0) {
            put(v, c, "w_icon", done ? "✓" : "+"); put(v, c, "w_count", shortCount);
            v.setInt(id(c, "w_root"), "setBackgroundResource", c.getResources().getIdentifier(done ? "widget_bg_ok" : "widget_bg_todo", "drawable", pkg));
            return v;
        }
        if (mode == 1) {
            put(v, c, "w_icon", done ? "✓" : "+");
            put(v, c, "w_title", done ? "Giornata inserita" : (hasTpl ? "Oggi · come ieri?" : "Oggi · compila"));
            put(v, c, "w_sub", done ? (sub.length() > 0 ? sub : "Orari a fine mese") : (hasTpl ? tplText : "Attività e commessa"));
            v.setViewVisibility(id(c, "w_ok"), !done && hasTpl ? View.VISIBLE : View.GONE);
            v.setOnClickPendingIntent(id(c, "w_ok"), okPi);
            v.setOnClickPendingIntent(id(c, "w_icon"), open(c, 1));
            return v;
        }
        put(v, c, "w_head", "Oggi · " + head); put(v, c, "w_count", count);
        if (done) {
            put(v, c, "w_title", "Giornata inserita ✓");
            put(v, c, "w_sub", sub.length() > 0 ? sub : "Gli orari li carichi a fine mese");
            v.setViewVisibility(id(c, "w_ok"), View.GONE); put(v, c, "w_edit", "Modifica");
        } else if (hasTpl) {
            put(v, c, "w_title", "Come l'ultima giornata?"); put(v, c, "w_sub", tplText);
            v.setViewVisibility(id(c, "w_ok"), View.VISIBLE); put(v, c, "w_edit", "Cambia");
        } else {
            put(v, c, "w_title", "Compila la giornata"); put(v, c, "w_sub", "Attività, commessa e denominazione. Gli orari a fine mese.");
            v.setViewVisibility(id(c, "w_ok"), View.GONE); put(v, c, "w_edit", "Compila");
        }
        v.setOnClickPendingIntent(id(c, "w_ok"), okPi);
        v.setOnClickPendingIntent(id(c, "w_edit"), open(c, 1));
        return v;
    }

    /* scrive la giornata «in attesa»: l'app web la importa alla prossima apertura */
    static void addPending(Context c, String who, String date, String act, String com, String nome, String titolo, String wv, String y, String z, String note, boolean edit) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONObject p = new JSONObject();
        p.put("who", who); p.put("date", date); p.put("act", act); p.put("com", com == null ? "" : com);
        p.put("nome", nome == null ? "" : nome); p.put("titolo", titolo == null ? "" : titolo);
        p.put("w", wv == null ? "" : wv); p.put("y", y == null ? "" : y); p.put("z", z == null ? "" : z); p.put("note", note == null ? "" : note); if (edit) p.put("edit", true);
        JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
        for (int k = arr.length() - 1; k >= 0; k--) if (date.equals(arr.getJSONObject(k).optString("date"))) arr.remove(k);   // una sola voce per giorno
        arr.put(p);
        String sum = nice(act) + (nome != null && nome.length() > 0 ? " · " + nome : "");
        sp.edit().putString("pending", arr.toString()).putString("okDate", date).putString("okSummary", sum).apply();
        refresh(c);
    }
    /* commessa creata dal foglio del widget: l'app la importa alla prossima apertura (voce «com»), e il foglio la mostra subito */
    static void addNewCom(Context c, String who, JSONObject newCom) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
        JSONObject p = new JSONObject(); p.put("type", "com"); p.put("who", who); p.put("newCom", newCom); arr.put(p);
        JSONArray nc = new JSONArray(sp.getString("newComs", "[]")); nc.put(newCom);
        sp.edit().putString("pending", arr.toString()).putString("newComs", nc.toString()).apply();
    }
    /* modifiche dal foglio del widget a storico e commesse: l'app le applica alla prossima apertura (voci «rec», «comedit», «comdel») */
    private static void addOp(Context c, JSONObject p) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray arr = new JSONArray(sp.getString("pending", "[]")); arr.put(p); sp.edit().putString("pending", arr.toString()).apply();
    }
    static void addRecOp(Context c, String who, String field, String old, String nw) throws Exception {
        JSONObject p = new JSONObject(); p.put("type", "rec"); p.put("who", who); p.put("field", field); p.put("old", old); p.put("new", nw == null ? "" : nw); addOp(c, p);
    }
    static void addComEdit(Context c, String who, String id, JSONObject fields) throws Exception {
        JSONObject p = new JSONObject(); p.put("type", "comedit"); p.put("who", who); p.put("id", id); p.put("fields", fields); addOp(c, p);
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray nc = new JSONArray(sp.getString("newComs", "[]"));
        for (int i = 0; i < nc.length(); i++) { JSONObject o = nc.getJSONObject(i); if (id.equals(o.optString("id"))) for (String k : new String[]{"luogo", "cant", "sist", "conf"}) o.put(k, fields.optString(k)); }
        sp.edit().putString("newComs", nc.toString()).apply();
    }
    static void addComDel(Context c, String who, String id) throws Exception {
        JSONObject p = new JSONObject(); p.put("type", "comdel"); p.put("who", who); p.put("id", id); addOp(c, p);
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray nc = new JSONArray(sp.getString("newComs", "[]")), keep = new JSONArray();
        for (int i = 0; i < nc.length(); i++) if (!id.equals(nc.getJSONObject(i).optString("id"))) keep.put(nc.getJSONObject(i));
        sp.edit().putString("newComs", keep.toString()).apply();
    }
    static String nice(String a) { return a == null || a.length() == 0 ? "" : a.substring(0, 1) + a.substring(1).toLowerCase(Locale.ITALIAN); }

    /* «OK ✓» sul widget: come l'ultima giornata compilata */
    static void doOk(Context c) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String s = sp.getString("state", "");
        if (s.length() == 0) throw new Exception("niente stato");
        JSONObject o = new JSONObject(s), t = o.optJSONObject("tpl");
        if (t == null) throw new Exception("niente modello");
        addPending(c, o.optString("who"), today(), t.optString("act"), t.optString("com"), t.optString("nome"), t.optString("titolo"), "", "", "", "", false);
        Toast.makeText(c, "Giornata inserita ✓", Toast.LENGTH_SHORT).show();
    }
}
