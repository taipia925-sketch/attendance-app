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
        for (int id : ids) m.updateAppWidget(id, build(c));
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
            for (int id : ids) m.updateAppWidget(id, build(c));
        } catch (Exception e) { }
    }

    static int id(Context c, String name) { return c.getResources().getIdentifier(name, "id", c.getPackageName()); }

    static PendingIntent open(Context c, int code) {
        Intent i = new Intent(c, QuickActivity.class);          // finestrella sopra la Home: non apre l'app
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }

    static RemoteViews build(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), c.getResources().getIdentifier("widget", "layout", c.getPackageName()));
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String tod = today();
        boolean done = false, hasTpl = false;
        String sub = "", count = "", tplText = "";
        String head = new SimpleDateFormat("EEE d MMM", Locale.ITALIAN).format(new Date());
        try {
            String s = sp.getString("state", "");
            if (s.length() > 0) {
                JSONObject o = new JSONObject(s);
                boolean fresh = tod.equals(o.optString("date"));
                if (fresh) {
                    done = o.optBoolean("done", false);
                    sub = o.optString("summary", "");
                    int f = o.optInt("filled", 0), w = o.optInt("work", 0);
                    if (w > 0) count = f + (f == 1 ? " giorno compilato su " : " giorni compilati su ") + w;
                }
                JSONObject t = o.optJSONObject("tpl");
                if (t != null && t.optString("act").length() > 0) {
                    hasTpl = true;
                    String act = t.optString("act");
                    tplText = act.substring(0, 1) + act.substring(1).toLowerCase(Locale.ITALIAN);
                    if (t.optString("nome").length() > 0) tplText += " · " + t.optString("nome");
                    if (t.optString("titolo").length() > 0) tplText += " · " + t.optString("titolo");
                }
            }
        } catch (Exception e) { }
        if (tod.equals(sp.getString("okDate", ""))) { done = true; sub = sp.getString("okSummary", sub); }
        v.setTextViewText(id(c, "w_head"), "Oggi · " + head);
        v.setTextViewText(id(c, "w_count"), count);
        if (done) {
            v.setTextViewText(id(c, "w_title"), "Giornata inserita ✓");
            v.setTextViewText(id(c, "w_sub"), sub.length() > 0 ? sub : "Gli orari li carichi a fine mese");
            v.setViewVisibility(id(c, "w_ok"), View.GONE);
            v.setTextViewText(id(c, "w_edit"), "Modifica");
        } else if (hasTpl) {
            v.setTextViewText(id(c, "w_title"), "Come l'ultima giornata?");
            v.setTextViewText(id(c, "w_sub"), tplText);
            v.setViewVisibility(id(c, "w_ok"), View.VISIBLE);
            v.setTextViewText(id(c, "w_edit"), "Cambia");
        } else {
            v.setTextViewText(id(c, "w_title"), "Compila la giornata");
            v.setTextViewText(id(c, "w_sub"), "Attività, commessa e denominazione. Gli orari a fine mese.");
            v.setViewVisibility(id(c, "w_ok"), View.GONE);
            v.setTextViewText(id(c, "w_edit"), "Compila");
        }
        Intent ok = new Intent(c, WidgetProvider.class).setAction(ACT_OK);
        v.setOnClickPendingIntent(id(c, "w_ok"), PendingIntent.getBroadcast(c, 2, ok, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)));
        v.setOnClickPendingIntent(id(c, "w_edit"), open(c, 1));
        v.setOnClickPendingIntent(id(c, "w_root"), open(c, 3));
        return v;
    }

    /* scrive la giornata «in attesa»: l'app web la importa alla prossima apertura */
    static void addPending(Context c, String who, String date, String act, String com, String nome, String titolo) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONObject p = new JSONObject();
        p.put("who", who); p.put("date", date); p.put("act", act); p.put("com", com == null ? "" : com);
        p.put("nome", nome == null ? "" : nome); p.put("titolo", titolo == null ? "" : titolo);
        JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
        for (int k = arr.length() - 1; k >= 0; k--) if (date.equals(arr.getJSONObject(k).optString("date"))) arr.remove(k);   // una sola voce per giorno
        arr.put(p);
        String sum = nice(act) + (nome != null && nome.length() > 0 ? " · " + nome : "");
        sp.edit().putString("pending", arr.toString()).putString("okDate", date).putString("okSummary", sum).apply();
        refresh(c);
    }
    static String nice(String a) { return a == null || a.length() == 0 ? "" : a.substring(0, 1) + a.substring(1).toLowerCase(Locale.ITALIAN); }

    /* «OK ✓» sul widget: come l'ultima giornata compilata */
    static void doOk(Context c) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String s = sp.getString("state", "");
        if (s.length() == 0) throw new Exception("niente stato");
        JSONObject o = new JSONObject(s), t = o.optJSONObject("tpl");
        if (t == null) throw new Exception("niente modello");
        addPending(c, o.optString("who"), today(), t.optString("act"), t.optString("com"), t.optString("nome"), t.optString("titolo"));
        Toast.makeText(c, "Giornata inserita ✓", Toast.LENGTH_SHORT).show();
    }
}
