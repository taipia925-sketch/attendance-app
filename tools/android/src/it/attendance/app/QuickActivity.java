package it.attendance.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.DialogInterface;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.text.TextUtils;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.ListView;
import android.widget.AdapterView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/* Foglio «Oggi» aperto dal widget (sopra la Home, senza aprire l'app): attività, commessa, denominazione e titolo.
   Si può salvare anche se manca qualcosa: la giornata resta «da completare» nell'app. */
public class QuickActivity extends Activity {
    static final String[] NOCOM = {"FERIE", "DAY OFF", "NON-EXECUTION", "MALATTIA"};
    static final String[] COMMON = {"ASSISTENZA TECNICA", "FERIE", "MALATTIA", "DAY OFF", "SOLO VIAGGIO"};
    static final String[] ACT_DEFAULT = {"ASSISTENZA TECNICA", "TRAINING", "FORMAZIONE AT", "FORMAZIONE T", "NON-EXECUTION", "FERIE", "DAY OFF", "SOLO VIAGGIO", "MALATTIA"};
    JSONObject st = new JSONObject();
    List<String> acts, comIds = new ArrayList<String>(), comLabels = new ArrayList<String>(), recNome, recTit;
    String act, comId = "", wv = "", hrs = "";
    static final String[] HOURS = {"0.5","1","1.5","2","2.5","3","3.5","4","4.5","5","5.5","6","6.5","7","7.5","8","9","10","11","12"};
    LinearLayout actDd, comDd, wDd, hDd;  EditText etNote;
    List<String> comKeys = new ArrayList<String>(), lsLuoghi, lsCant, lsSist;
    List<JSONObject> comObjs = new ArrayList<JSONObject>();      // luogo/cant/sist/conf di ogni commessa (parallela a comIds)
    int editingCom = -1;
    String nLuogo = "", nCant = "", nSist = "";
    static final String[] DEF_LUOGHI = {"UFFICIO","HOME WORKING","Stabilimento Leonardo - Brescia","Stabilimento Leonardo - La Spezia","ITALIA","EUROPA","MONDO"};
    static final String[] DEF_CANT = {"TARANTO","BRINDISI","GENOVA","FINCANTIERI MUGGIANO","ARSENALE LA SPEZIA","RIVA TRIGOSO","CASTELLAMMARE","AUGUSTA","CATANIA","NAPOLI","CIVITAVECCHIA","BALIPEDIO - LE GRAZIE","DEN HELDER","DOHA","AL FATTAN - ABU DHABI","MILANO","BOLOGNA","PISA","ROMA","FIRENZE","MESSINA","SINGAPORE"};
    static final String[] DEF_SIST = {"12.7","20","25","30","40","ODLS20","SCLAR-H","76","127"};
    boolean dark;
    int cBg, cInk, cMute, cChip, cLine, cAcc = Color.rgb(29, 69, 212), cAmber;
    LinearLayout rowNome, rowTit;
    TextView recNomeBtn, recTitBtn;
    LinearLayout work;
    EditText etNome, etTit;
    TextView note, okBtn, subTv, yBtn;
    LinearLayout footer;
    boolean doneMode;
    LinearLayout form, doneBox;
    JSONObject entry;            // la giornata di oggi, se già inserita
    boolean editing;

    /* ScrollView che non supera una certa altezza: il pulsante in fondo resta sempre visibile */
    static class MaxScroll extends ScrollView {
        int maxH;
        MaxScroll(Context c) { super(c); }
        @Override protected void onMeasure(int w, int h) {
            if (maxH > 0) { int s = View.MeasureSpec.getSize(h); h = View.MeasureSpec.makeMeasureSpec(s > 0 ? Math.min(s, maxH) : maxH, View.MeasureSpec.AT_MOST); }
            super.onMeasure(w, h);
        }
    }
    static class Dd { TextView lab, val; }

    int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density + .5f); }
    static boolean noCom(String a) { for (String x : NOCOM) if (x.equals(a)) return true; return false; }
    static List<String> list(JSONArray a) { List<String> r = new ArrayList<String>(); if (a != null) for (int i = 0; i < a.length(); i++) r.add(a.optString(i)); return r; }

    GradientDrawable round(int color, int radiusDp, int strokeColor, int strokeDp) {
        GradientDrawable g = new GradientDrawable(); g.setColor(color); g.setCornerRadius(dp(radiusDp));
        if (strokeDp > 0) g.setStroke(dp(strokeDp), strokeColor); return g;
    }

    TextView text(String t, float sp, int color, boolean bold) {
        TextView v = new TextView(this); v.setText(t); v.setTextSize(sp); v.setTextColor(color);
        if (bold) v.setTypeface(Typeface.DEFAULT_BOLD); return v;
    }

    TextView label(String t) {
        TextView v = text(t.toUpperCase(Locale.ITALIAN), 11.5f, cMute, true); v.setLetterSpacing(.08f);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(12); lp.bottomMargin = dp(4); v.setLayoutParams(lp); return v;
    }

    TextView chip(String t, boolean on, View.OnClickListener l) {
        TextView v = text(t, 15, on ? Color.WHITE : cInk, true); v.setGravity(Gravity.CENTER); v.setPadding(dp(16), dp(10), dp(16), dp(10));
        v.setBackground(on ? round(cAcc, 12, 0, 0) : round(cChip, 12, cLine, 1)); v.setOnClickListener(l); return v;
    }

    EditText input(String hint) {
        EditText e = new EditText(this); e.setHint(hint); e.setSingleLine(true); e.setTextSize(16); e.setTextColor(cInk); e.setHintTextColor(cMute);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);   // scrive come digiti: niente maiuscole forzate né correzioni
        e.setPadding(dp(14), dp(10), dp(14), dp(10)); e.setBackground(round(cChip, 12, cLine, 1));
        e.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) { }
            public void onTextChanged(CharSequence s, int a, int b, int c) { }
            public void afterTextChanged(Editable s) { updateNote(); }
        });
        return e;
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        cBg = dark ? Color.rgb(16, 22, 38) : Color.WHITE; cInk = dark ? Color.rgb(238, 241, 250) : Color.rgb(10, 17, 40);
        cMute = dark ? Color.rgb(164, 173, 196) : Color.rgb(84, 96, 121); cChip = dark ? Color.rgb(24, 32, 54) : Color.rgb(245, 247, 252);
        cLine = dark ? Color.rgb(44, 55, 86) : Color.rgb(214, 220, 233); cAmber = dark ? Color.rgb(251, 191, 36) : Color.rgb(138, 75, 5);
        SharedPreferences sp = getSharedPreferences(WidgetProvider.PREFS, MODE_PRIVATE);
        try { st = new JSONObject(sp.getString("state", "{}")); } catch (Exception e) { st = new JSONObject(); }
        JSONObject tpl = st.optJSONObject("tpl");
        acts = list(st.optJSONArray("acts")); if (acts.isEmpty()) for (String a : ACT_DEFAULT) acts.add(a);
        recNome = list(st.optJSONArray("recNome")); recTit = list(st.optJSONArray("recTitolo"));
        JSONArray cs = st.optJSONArray("coms");
        if (cs != null) for (int i = 0; i < cs.length(); i++) { JSONObject c = cs.optJSONObject(i); if (c != null) { comIds.add(c.optString("id")); comLabels.add(c.optString("label")); comObjs.add(c); } }
        JSONObject ls = st.optJSONObject("lists");
        lsLuoghi = ls != null && ls.optJSONArray("luoghi") != null ? list(ls.optJSONArray("luoghi")) : new ArrayList<String>(java.util.Arrays.asList(DEF_LUOGHI));
        lsCant = ls != null && ls.optJSONArray("cant") != null ? list(ls.optJSONArray("cant")) : new ArrayList<String>(java.util.Arrays.asList(DEF_CANT));
        lsSist = ls != null && ls.optJSONArray("sist") != null ? list(ls.optJSONArray("sist")) : new ArrayList<String>(java.util.Arrays.asList(DEF_SIST));
        if (cs != null) for (int i = 0; i < cs.length(); i++) { JSONObject c = cs.optJSONObject(i); if (c != null) comKeys.add(key(c)); }
        loadNewComs(sp);
        applyPendingOps(sp);
        act = tpl != null && tpl.optString("act").length() > 0 ? tpl.optString("act") : "ASSISTENZA TECNICA";
        comId = tpl != null ? tpl.optString("com") : "";
        if (!comIds.contains(comId)) comId = comIds.size() == 1 ? comIds.get(0) : "";

        getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        getWindow().setDimAmount(.5f); getWindow().addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
        getWindow().setGravity(Gravity.BOTTOM);

        float r = dp(28); GradientDrawable sheet = new GradientDrawable(); sheet.setColor(cBg); sheet.setCornerRadii(new float[]{r, r, r, r, 0, 0, 0, 0});
        LinearLayout sheetView = new LinearLayout(this); sheetView.setOrientation(LinearLayout.VERTICAL); sheetView.setBackground(sheet);
        MaxScroll sv = new MaxScroll(this); sv.setFillViewport(false); sv.maxH = (int) (getResources().getDisplayMetrics().heightPixels * 0.88f) - dp(150);
        sheetView.addView(sv, new LinearLayout.LayoutParams(-1, -2));
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(dp(22), dp(10), dp(22), dp(6));
        sv.addView(root, new ViewGroup.LayoutParams(-1, -2));

        View grab = new View(this); grab.setBackground(round(cLine, 3, 0, 0));
        LinearLayout.LayoutParams gl = new LinearLayout.LayoutParams(dp(40), dp(5)); gl.gravity = Gravity.CENTER_HORIZONTAL; gl.bottomMargin = dp(12); root.addView(grab, gl);

        LinearLayout hr = new LinearLayout(this); hr.setOrientation(LinearLayout.HORIZONTAL); hr.setGravity(Gravity.CENTER_VERTICAL); root.addView(hr);
        LinearLayout hl = new LinearLayout(this); hl.setOrientation(LinearLayout.VERTICAL); hr.addView(hl, new LinearLayout.LayoutParams(0, -2, 1));
        TextView kicker = text("OGGI", 11.5f, cAcc, true); kicker.setLetterSpacing(.1f); if (dark) kicker.setTextColor(Color.rgb(169, 192, 255)); hl.addView(kicker);
        String d = new SimpleDateFormat("EEEE d MMMM", Locale.ITALIAN).format(new Date());
        hl.addView(text(d.substring(0, 1).toUpperCase(Locale.ITALIAN) + d.substring(1), 24, cInk, true));
        yBtn = text("", 13, cAcc, true); yBtn.setPadding(dp(12), dp(7), dp(12), dp(7));
        yBtn.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { applyYesterday(); } });
        hr.addView(yBtn);
        TextView sub = text("Senza orari: li carichi a fine mese con gli screenshot.", 13, cMute, false);
        LinearLayout.LayoutParams sl = new LinearLayout.LayoutParams(-1, -2); sl.topMargin = dp(2); root.addView(sub, sl);

        subTv = sub;
        doneBox = new LinearLayout(this); doneBox.setOrientation(LinearLayout.VERTICAL); doneBox.setVisibility(View.GONE); root.addView(doneBox);
        form = new LinearLayout(this); form.setOrientation(LinearLayout.VERTICAL); root.addView(form);
        actDd = dd("Attività", new View.OnClickListener() { public void onClick(View v) { pickAct(); } }); form.addView(actDd);
        work = new LinearLayout(this); work.setOrientation(LinearLayout.VERTICAL); form.addView(work);
        comDd = dd("Commessa", new View.OnClickListener() { public void onClick(View v) { pickCom(); } }); work.addView(comDd);
        work.addView(label("Denominazione")); etNome = input("es. SERVICE XX"); rowNome = withRecents(etNome, "nome", recNome); work.addView(rowNome);
        work.addView(label("Titolo attività")); etTit = input("es. STW/HAT"); rowTit = withRecents(etTit, "titolo", recTit); work.addView(rowTit);
        wDd = dd("Viaggio / navigazione", new View.OnClickListener() { public void onClick(View v) { pickTravel(); } }); work.addView(wDd);
        hDd = dd("Ore", new View.OnClickListener() { public void onClick(View v) { pickHours(); } }); work.addView(hDd);
        work.addView(label("Note")); etNote = input("facoltative"); etNote.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES); work.addView(etNote);
        if (tpl != null) { etNome.setText(tpl.optString("nome")); etTit.setText(tpl.optString("titolo")); }

        footer = new LinearLayout(this); footer.setOrientation(LinearLayout.VERTICAL); footer.setPadding(dp(22), dp(4), dp(22), dp(16)); sheetView.addView(footer);
        note = text("", 13, cAmber, false); LinearLayout.LayoutParams nl = new LinearLayout.LayoutParams(-1, -2); nl.bottomMargin = dp(8); footer.addView(note, nl);
        LinearLayout fr = new LinearLayout(this); fr.setOrientation(LinearLayout.HORIZONTAL); fr.setGravity(Gravity.CENTER_VERTICAL); footer.addView(fr);
        TextView no = text("Annulla", 15, cMute, true); no.setGravity(Gravity.CENTER); no.setPadding(dp(8), 0, dp(18), 0);
        no.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { finish(); } });
        fr.addView(no, new LinearLayout.LayoutParams(-2, dp(56)));
        okBtn = text("OK, inserisci la giornata", 17, Color.WHITE, true); okBtn.setGravity(Gravity.CENTER); okBtn.setBackground(round(cAcc, 16, 0, 0));
        okBtn.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { save(); } });
        fr.addView(okBtn, new LinearLayout.LayoutParams(0, dp(56), 1));

        setContentView(sheetView);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        renderFields(); updateNote();
        if (st.optString("who").length() == 0) note.setText("Apri l'app una volta, così il widget conosce il tuo nome e le tue commesse.");
        entry = todayEntry();
        if (entry != null) showDone();
    }

    /* la giornata di oggi, se è già stata inserita: prima la voce «in attesa» del widget (la più recente), poi quella che l'app ha pubblicato */
    JSONObject todayEntry() {
        SharedPreferences sp = getSharedPreferences(WidgetProvider.PREFS, MODE_PRIVATE);
        String tod = WidgetProvider.today();
        try {
            JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
            for (int k = arr.length() - 1; k >= 0; k--) { JSONObject p = arr.getJSONObject(k); if (tod.equals(p.optString("date"))) return p; }
        } catch (Exception e) { }
        JSONObject t = st.optJSONObject("today");
        if (t != null && tod.equals(st.optString("date")) && t.optString("act").length() > 0) return t;
        if (tod.equals(sp.getString("okDate", "")) || (tod.equals(st.optString("date")) && st.optBoolean("done", false))) {
            JSONObject o = new JSONObject();          // versione dell'app senza i dettagli: almeno il riassunto
            try { o.put("summaryOnly", tod.equals(sp.getString("okDate", "")) ? sp.getString("okSummary", st.optString("summary")) : st.optString("summary")); } catch (Exception e) { }
            return o;
        }
        return null;
    }

    void fillForm(JSONObject e) {
        if (e.optString("act").length() > 0) act = e.optString("act");
        comId = e.optString("com"); if (!comIds.contains(comId)) comId = "";
        etNome.setText(e.optString("nome")); etTit.setText(e.optString("titolo"));
        wv = e.optString("w"); hrs = "VIAGGIO".equals(wv) ? e.optString("y") : "NAVIGAZIONE".equals(wv) ? e.optString("z") : "";
        etNote.setText(e.optString("note"));
        renderFields(); updateNote();
    }

    void row(String k, String v) {
        if (v == null || v.length() == 0) return;
        LinearLayout r = new LinearLayout(this); r.setOrientation(LinearLayout.VERTICAL); r.setPadding(0, dp(7), 0, dp(7));
        TextView a = text(k.toUpperCase(Locale.ITALIAN), 11, cMute, true); a.setLetterSpacing(.08f); r.addView(a);
        TextView b = text(v, 16.5f, cInk, true); r.addView(b);
        doneBox.addView(r);
    }

    /* «Giornata già inserita»: riepilogo + pulsante per rimodificarla */
    void showDone() {
        doneMode = true; footer.setVisibility(View.GONE); updateYesterday();
        form.setVisibility(View.GONE); doneBox.setVisibility(View.VISIBLE); doneBox.removeAllViews();
        subTv.setText("Gli orari li carichi a fine mese con gli screenshot.");
        LinearLayout card = new LinearLayout(this); card.setOrientation(LinearLayout.VERTICAL); card.setPadding(dp(18), dp(14), dp(18), dp(10));
        card.setBackground(round(dark ? Color.rgb(14, 44, 36) : Color.rgb(232, 247, 240), 18, dark ? Color.rgb(34, 110, 84) : Color.rgb(160, 214, 190), 1));
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(-1, -2); cp.topMargin = dp(16); doneBox.addView(card, cp);
        TextView h = text("✓  Giornata già inserita", 18, dark ? Color.rgb(110, 231, 183) : Color.rgb(6, 95, 70), true); card.addView(h);
        LinearLayout inner = doneBox;                       // le righe vanno nella scheda
        doneBox = card;
        String s = entry.optString("summaryOnly");
        if (s.length() > 0) row("Riepilogo", s);
        else {
            String a = entry.optString("act"), c = entry.optString("com"), nome = entry.optString("nome"), tit = entry.optString("titolo"), w = entry.optString("w");
            row("Attività", WidgetProvider.nice(a));
            if (!noCom(a)) {
                int ci = comIds.indexOf(c);
                row("Commessa", ci >= 0 ? comLabels.get(ci) : c);
                row("Denominazione", nome); row("Titolo attività", tit);
                if (w.length() > 0) { String hh = "VIAGGIO".equals(w) ? entry.optString("y") : entry.optString("z"); row("VIAGGIO".equals(w) ? "Viaggio" : "Navigazione", hh.length() > 0 ? hh.replace('.', ',') + " ore" : "ore da indicare"); }
                row("Note", entry.optString("note"));
                List<String> m = new ArrayList<String>();
                if (c.length() == 0) m.add("commessa"); if (nome.length() == 0) m.add("denominazione");
                if (m.size() > 0) { StringBuilder b = new StringBuilder("Manca ancora: "); for (int i = 0; i < m.size(); i++) b.append(i > 0 ? ", " : "").append(m.get(i)); TextView w2 = text(b.toString(), 13.5f, cAmber, false); w2.setPadding(0, dp(6), 0, dp(4)); card.addView(w2); }
            }
        }
        doneBox = inner;
        TextView edit = text("Modifica la giornata", 17, Color.WHITE, true); edit.setGravity(Gravity.CENTER); edit.setBackground(round(cAcc, 16, 0, 0));
        edit.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { startEdit(); } });
        LinearLayout.LayoutParams el = new LinearLayout.LayoutParams(-1, dp(56)); el.topMargin = dp(16); doneBox.addView(edit, el);
        TextView close = text("Chiudi", 15, cMute, true); close.setGravity(Gravity.CENTER);
        close.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { finish(); } });
        LinearLayout.LayoutParams xl = new LinearLayout.LayoutParams(-1, dp(46)); xl.topMargin = dp(4); doneBox.addView(close, xl);
    }

    void startEdit() {
        editing = true; doneMode = false; footer.setVisibility(View.VISIBLE);
        if (entry != null && entry.optString("summaryOnly").length() == 0) fillForm(entry);
        subTv.setText("Modifica la giornata di oggi. Gli orari restano come sono.");
        okBtn.setText("Salva le modifiche");
        doneBox.setVisibility(View.GONE); form.setVisibility(View.VISIBLE); updateYesterday();
    }

    /* ── campi a tendina ── */
    LinearLayout dd(String label, View.OnClickListener l) {
        LinearLayout r = new LinearLayout(this); r.setOrientation(LinearLayout.HORIZONTAL); r.setGravity(Gravity.CENTER_VERTICAL);
        r.setPadding(dp(14), dp(7), dp(12), dp(7)); r.setBackground(round(cChip, 12, cLine, 1));
        LinearLayout c = new LinearLayout(this); c.setOrientation(LinearLayout.VERTICAL);
        Dd d = new Dd(); d.lab = text(label, 11, cMute, false); d.val = text("", 16, cInk, true); d.val.setSingleLine(true); d.val.setEllipsize(TextUtils.TruncateAt.END);
        c.addView(d.lab); c.addView(d.val); r.addView(c, new LinearLayout.LayoutParams(0, -2, 1));
        r.addView(text("▾", 18, cMute, true)); r.setTag(d); r.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(8); r.setLayoutParams(lp); return r;
    }
    void setDd(LinearLayout r, String s, boolean placeholder) {
        TextView t = ((Dd) r.getTag()).val; t.setText(s); t.setTextColor(placeholder ? cMute : cInk); t.setTypeface(placeholder ? Typeface.DEFAULT : Typeface.DEFAULT_BOLD);
    }

    static abstract class Pick {
        abstract void on(int index);
        String hint() { return null; }                 // riga di suggerimento sotto il titolo
        boolean canEdit(int index) { return false; }   // tenendo premuto si può modificare/eliminare?
        void longPress(int index) { }
    }
    EditText plain(String hint) {
        EditText e = new EditText(this); e.setHint(hint); e.setSingleLine(true); e.setTextSize(16); e.setTextColor(cInk); e.setHintTextColor(cMute);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        e.setPadding(dp(14), dp(12), dp(14), dp(12)); e.setBackground(round(cChip, 12, cLine, 1)); return e;
    }

    /* elenco da scegliere (con ricerca se è lungo) */
    void pick(String title, final List<String> items, final int sel, final Pick cb) {
        final AlertDialog dlg = new AlertDialog.Builder(this).create();
        LinearLayout lay = new LinearLayout(this); lay.setOrientation(LinearLayout.VERTICAL); lay.setPadding(dp(18), dp(16), dp(18), dp(10));
        lay.addView(text(title, 18, cInk, true));
        if (cb.hint() != null) { TextView h = text(cb.hint(), 12.5f, cMute, false); LinearLayout.LayoutParams hl = new LinearLayout.LayoutParams(-1, -2); hl.topMargin = dp(4); lay.addView(h, hl); }
        final List<Integer> idx = new ArrayList<Integer>(); final List<String> shown = new ArrayList<String>();
        final EditText q = items.size() > 10 ? plain("Cerca…") : null;
        if (q != null) { LinearLayout.LayoutParams ql = new LinearLayout.LayoutParams(-1, -2); ql.topMargin = dp(10); lay.addView(q, ql); }
        final ListView lv = new ListView(this); lv.setDivider(null); lv.setBackgroundColor(Color.TRANSPARENT);
        final ArrayAdapter<String> ad = new ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, shown) {
            @Override public View getView(int pos, View cv, ViewGroup parent) {
                TextView v = (TextView) super.getView(pos, cv, parent); boolean on = pos < idx.size() && idx.get(pos) == sel;
                v.setTextColor(on ? (dark ? Color.rgb(169, 192, 255) : cAcc) : cInk); v.setTextSize(16); v.setTypeface(on ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT); v.setPadding(dp(6), dp(13), dp(6), dp(13)); return v;
            }
        };
        lv.setAdapter(ad);
        final Runnable refill = new Runnable() { public void run() {
            String f = q == null ? "" : q.getText().toString().trim().toLowerCase(Locale.ITALIAN); idx.clear(); shown.clear();
            for (int i = 0; i < items.size(); i++) if (f.length() == 0 || items.get(i).toLowerCase(Locale.ITALIAN).contains(f)) { idx.add(i); shown.add(items.get(i)); }
            ad.notifyDataSetChanged(); } };
        refill.run();
        if (q != null) q.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) { }
            public void onTextChanged(CharSequence s, int a, int b, int c) { }
            public void afterTextChanged(Editable s) { refill.run(); } });
        lv.setOnItemClickListener(new AdapterView.OnItemClickListener() { public void onItemClick(AdapterView<?> p, View v, int pos, long id) { int i = idx.get(pos); dlg.dismiss(); cb.on(i); } });
        lv.setOnItemLongClickListener(new AdapterView.OnItemLongClickListener() { public boolean onItemLongClick(AdapterView<?> p, View v, int pos, long id) {
            int i = idx.get(pos); if (!cb.canEdit(i)) return false; dlg.dismiss(); cb.longPress(i); return true; } });
        LinearLayout.LayoutParams ll = new LinearLayout.LayoutParams(-1, Math.min(dp(380), dp(50) * Math.max(1, items.size()) + dp(8))); ll.topMargin = dp(8); lay.addView(lv, ll);
        dlg.setView(lay); dlg.show();
        if (dlg.getWindow() != null) dlg.getWindow().setBackgroundDrawable(round(cBg, 20, cLine, 1));
    }

    void pickAct() {
        final List<String> items = new ArrayList<String>(); int sel = -1;
        for (int i = 0; i < acts.size(); i++) { items.add(WidgetProvider.nice(acts.get(i))); if (acts.get(i).equals(act)) sel = i; }
        pick("Attività", items, sel, new Pick() { public void on(int i) { act = acts.get(i); renderFields(); updateNote(); } });
    }
    void pickCom() {
        final List<String> items = new ArrayList<String>(comLabels); items.add("＋  Nuova commessa…");
        pick("Commessa", items, comIds.indexOf(comId), new Pick() {
            public void on(int i) { if (i >= comIds.size()) newCom(-1); else { comId = comIds.get(i); renderFields(); updateNote(); } }
            String hint() { return comIds.isEmpty() ? null : "Tieni premuta una commessa per modificarla o eliminarla."; }
            boolean canEdit(int i) { return i < comIds.size(); }
            void longPress(final int i) { itemActions(comLabels.get(i), new Runnable() { public void run() { newCom(i); } }, new Runnable() { public void run() { deleteCom(i); } }); } });
    }
    void pickTravel() {
        final String[] v = {"", "VIAGGIO", "NAVIGAZIONE"}; List<String> items = new ArrayList<String>(); items.add("Nessuno"); items.add("Viaggio"); items.add("Navigazione");
        int sel = 0; for (int i = 0; i < v.length; i++) if (v[i].equals(wv)) sel = i;
        pick("Viaggio / navigazione", items, sel, new Pick() { public void on(int i) { wv = v[i]; if (wv.length() == 0) hrs = ""; renderFields(); updateNote(); } });
    }
    void pickHours() {
        List<String> items = new ArrayList<String>(); int sel = -1;
        for (int i = 0; i < HOURS.length; i++) { items.add(HOURS[i].replace('.', ',') + " ore"); if (HOURS[i].equals(hrs)) sel = i; }
        pick(wv.equals("VIAGGIO") ? "Ore di viaggio" : "Ore di navigazione", items, sel, new Pick() { public void on(int i) { hrs = HOURS[i]; renderFields(); updateNote(); } });
    }

    void renderFields() {
        setDd(actDd, WidgetProvider.nice(act), false);
        work.setVisibility(noCom(act) ? View.GONE : View.VISIBLE);
        int ci = comIds.indexOf(comId);
        setDd(comDd, ci >= 0 ? comLabels.get(ci) : (comIds.isEmpty() ? "Crea la prima commessa" : "Scegli la commessa"), ci < 0);
        setDd(wDd, wv.equals("VIAGGIO") ? "Viaggio" : wv.equals("NAVIGAZIONE") ? "Navigazione" : "Nessuno", false);
        boolean on = wv.length() > 0; hDd.setVisibility(on ? View.VISIBLE : View.GONE);
        if (on) { ((Dd) hDd.getTag()).lab.setText(wv.equals("VIAGGIO") ? "Ore di viaggio" : "Ore di navigazione"); setDd(hDd, hrs.length() == 0 ? "Scegli le ore" : hrs.replace('.', ',') + " ore", hrs.length() == 0); }
    }

    /* campo di testo con, a destra, la tendina dei valori recenti */
    LinearLayout withRecents(final EditText et, final String field, final List<String> vals) {
        LinearLayout row = new LinearLayout(this); row.setOrientation(LinearLayout.HORIZONTAL); row.setGravity(Gravity.CENTER_VERTICAL);
        row.setBackground(round(cChip, 12, cLine, 1)); et.setBackground(null);
        row.addView(et, new LinearLayout.LayoutParams(0, -2, 1));
        View sep = new View(this); sep.setBackgroundColor(cLine); row.addView(sep, new LinearLayout.LayoutParams(dp(1), dp(26)));
        TextView b = text("▾", 20, cMute, true); b.setGravity(Gravity.CENTER);
        b.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { pickRecent(et, field, vals); } });
        row.addView(b, new LinearLayout.LayoutParams(dp(50), dp(46)));
        return row;
    }

    /* ── storico (denominazione, titolo): scegli, o tieni premuto per modificare / eliminare ── */
    void pickRecent(final EditText et, final String field, final List<String> vals) {
        final List<String> recent = new ArrayList<String>(); for (String s : vals) if (s.length() > 0 && recent.size() < 15) recent.add(s);
        if (recent.isEmpty()) { Toast.makeText(this, "Ancora nessun valore salvato", Toast.LENGTH_SHORT).show(); return; }
        pick("Usati di recente", recent, -1, new Pick() {
            public void on(int i) { et.setText(recent.get(i)); et.setSelection(recent.get(i).length()); }
            String hint() { return "Tieni premuta una voce per modificarla o eliminarla."; }
            boolean canEdit(int i) { return true; }
            void longPress(final int i) {
                final String old = recent.get(i);
                itemActions(old, new Runnable() { public void run() {
                    editText("Modifica", old, new TextCb() { public void on(String v) { recChange(field, vals, old, v); pickRecent(et, field, vals); } }); } },
                    new Runnable() { public void run() { recChange(field, vals, old, null); Toast.makeText(QuickActivity.this, "Eliminato", Toast.LENGTH_SHORT).show(); pickRecent(et, field, vals); } });
            } });
    }
    /* sposta/cambia/toglie un valore dallo storico: qui subito, nell'app alla prossima apertura */
    void recChange(String field, List<String> vals, String old, String nw) {
        try {
            int k = vals.indexOf(old); if (k >= 0) { if (nw == null || vals.contains(nw)) vals.remove(k); else vals.set(k, nw); }
            WidgetProvider.addRecOp(this, st.optString("who"), field, old, nw);
        } catch (Exception e) { note.setText("Non riesco a salvare: riprova."); }
    }

    /* finestrelle di servizio: azioni, testo, conferma */
    interface TextCb { void on(String v); }
    void itemActions(String title, final Runnable edit, final Runnable del) {
        List<String> items = new ArrayList<String>(); items.add("Modifica"); items.add("Elimina");
        pick(title, items, -1, new Pick() { public void on(int i) { if (i == 0) edit.run(); else del.run(); } });
    }
    void editText(String title, String cur, final TextCb cb) {
        final AlertDialog dlg = new AlertDialog.Builder(this).create();
        LinearLayout lay = new LinearLayout(this); lay.setOrientation(LinearLayout.VERTICAL); lay.setPadding(dp(18), dp(16), dp(18), dp(12));
        lay.addView(text(title, 18, cInk, true));
        final EditText e = plain(""); e.setText(cur); e.setSelection(cur.length()); LinearLayout.LayoutParams el = new LinearLayout.LayoutParams(-1, -2); el.topMargin = dp(12); lay.addView(e, el);
        final TextView err = text("", 13.5f, cAmber, false); lay.addView(err);
        LinearLayout btns = new LinearLayout(this); btns.setOrientation(LinearLayout.HORIZONTAL); btns.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);
        TextView no = text("Annulla", 15, cMute, true); no.setPadding(dp(16), dp(12), dp(16), dp(12)); no.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { dlg.dismiss(); } });
        TextView go = text("Salva", 15, Color.WHITE, true); go.setPadding(dp(22), dp(12), dp(22), dp(12)); go.setBackground(round(cAcc, 12, 0, 0));
        go.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { String s = e.getText().toString().trim(); if (s.length() == 0) { err.setText("Scrivi qualcosa, oppure elimina la voce."); return; } dlg.dismiss(); cb.on(s); } });
        btns.addView(no); LinearLayout.LayoutParams gl = new LinearLayout.LayoutParams(-2, -2); gl.leftMargin = dp(6); btns.addView(go, gl);
        LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(-1, -2); bl.topMargin = dp(14); lay.addView(btns, bl);
        dlg.setView(lay); dlg.show(); if (dlg.getWindow() != null) dlg.getWindow().setBackgroundDrawable(round(cBg, 20, cLine, 1));
    }
    void confirmDlg(String title, String msg, String okLabel, final Runnable yes) {
        final AlertDialog dlg = new AlertDialog.Builder(this).create();
        LinearLayout lay = new LinearLayout(this); lay.setOrientation(LinearLayout.VERTICAL); lay.setPadding(dp(18), dp(16), dp(18), dp(12));
        lay.addView(text(title, 18, cInk, true));
        TextView m = text(msg, 14.5f, cMute, false); LinearLayout.LayoutParams ml = new LinearLayout.LayoutParams(-1, -2); ml.topMargin = dp(8); lay.addView(m, ml);
        LinearLayout btns = new LinearLayout(this); btns.setOrientation(LinearLayout.HORIZONTAL); btns.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);
        TextView no = text("Tienila", 15, cMute, true); no.setPadding(dp(16), dp(12), dp(16), dp(12)); no.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { dlg.dismiss(); } });
        TextView go = text(okLabel, 15, Color.WHITE, true); go.setPadding(dp(18), dp(12), dp(18), dp(12)); go.setBackground(round(dark ? Color.rgb(190, 40, 40) : Color.rgb(180, 30, 30), 12, 0, 0));
        go.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { dlg.dismiss(); yes.run(); } });
        btns.addView(no); LinearLayout.LayoutParams gl = new LinearLayout.LayoutParams(-2, -2); gl.leftMargin = dp(6); btns.addView(go, gl);
        LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(-1, -2); bl.topMargin = dp(14); lay.addView(btns, bl);
        dlg.setView(lay); dlg.show(); if (dlg.getWindow() != null) dlg.getWindow().setBackgroundDrawable(round(cBg, 20, cLine, 1));
    }

    /* ── modifica / eliminazione di una commessa (tenendo premuto nell'elenco) ── */
    void deleteCom(final int i) {
        final String id = comIds.get(i), lab = comLabels.get(i);
        confirmDlg("Eliminare «" + lab + "»?", "I giorni che la usano resteranno senza commessa.", "Elimina commessa", new Runnable() { public void run() {
            try {
                WidgetProvider.addComDel(QuickActivity.this, st.optString("who"), id);
                int k = comIds.indexOf(id); if (k >= 0) { comIds.remove(k); comLabels.remove(k); comKeys.remove(k); comObjs.remove(k); }
                if (id.equals(comId)) comId = "";
                renderFields(); updateNote(); Toast.makeText(QuickActivity.this, "Commessa eliminata", Toast.LENGTH_SHORT).show(); pickCom();
            } catch (Exception e) { note.setText("Non riesco a eliminarla: riprova."); } } });
    }
    void saveComEdit(int i, String luogo, String cant, String sist, String conf) {
        try {
            JSONObject o = new JSONObject(); o.put("luogo", luogo); o.put("cant", cant); o.put("sist", sist); o.put("conf", conf);
            int same = comKeys.indexOf(key(o)); if (same >= 0 && same != i) { Toast.makeText(this, "Esiste già una commessa uguale", Toast.LENGTH_SHORT).show(); return; }
            String id = comIds.get(i);
            WidgetProvider.addComEdit(this, st.optString("who"), id, o);
            JSONObject cur = comObjs.get(i); cur.put("luogo", luogo); cur.put("cant", cant); cur.put("sist", sist); cur.put("conf", conf);
            comLabels.set(i, labelOf(cur)); comKeys.set(i, key(cur));
            renderFields(); updateNote(); Toast.makeText(this, "Commessa modificata ✓", Toast.LENGTH_SHORT).show(); pickCom();
        } catch (Exception e) { note.setText("Non riesco a salvare: riprova."); }
    }

    /* ── commesse create dal widget ── */
    static String key(JSONObject o) { return (o.optString("luogo") + "|" + o.optString("cant") + "|" + o.optString("sist") + "|" + o.optString("conf")).trim().toUpperCase(Locale.ITALIAN); }
    static String labelOf(JSONObject o) {
        StringBuilder b = new StringBuilder();
        for (String k : new String[]{"cant", "luogo", "sist"}) if (o.optString(k).length() > 0) b.append(b.length() > 0 ? " – " : "").append(o.optString(k));
        return b.length() > 0 ? b.toString() : "(senza nome)";
    }
    /* le modifiche fatte dal widget e non ancora importate dall'app si vedono subito anche dopo aver riaperto il foglio */
    void applyPendingOps(SharedPreferences sp) {
        try {
            JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
            for (int k = 0; k < arr.length(); k++) {
                JSONObject p = arr.getJSONObject(k); String t = p.optString("type");
                if ("rec".equals(t)) {
                    List<String> l = "nome".equals(p.optString("field")) ? recNome : recTit; int x = l.indexOf(p.optString("old")); String nw = p.optString("new", "");
                    if (x >= 0) { if (nw.length() == 0 || l.contains(nw)) l.remove(x); else l.set(x, nw); }
                } else if ("comdel".equals(t)) {
                    int x = comIds.indexOf(p.optString("id")); if (x >= 0) { comIds.remove(x); comLabels.remove(x); comKeys.remove(x); comObjs.remove(x); }
                } else if ("comedit".equals(t)) {
                    int x = comIds.indexOf(p.optString("id")); JSONObject f = p.optJSONObject("fields");
                    if (x >= 0 && f != null) { JSONObject cur = comObjs.get(x); for (String kk : new String[]{"luogo", "cant", "sist", "conf"}) cur.put(kk, f.optString(kk)); comLabels.set(x, labelOf(cur)); comKeys.set(x, key(cur)); }
                }
            }
        } catch (Exception e) { }
    }

    void loadNewComs(SharedPreferences sp) {
        try {
            JSONArray nc = new JSONArray(sp.getString("newComs", "[]")), keep = new JSONArray(); boolean changed = false;
            for (int i = 0; i < nc.length(); i++) {
                JSONObject o = nc.getJSONObject(i);
                if (comIds.contains(o.optString("id")) || comKeys.contains(key(o))) { changed = true; continue; }    // l'app l'ha già importata
                keep.put(o); comIds.add(o.optString("id")); comLabels.add(labelOf(o)); comKeys.add(key(o)); comObjs.add(o);
            }
            if (changed) sp.edit().putString("newComs", keep.toString()).apply();
        } catch (Exception e) { }
    }

    void newCom(final int edit) {
        nLuogo = edit >= 0 ? comObjs.get(edit).optString("luogo") : ""; nCant = edit >= 0 ? comObjs.get(edit).optString("cant") : ""; nSist = edit >= 0 ? comObjs.get(edit).optString("sist") : "";
        final AlertDialog dlg = new AlertDialog.Builder(this).create();
        LinearLayout lay = new LinearLayout(this); lay.setOrientation(LinearLayout.VERTICAL); lay.setPadding(dp(18), dp(16), dp(18), dp(12));
        lay.addView(text(edit >= 0 ? "Modifica commessa" : "Nuova commessa", 18, cInk, true));
        final LinearLayout dL = dd("Tipologia luogo", null); setDd(dL, nLuogo.length() > 0 ? nLuogo : "Scegli", nLuogo.length() == 0); lay.addView(dL);
        final LinearLayout dC = dd("Cantiere / Città", null); setDd(dC, nCant.length() > 0 ? nCant : "Scegli", nCant.length() == 0); lay.addView(dC);
        final LinearLayout dS = dd("Sistema / Prodotto", null); setDd(dS, nSist.length() > 0 ? nSist : "Scegli", nSist.length() == 0); lay.addView(dS);
        lay.addView(label("Configurazione (facoltativa)")); final EditText eConf = plain("es. Lionfish Top"); if (edit >= 0) eConf.setText(comObjs.get(edit).optString("conf")); lay.addView(eConf);
        dL.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { pick("Tipologia luogo", lsLuoghi, lsLuoghi.indexOf(nLuogo), new Pick() { public void on(int i) { nLuogo = lsLuoghi.get(i); setDd(dL, nLuogo, false); } }); } });
        dC.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { pick("Cantiere / Città", lsCant, lsCant.indexOf(nCant), new Pick() { public void on(int i) { nCant = lsCant.get(i); setDd(dC, nCant, false); } }); } });
        dS.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { pick("Sistema / Prodotto", lsSist, lsSist.indexOf(nSist), new Pick() { public void on(int i) { nSist = lsSist.get(i); setDd(dS, nSist, false); } }); } });
        final TextView err = text("", 13.5f, cAmber, false); lay.addView(err);
        LinearLayout btns = new LinearLayout(this); btns.setOrientation(LinearLayout.HORIZONTAL); btns.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);
        TextView no = text("Annulla", 15, cMute, true); no.setPadding(dp(16), dp(12), dp(16), dp(12)); no.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { dlg.dismiss(); } });
        TextView go = text(edit >= 0 ? "Salva modifiche" : "Crea commessa", 15, Color.WHITE, true); go.setPadding(dp(18), dp(12), dp(18), dp(12)); go.setBackground(round(cAcc, 12, 0, 0));
        go.setOnClickListener(new View.OnClickListener() { public void onClick(View v) {
            String conf = eConf.getText().toString().trim();
            if (nLuogo.length() == 0 && nCant.length() == 0 && nSist.length() == 0 && conf.length() == 0) { err.setText("Scegli almeno il cantiere o il luogo."); return; }
            if (st.optString("who").length() == 0) { err.setText("Apri l'app una volta, così il widget conosce il tuo nome."); return; }
            dlg.dismiss(); if (edit >= 0) saveComEdit(edit, nLuogo, nCant, nSist, conf); else createCom(nLuogo, nCant, nSist, conf); } });
        btns.addView(no); LinearLayout.LayoutParams gl2 = new LinearLayout.LayoutParams(-2, -2); gl2.leftMargin = dp(6); btns.addView(go, gl2);
        LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(-1, -2); bl.topMargin = dp(14); lay.addView(btns, bl);
        ScrollView sv2 = new ScrollView(this); sv2.addView(lay);
        dlg.setView(sv2); dlg.show();
        if (dlg.getWindow() != null) dlg.getWindow().setBackgroundDrawable(round(cBg, 20, cLine, 1));
    }

    void createCom(String luogo, String cant, String sist, String conf) {
        try {
            JSONObject o = new JSONObject(); o.put("luogo", luogo); o.put("cant", cant); o.put("sist", sist); o.put("conf", conf);
            int same = comKeys.indexOf(key(o));
            if (same >= 0) { comId = comIds.get(same); renderFields(); updateNote(); Toast.makeText(this, "Questa commessa esiste già: l'ho scelta", Toast.LENGTH_SHORT).show(); return; }
            String id = "w" + Long.toString(System.currentTimeMillis(), 36); o.put("id", id);
            WidgetProvider.addNewCom(this, st.optString("who"), o);
            comIds.add(id); comLabels.add(labelOf(o)); comKeys.add(key(o)); comObjs.add(o); comId = id;
            renderFields(); updateNote(); Toast.makeText(this, "Commessa creata ✓", Toast.LENGTH_SHORT).show();
        } catch (Exception e) { note.setText("Non riesco a creare la commessa: riprova."); }
    }

    List<String> missing() {
        List<String> m = new ArrayList<String>();
        if (!noCom(act)) {
            if (comId.length() == 0) m.add("commessa");
            if (etNome == null || etNome.getText().toString().trim().length() == 0) m.add("denominazione");
            if (wv.length() > 0 && hrs.length() == 0) m.add("ore di " + (wv.equals("VIAGGIO") ? "viaggio" : "navigazione"));
        }
        return m;
    }
    /* «Come ieri»: dice se il foglio è uguale a ieri; se è cambiato, un tocco torna ai valori di ieri */
    String tplCom(JSONObject t) { String c = t.optString("com"); return comIds.contains(c) ? c : (comIds.size() == 1 ? comIds.get(0) : ""); }
    boolean sameAsYesterday(JSONObject t) {
        return act.equals(t.optString("act")) && comId.equals(tplCom(t)) && etNome.getText().toString().trim().equals(t.optString("nome")) && etTit.getText().toString().trim().equals(t.optString("titolo"))
            && wv.length() == 0 && etNote.getText().toString().trim().length() == 0;
    }
    void updateYesterday() {
        if (yBtn == null || etNote == null) return;
        JSONObject t = st.optJSONObject("tpl");
        if (t == null || t.optString("act").length() == 0 || doneMode) { yBtn.setVisibility(View.GONE); return; }
        boolean same = sameAsYesterday(t); yBtn.setVisibility(View.VISIBLE);
        yBtn.setText(same ? "✓ Come ieri" : "↺ Come ieri");
        yBtn.setTextColor(same ? (dark ? Color.rgb(52, 211, 153) : Color.rgb(11, 122, 85)) : (dark ? Color.rgb(169, 192, 255) : cAcc));
        yBtn.setBackground(round(same ? (dark ? Color.rgb(18, 54, 46) : Color.rgb(220, 245, 235)) : (dark ? Color.rgb(27, 42, 94) : Color.rgb(226, 232, 250)), 99, 0, 0));
    }
    void applyYesterday() {
        JSONObject t = st.optJSONObject("tpl"); if (t == null || sameAsYesterday(t)) return;
        act = t.optString("act"); comId = tplCom(t); etNome.setText(t.optString("nome")); etTit.setText(t.optString("titolo")); wv = ""; hrs = ""; etNote.setText("");
        renderFields(); updateNote();
    }

    void updateNote() {
        updateYesterday();
        if (note == null || st.optString("who").length() == 0) return;
        List<String> m = missing();
        if (m.isEmpty()) { note.setText(""); return; }
        StringBuilder s = new StringBuilder("Manca ancora: ");
        for (int i = 0; i < m.size(); i++) s.append(i > 0 ? ", " : "").append(m.get(i));
        note.setText(s + ". Puoi inserirla lo stesso e finirla dopo.");
    }

    void save() {
        String who = st.optString("who");
        if (who.length() == 0) { note.setText("Apri l'app una volta, così il widget conosce il tuo nome e le tue commesse."); return; }
        String c = noCom(act) ? "" : comId, nome = noCom(act) ? "" : etNome.getText().toString().trim(), tit = noCom(act) ? "" : etTit.getText().toString().trim();
        try {
            String ww = noCom(act) ? "" : wv, y = ww.equals("VIAGGIO") ? hrs : "", z = ww.equals("NAVIGAZIONE") ? hrs : "", nt = noCom(act) ? "" : etNote.getText().toString().trim();
            WidgetProvider.addPending(this, who, WidgetProvider.today(), act, c, nome, tit, ww, y, z, nt, editing);
            boolean partial = !missing().isEmpty();
            Toast.makeText(this, partial ? "Giornata salvata: manca ancora qualcosa" : editing ? "Giornata aggiornata ✓" : "Giornata inserita ✓", Toast.LENGTH_SHORT).show();
            finish();
        } catch (Exception e) { note.setText("Non riesco a salvare: riprova."); }
    }
}
