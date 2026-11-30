package it.attendance.app;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/* Finestrella «Oggi» aperta dal widget: si inseriscono attività, commessa, denominazione e titolo
   (gli orari no) senza aprire l'app. I dati vanno in «attesa» e l'app li importa alla prossima apertura. */
public class QuickActivity extends Activity {
    static final String[] NOCOM = {"FERIE", "DAY OFF", "NON-EXECUTION", "MALATTIA"};
    static final String[] ACT_DEFAULT = {"ASSISTENZA TECNICA", "FERIE", "MALATTIA", "DAY OFF", "SOLO VIAGGIO", "TRAINING", "FORMAZIONE AT", "FORMAZIONE T", "NON-EXECUTION"};
    JSONObject st = new JSONObject();
    List<String> acts = new ArrayList<String>(), comIds = new ArrayList<String>(), comLabels = new ArrayList<String>();
    Spinner spAct, spCom;
    AutoCompleteTextView etNome, etTit;
    LinearLayout work;
    TextView msg;

    int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density + .5f); }
    static boolean noCom(String a) { for (String x : NOCOM) if (x.equals(a)) return true; return false; }
    static List<String> list(JSONArray a) { List<String> r = new ArrayList<String>(); if (a != null) for (int i = 0; i < a.length(); i++) r.add(a.optString(i)); return r; }

    TextView label(String t) {
        TextView v = new TextView(this); v.setText(t); v.setTextSize(12); v.setTypeface(Typeface.DEFAULT_BOLD); v.setAllCaps(true); v.setAlpha(.65f);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2); lp.topMargin = dp(14); v.setLayoutParams(lp); return v;
    }

    AutoCompleteTextView field(String hint, List<String> options, String value) {
        final AutoCompleteTextView e = new AutoCompleteTextView(this);
        e.setHint(hint); e.setSingleLine(true); e.setText(value == null ? "" : value); e.setThreshold(0);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS);
        e.setAdapter(new ArrayAdapter<String>(this, android.R.layout.simple_dropdown_item_1line, options));
        e.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { e.showDropDown(); } });
        e.setOnFocusChangeListener(new View.OnFocusChangeListener() { public void onFocusChange(View v, boolean f) { if (f && e.getText().length() == 0) e.showDropDown(); } });
        return e;
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        SharedPreferences sp = getSharedPreferences(WidgetProvider.PREFS, MODE_PRIVATE);
        try { st = new JSONObject(sp.getString("state", "{}")); } catch (Exception e) { st = new JSONObject(); }
        JSONObject tpl = st.optJSONObject("tpl");
        acts = list(st.optJSONArray("acts")); if (acts.isEmpty()) for (String a : ACT_DEFAULT) acts.add(a);
        JSONArray cs = st.optJSONArray("coms");
        if (cs != null) for (int i = 0; i < cs.length(); i++) { JSONObject c = cs.optJSONObject(i); if (c != null) { comIds.add(c.optString("id")); comLabels.add(c.optString("label")); } }

        ScrollView sv = new ScrollView(this);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(dp(22), dp(20), dp(22), dp(18));
        sv.addView(root, new ViewGroup.LayoutParams(-1, -2));

        TextView title = new TextView(this); title.setTextSize(21); title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setText("Oggi · " + new SimpleDateFormat("EEE d MMM", Locale.ITALIAN).format(new Date())); root.addView(title);
        TextView sub = new TextView(this); sub.setTextSize(13); sub.setAlpha(.7f); sub.setText("Senza orari: li carichi a fine mese con gli screenshot."); root.addView(sub);

        root.addView(label("Attività"));
        spAct = new Spinner(this);
        List<String> actLabels = new ArrayList<String>(); for (String a : acts) actLabels.add(WidgetProvider.nice(a));
        spAct.setAdapter(new ArrayAdapter<String>(this, android.R.layout.simple_spinner_dropdown_item, actLabels));
        root.addView(spAct);

        work = new LinearLayout(this); work.setOrientation(LinearLayout.VERTICAL); root.addView(work);
        work.addView(label("Commessa"));
        spCom = new Spinner(this);
        spCom.setAdapter(new ArrayAdapter<String>(this, android.R.layout.simple_spinner_dropdown_item, comLabels.isEmpty() ? java.util.Arrays.asList("(nessuna commessa: creala nell'app)") : comLabels));
        work.addView(spCom);
        work.addView(label("Denominazione"));
        etNome = field("es. SERVICE XX", list(st.optJSONArray("recNome")), tpl != null ? tpl.optString("nome") : "");
        work.addView(etNome);
        work.addView(label("Titolo attività"));
        etTit = field("es. STW/HAT", list(st.optJSONArray("recTitolo")), tpl != null ? tpl.optString("titolo") : "");
        work.addView(etTit);

        // valori di partenza: come l'ultima giornata
        String a0 = tpl != null && tpl.optString("act").length() > 0 ? tpl.optString("act") : "ASSISTENZA TECNICA";
        int ia = acts.indexOf(a0); if (ia >= 0) spAct.setSelection(ia);
        String c0 = tpl != null ? tpl.optString("com") : "";
        int ic = comIds.indexOf(c0); if (ic >= 0) spCom.setSelection(ic);
        spAct.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            public void onItemSelected(AdapterView<?> p, View v, int pos, long id) { work.setVisibility(noCom(acts.get(pos)) ? View.GONE : View.VISIBLE); }
            public void onNothingSelected(AdapterView<?> p) { }
        });

        msg = new TextView(this); msg.setTextColor(Color.rgb(217, 45, 58)); msg.setTextSize(14);
        LinearLayout.LayoutParams ml = new LinearLayout.LayoutParams(-1, -2); ml.topMargin = dp(10); root.addView(msg, ml);

        LinearLayout row = new LinearLayout(this); row.setOrientation(LinearLayout.HORIZONTAL); row.setGravity(Gravity.END);
        LinearLayout.LayoutParams rl = new LinearLayout.LayoutParams(-1, -2); rl.topMargin = dp(8); root.addView(row, rl);
        Button no = new Button(this); no.setText("Annulla"); no.setAllCaps(false);
        no.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { finish(); } });
        Button ok = new Button(this); ok.setText("OK, inserisci la giornata"); ok.setAllCaps(false); ok.setTypeface(Typeface.DEFAULT_BOLD);
        ok.setTextColor(Color.WHITE); ok.setBackgroundColor(Color.rgb(29, 69, 212));
        ok.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { save(); } });
        row.addView(no); row.addView(ok);
        setContentView(sv);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        if (st.optString("who").length() == 0) msg.setText("Apri l'app una volta, così il widget conosce il tuo nome e le tue commesse.");
    }

    void save() {
        String who = st.optString("who");
        if (who.length() == 0) { msg.setText("Apri l'app una volta, così il widget conosce il tuo nome e le tue commesse."); return; }
        String act = acts.get(spAct.getSelectedItemPosition()), com = "", nome = "", tit = "";
        if (!noCom(act)) {
            if (comIds.isEmpty()) { msg.setText("Manca la commessa: creala nell'app (Profilo → Le mie commesse)."); return; }
            com = comIds.get(spCom.getSelectedItemPosition());
            nome = etNome.getText().toString().trim(); tit = etTit.getText().toString().trim();
            if (nome.length() == 0) { msg.setText("Manca la denominazione."); return; }
        }
        try {
            WidgetProvider.addPending(this, who, WidgetProvider.today(), act, com, nome, tit);
            Toast.makeText(this, "Giornata inserita ✓", Toast.LENGTH_SHORT).show();
            finish();
        } catch (Exception e) { msg.setText("Non riesco a salvare: riprova."); }
    }
}
