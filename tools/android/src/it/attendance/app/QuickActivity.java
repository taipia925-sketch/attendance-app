package it.attendance.app;

import android.app.Activity;
import android.app.AlertDialog;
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
import android.widget.EditText;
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
    Flow wBox, hBox; TextView hLabel; EditText etNote;
    boolean dark;
    int cBg, cInk, cMute, cChip, cLine, cAcc = Color.rgb(29, 69, 212), cAmber;
    Flow actBox, comBox, nomeRec, titRec;
    LinearLayout work;
    EditText etNome, etTit;
    TextView note, okBtn, subTv;
    LinearLayout form, doneBox;
    JSONObject entry;            // la giornata di oggi, se già inserita
    boolean editing;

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
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(18); lp.bottomMargin = dp(8); v.setLayoutParams(lp); return v;
    }

    TextView chip(String t, boolean on, View.OnClickListener l) {
        TextView v = text(t, 15, on ? Color.WHITE : cInk, true); v.setGravity(Gravity.CENTER); v.setPadding(dp(16), dp(10), dp(16), dp(10));
        v.setBackground(on ? round(cAcc, 12, 0, 0) : round(cChip, 12, cLine, 1)); v.setOnClickListener(l); return v;
    }

    EditText input(String hint) {
        EditText e = new EditText(this); e.setHint(hint); e.setSingleLine(true); e.setTextSize(16); e.setTextColor(cInk); e.setHintTextColor(cMute);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);   // scrive come digiti: niente maiuscole forzate né correzioni
        e.setPadding(dp(14), dp(12), dp(14), dp(12)); e.setBackground(round(cChip, 12, cLine, 1));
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
        if (cs != null) for (int i = 0; i < cs.length(); i++) { JSONObject c = cs.optJSONObject(i); if (c != null) { comIds.add(c.optString("id")); comLabels.add(c.optString("label")); } }
        act = tpl != null && tpl.optString("act").length() > 0 ? tpl.optString("act") : "ASSISTENZA TECNICA";
        comId = tpl != null ? tpl.optString("com") : "";
        if (!comIds.contains(comId)) comId = comIds.size() == 1 ? comIds.get(0) : "";

        getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        getWindow().setDimAmount(.5f); getWindow().addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
        getWindow().setGravity(Gravity.BOTTOM);

        ScrollView sv = new ScrollView(this); sv.setFillViewport(false);
        float r = dp(28); GradientDrawable sheet = new GradientDrawable(); sheet.setColor(cBg); sheet.setCornerRadii(new float[]{r, r, r, r, 0, 0, 0, 0});
        sv.setBackground(sheet);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(dp(22), dp(10), dp(22), dp(22));
        sv.addView(root, new ViewGroup.LayoutParams(-1, -2));

        View grab = new View(this); grab.setBackground(round(cLine, 3, 0, 0));
        LinearLayout.LayoutParams gl = new LinearLayout.LayoutParams(dp(40), dp(5)); gl.gravity = Gravity.CENTER_HORIZONTAL; gl.bottomMargin = dp(14); root.addView(grab, gl);

        TextView kicker = text("OGGI", 11.5f, cAcc, true); kicker.setLetterSpacing(.1f); if (dark) kicker.setTextColor(Color.rgb(169, 192, 255)); root.addView(kicker);
        String d = new SimpleDateFormat("EEEE d MMMM", Locale.ITALIAN).format(new Date());
        root.addView(text(d.substring(0, 1).toUpperCase(Locale.ITALIAN) + d.substring(1), 25, cInk, true));
        TextView sub = text("Senza orari: li carichi a fine mese con gli screenshot.", 13.5f, cMute, false);
        LinearLayout.LayoutParams sl = new LinearLayout.LayoutParams(-1, -2); sl.topMargin = dp(2); root.addView(sub, sl);

        subTv = sub;
        doneBox = new LinearLayout(this); doneBox.setOrientation(LinearLayout.VERTICAL); doneBox.setVisibility(View.GONE); root.addView(doneBox);
        form = new LinearLayout(this); form.setOrientation(LinearLayout.VERTICAL); root.addView(form);
        form.addView(label("Attività")); actBox = new Flow(this, dp(8)); form.addView(actBox);
        work = new LinearLayout(this); work.setOrientation(LinearLayout.VERTICAL); form.addView(work);
        work.addView(label("Commessa")); comBox = new Flow(this, dp(8)); work.addView(comBox);
        work.addView(label("Denominazione")); etNome = input("es. SERVICE XX"); work.addView(etNome);
        nomeRec = new Flow(this, dp(8)); nomeRec.setPadding(0, dp(8), 0, 0); work.addView(nomeRec);
        work.addView(label("Titolo attività")); etTit = input("es. STW/HAT"); work.addView(etTit);
        titRec = new Flow(this, dp(8)); titRec.setPadding(0, dp(8), 0, 0); work.addView(titRec);
        work.addView(label("Viaggio / navigazione")); wBox = new Flow(this, dp(8)); work.addView(wBox);
        hLabel = label("Ore"); work.addView(hLabel); hBox = new Flow(this, dp(8)); work.addView(hBox);
        work.addView(label("Note")); etNote = input("facoltative"); etNote.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES); work.addView(etNote);
        if (tpl != null) { etNome.setText(tpl.optString("nome")); etTit.setText(tpl.optString("titolo")); }

        note = text("", 13.5f, cAmber, false);
        LinearLayout.LayoutParams nl = new LinearLayout.LayoutParams(-1, -2); nl.topMargin = dp(14); form.addView(note, nl);

        okBtn = text("OK, inserisci la giornata", 17, Color.WHITE, true); okBtn.setGravity(Gravity.CENTER); okBtn.setBackground(round(cAcc, 16, 0, 0));
        okBtn.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { save(); } });
        LinearLayout.LayoutParams ol = new LinearLayout.LayoutParams(-1, dp(56)); ol.topMargin = dp(14); form.addView(okBtn, ol);
        TextView no = text("Annulla", 15, cMute, true); no.setGravity(Gravity.CENTER);
        no.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { finish(); } });
        LinearLayout.LayoutParams cl = new LinearLayout.LayoutParams(-1, dp(46)); cl.topMargin = dp(4); form.addView(no, cl);

        setContentView(sv);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        renderChips(); renderRecents(); updateNote();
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
        renderChips(); updateNote();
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
        editing = true;
        if (entry != null && entry.optString("summaryOnly").length() == 0) fillForm(entry);
        subTv.setText("Modifica la giornata di oggi. Gli orari restano come sono.");
        okBtn.setText("Salva le modifiche");
        doneBox.setVisibility(View.GONE); form.setVisibility(View.VISIBLE);
    }

    void renderChips() {
        actBox.removeAllViews();
        boolean extra = true;
        for (final String a : COMMON) {
            if (a.equals(act)) extra = false;
            actBox.addView(chip(WidgetProvider.nice(a), a.equals(act), new View.OnClickListener() { public void onClick(View v) { act = a; renderChips(); updateNote(); } }));
        }
        if (extra) actBox.addView(chip(WidgetProvider.nice(act), true, new View.OnClickListener() { public void onClick(View v) { more(); } }));
        else actBox.addView(chip("Altre…", false, new View.OnClickListener() { public void onClick(View v) { more(); } }));
        work.setVisibility(noCom(act) ? View.GONE : View.VISIBLE);
        renderTravel();
        comBox.removeAllViews();
        if (comIds.isEmpty()) comBox.addView(text("Nessuna commessa: creala nell'app (Profilo → Le mie commesse).", 13.5f, cMute, false));
        for (int i = 0; i < comIds.size(); i++) {
            final String id = comIds.get(i);
            comBox.addView(chip(comLabels.get(i), id.equals(comId), new View.OnClickListener() { public void onClick(View v) { comId = id.equals(comId) ? "" : id; renderChips(); updateNote(); } }));
        }
    }

    void renderTravel() {
        wBox.removeAllViews();
        String[][] opts = {{"", "Nessuno"}, {"VIAGGIO", "Viaggio"}, {"NAVIGAZIONE", "Navigazione"}};
        for (final String[] o : opts)
            wBox.addView(chip(o[1], o[0].equals(wv), new View.OnClickListener() { public void onClick(View v) { wv = o[0]; if (wv.length() == 0) hrs = ""; renderChips(); updateNote(); } }));
        hBox.removeAllViews();
        boolean on = wv.length() > 0;
        hLabel.setVisibility(on ? View.VISIBLE : View.GONE); hBox.setVisibility(on ? View.VISIBLE : View.GONE);
        if (!on) return;
        hLabel.setText(wv.equals("VIAGGIO") ? "ORE DI VIAGGIO" : "ORE DI NAVIGAZIONE");
        for (final String h : HOURS) {
            TextView c = chip(h.replace('.', ','), h.equals(hrs), new View.OnClickListener() { public void onClick(View v) { hrs = h.equals(hrs) ? "" : h; renderTravel(); updateNote(); } });
            c.setPadding(dp(13), dp(8), dp(13), dp(8)); hBox.addView(c);
        }
    }

    void more() {
        final String[] items = new String[acts.size()]; for (int i = 0; i < items.length; i++) items[i] = WidgetProvider.nice(acts.get(i));
        new AlertDialog.Builder(this).setTitle("Attività").setItems(items, new DialogInterface.OnClickListener() {
            public void onClick(DialogInterface d, int w) { act = acts.get(w); renderChips(); updateNote(); } }).show();
    }

    void renderRecents() { fill(nomeRec, recNome, etNome); fill(titRec, recTit, etTit); }
    void fill(Flow box, List<String> vals, final EditText target) {
        box.removeAllViews(); int n = 0;
        for (final String v : vals) { if (n++ >= 6 || v.length() == 0) continue;
            TextView c = chip(v, false, new View.OnClickListener() { public void onClick(View x) { target.setText(v); target.setSelection(v.length()); } });
            c.setTextSize(13.5f); c.setPadding(dp(12), dp(7), dp(12), dp(7)); box.addView(c); }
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
    void updateNote() {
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
