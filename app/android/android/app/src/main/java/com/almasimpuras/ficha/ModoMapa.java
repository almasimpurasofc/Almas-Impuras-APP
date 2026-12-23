package com.almasimpuras.ficha;

import android.annotation.SuppressLint;
import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSArray;
import java.util.function.IntConsumer;
import org.json.JSONObject;

/* Modo mapa (0.25.0): o tablet mostra só o mapa do Owlbear, em tela cheia. Um botão redondo, que dá para arrastar, abre as ferramentas:
   qualidade, medidor de quadros, travar toques, tela acesa, girar, salas, convite, recarregar e voltar ao aplicativo.
   Tudo guardado no aparelho (preferências "mapa"). Quem monta e descarrega o navegador é o MapaPlugin. */
class ModoMapa {
    private static final String[] QUAL = { "Nítido", "Equilibrado", "Máximo desempenho" };
    private static final String[] QUALD = { "Resolução total do aparelho. Para tablets potentes.", "Um pouco menos nítido e bem mais fluido.", "O mais rápido: o mapa perde nitidez; textos e botões continuam iguais." };
    private static final int CLARO = Color.parseColor("#f3e6d6"), SUAVE = Color.parseColor("#c3aa9c"), OURO = Color.parseColor("#e9c27a"), VINHO = Color.parseColor("#a5182f"), LINHA = Color.parseColor("#33ffffff");
    private static final String MEDE = "(()=>{if(window.__aiq)return __aiq.le();let n=0,t=performance.now();const q=window.__aiq={on:1,le(){const a=performance.now(),r=Math.round(n*1000/(a-t));n=0;t=a;return r}};const f=()=>{n++;if(q.on)requestAnimationFrame(f)};requestAnimationFrame(f);return -1})()";

    private final MapaPlugin p;
    private final Context c;
    private final JSArray salas;
    private FrameLayout raiz;
    private View fundo, trava;
    private TextView alca, aviso;
    private ScrollView painel;
    private boolean travado, verSalas;
    private final Runnable medir = this::mede;

    ModoMapa(MapaPlugin plugin, JSArray lista) { p = plugin; c = plugin.getContext(); salas = lista; }

    private SharedPreferences g() { return p.guardado(); }
    private int dp(float v) { return Math.round(v * c.getResources().getDisplayMetrics().density); }

    /* sem escolha do jogador: aparelho com 7 GB ou mais começa no Equilibrado; os outros, no Máximo desempenho */
    int qualidade() {
        int q = g().getInt("qual", -1);
        if (q >= 0) return Math.min(q, 2);
        ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
        ((ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m);
        return m.totalMem >= 7_000_000_000L ? 1 : 2;
    }

    void entrar(FrameLayout corpo) {
        raiz = corpo;
        aviso = new TextView(c);
        aviso.setTextColor(CLARO); aviso.setTextSize(13); aviso.setPadding(dp(14), dp(6), dp(14), dp(6)); aviso.setBackground(forma("#f20d0608", 14, LINHA)); aviso.setVisibility(View.GONE);
        raiz.addView(aviso, new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.CENTER_HORIZONTAL));

        trava = new View(c);
        trava.setClickable(true); trava.setVisibility(View.GONE);
        raiz.addView(trava, new FrameLayout.LayoutParams(-1, -1));

        fundo = new View(c);
        fundo.setBackgroundColor(Color.parseColor("#66000000")); fundo.setVisibility(View.GONE); fundo.setContentDescription("Fechar as ferramentas"); fundo.setOnClickListener(v -> fechar());
        raiz.addView(fundo, new FrameLayout.LayoutParams(-1, -1));

        painel = new ScrollView(c);
        painel.setBackground(forma("#f81a0d11", 20, Color.parseColor("#66e9c27a"))); painel.setClipToOutline(true); painel.setVerticalScrollBarEnabled(false); painel.setVisibility(View.GONE); painel.setClickable(true);
        raiz.addView(painel, new FrameLayout.LayoutParams(dp(360), -2, Gravity.CENTER));

        montarAlca();
        raiz.addOnLayoutChangeListener((v, a, b, d, e, f, h, i, j) -> raiz.post(this::poeAlca));
        aplica();
        telaCheia();
        if (g().getBoolean("medidor", false)) raiz.postDelayed(medir, 1000);
        if (!g().getBoolean("visto", false)) { g().edit().putBoolean("visto", true).apply(); Toast.makeText(c, "Toque no botão redondo para abrir as ferramentas. Dá para arrastá-lo.", Toast.LENGTH_LONG).show(); }
    }

    void sair() {
        testando = false; raiz.removeCallbacks(passoTeste);
        raiz.removeCallbacks(medir);
        Window w = p.tela().getWindow();
        w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        taxa(0);
        p.tela().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        new WindowInsetsControllerCompat(w, w.getDecorView()).show(WindowInsetsCompat.Type.systemBars());
    }

    void telaCheia() {
        Window w = p.tela().getWindow();
        WindowInsetsControllerCompat i = WindowCompat.getInsetsController(w, w.getDecorView());
        i.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        i.hide(WindowInsetsCompat.Type.systemBars());
    }

    /* 60 quadros por segundo constantes gastam menos que uma tela de 120 Hz oscilando */
    private void taxa(float hz) {
        WindowManager.LayoutParams a = p.tela().getWindow().getAttributes();
        a.preferredRefreshRate = hz;
        p.tela().getWindow().setAttributes(a);
    }

    private void aplica() {
        Window w = p.tela().getWindow();
        if (g().getBoolean("acesa", true)) w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        int o = g().getInt("giro", 0);
        p.tela().setRequestedOrientation(o == 1 ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : o == 2 ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        taxa(qualidade() == 2 ? 60 : 0);
    }

    /* fora do Owlbear (login com o Google, por exemplo), mostra de qual site é a página */
    void site(String host, boolean owlbear) {
        if (aviso == null || testando) return;
        aviso.setText(host == null ? "" : host); aviso.setVisibility(host == null || owlbear ? View.GONE : View.VISIBLE);
    }

    /* botão Voltar do aparelho: fecha as ferramentas ou volta uma página fora da sala; na sala, abre as ferramentas (não sai do mapa sem querer) */
    void voltar() {
        if (testando) return;
        if (painel.getVisibility() == View.VISIBLE) { fechar(); return; }
        if (travado) { Toast.makeText(c, "Toques travados: segure o cadeado para destravar.", Toast.LENGTH_SHORT).show(); return; }
        String u = p.web() == null ? null : p.web().getUrl();
        if (u != null && !u.contains("/room/") && p.web().canGoBack()) p.web().goBack(); else abrir();
    }

    /* ---------- botão redondo ---------- */
    @SuppressLint("ClickableViewAccessibility")
    private void montarAlca() {
        alca = new TextView(c);
        alca.setGravity(Gravity.CENTER); alca.setTextSize(16); alca.setTypeface(Typeface.DEFAULT_BOLD); alca.setForegroundGravity(Gravity.CENTER); alca.setContentDescription("Ferramentas do mapa");
        alca.setOnClickListener(v -> { if (travado) Toast.makeText(c, "Segure o cadeado para destravar.", Toast.LENGTH_SHORT).show(); else abrir(); });
        alca.setOnLongClickListener(v -> { if (!travado) return false; travar(false); return true; });
        final float[] o = new float[4]; final boolean[] arrasta = new boolean[1];
        alca.setOnTouchListener((v, e) -> {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN: o[0] = e.getRawX(); o[1] = e.getRawY(); o[2] = v.getX(); o[3] = v.getY(); arrasta[0] = false; return false;
                case MotionEvent.ACTION_MOVE:
                    float dx = e.getRawX() - o[0], dy = e.getRawY() - o[1];
                    if (!arrasta[0] && Math.hypot(dx, dy) > dp(10)) { arrasta[0] = true; v.cancelLongPress(); v.setPressed(false); }
                    if (arrasta[0]) { v.setX(lim(o[2] + dx, raiz.getWidth() - v.getWidth())); v.setY(lim(o[3] + dy, raiz.getHeight() - v.getHeight())); }
                    return arrasta[0];
                case MotionEvent.ACTION_UP: case MotionEvent.ACTION_CANCEL:
                    if (!arrasta[0]) return false;
                    float lx = Math.max(1, raiz.getWidth() - v.getWidth()), ly = Math.max(1, raiz.getHeight() - v.getHeight());
                    g().edit().putFloat("ax", v.getX() > lx / 2 ? 1 : 0).putFloat("ay", v.getY() / ly).apply(); // gruda no lado mais perto
                    poeAlca();
                    return true;
                default: return arrasta[0];
            }
        });
        raiz.addView(alca, new FrameLayout.LayoutParams(dp(48), dp(48), Gravity.TOP | Gravity.LEFT));
        rosto(-1); poeAlca();
    }
    private static float lim(float v, float max) { return Math.max(0, Math.min(v, Math.max(0, max))); }
    /* começa na esquerda: a barra de ferramentas da sala do Owlbear fica à direita */
    private void poeAlca() {
        if (raiz == null || raiz.getWidth() == 0) return;
        float m = dp(6), lx = raiz.getWidth() - dp(48) - m, ly = raiz.getHeight() - dp(48);
        alca.setX(g().getFloat("ax", 0) > .5f ? lx : m); alca.setY(lim(g().getFloat("ay", .5f) * ly, ly));
    }
    private void rosto(int q) {
        alca.setText(travado ? "🔒" : q >= 0 ? String.valueOf(q) : "");
        alca.setTextColor(q < 0 ? CLARO : Color.parseColor(q >= 50 ? "#9be38a" : q >= 28 ? "#ffd36b" : "#ff8a7a"));
        alca.setForeground(travado || q >= 0 ? null : c.getDrawable(R.drawable.ic_mapa_ferramentas));
        alca.setBackground(forma("#b31a0d11", 24, Color.parseColor("#80e9c27a")));
        alca.setAlpha(q >= 0 ? .95f : .7f);
    }

    private void travar(boolean sim) {
        travado = sim; trava.setVisibility(sim ? View.VISIBLE : View.GONE); rosto(-1);
        alca.setContentDescription(sim ? "Toques travados. Segure para destravar" : "Ferramentas do mapa");
        Toast.makeText(c, sim ? "Toques travados. Segure o cadeado para destravar." : "Toques liberados.", Toast.LENGTH_SHORT).show();
    }

    private void mede() {
        if (raiz == null || p.web() == null || !g().getBoolean("medidor", false)) return;
        p.web().evaluateJavascript(MEDE, r -> { int q; try { q = Integer.parseInt(r); } catch (Exception e) { q = -1; } if (g().getBoolean("medidor", false)) rosto(q); });
        raiz.postDelayed(medir, 1000);
    }

    /* ---------- teste de desempenho (0.27.0) ----------
       res/raw/teste_mapa.js mede 5 s parado e 8 s arrastando e devolve o resultado pronto para mostrar. */
    private boolean testando;
    private final Runnable passoTeste = this::acompanha;
    private void testar() {
        String js;
        try (java.io.InputStream e = c.getResources().openRawResource(R.raw.teste_mapa)) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
            while ((n = e.read(b)) > 0) o.write(b, 0, n);
            js = o.toString("UTF-8");
        } catch (java.io.IOException x) { return; }
        fechar(); testando = true; alca.setVisibility(View.GONE);
        p.web().evaluateJavascript(js, null);
        raiz.postDelayed(passoTeste, 300);
    }
    private void acompanha() {
        if (!testando || p.web() == null) return;
        p.web().evaluateJavascript("window.__ait&&__ait.le?__ait.le():null", r -> {
            if (!testando) return;
            JSONObject o; try { o = new JSONObject(r); } catch (Exception e) { o = null; }
            if (o == null) { fimTeste(); Toast.makeText(c, "A página recarregou e o teste parou.", Toast.LENGTH_SHORT).show(); return; }
            String f = o.optString("fase"); int s = o.optInt("resta");
            if (f.equals("fim")) { fimTeste(); mostrarTeste(o); return; }
            aviso.setText(f.equals("espera") ? "Agora arraste o mapa sem parar" : f.equals("mover") ? "Continue arrastando: " + s : "Teste: não toque na tela… " + (f.equals("parado") ? s : ""));
            aviso.setVisibility(View.VISIBLE);
            raiz.postDelayed(passoTeste, 300);
        });
    }
    private void fimTeste() { testando = false; raiz.removeCallbacks(passoTeste); aviso.setVisibility(View.GONE); alca.setVisibility(View.VISIBLE); }
    private void mostrarTeste(JSONObject o) {
        abrir(); fundo.setOnClickListener(null); fundo.setClickable(true); // quem ainda está arrastando o mapa não fecha o resultado sem querer
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL); l.setPadding(dp(16), dp(14), dp(16), dp(16));
        l.addView(texto("Resultado do teste", 18, CLARO, true));
        l.addView(texto(o.optString("resumo"), 14, SUAVE, false), margem(6));
        StringBuilder t = new StringBuilder("Teste do mapa · " + QUAL[qualidade()] + " · " + android.os.Build.MODEL + "\n" + o.optString("resumo"));
        org.json.JSONArray a = o.optJSONArray("linhas");
        linhaTeste(l, "Qualidade", QUAL[qualidade()]);
        for (int i = 0; a != null && i < a.length(); i++) { org.json.JSONArray x = a.optJSONArray(i); linhaTeste(l, x.optString(0), x.optString(1)); t.append("\n").append(x.optString(0)).append(": ").append(x.optString(1)); }
        botao(l, "Copiar o resultado", true, v -> { ((android.content.ClipboardManager) c.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("Teste do mapa", t)); Toast.makeText(c, "Resultado copiado.", Toast.LENGTH_SHORT).show(); });
        botao(l, "Repetir o teste", false, v -> testar());
        botao(l, "Fechar o resultado", false, v -> fechar());
        painel.removeAllViews(); painel.addView(l); painel.scrollTo(0, 0);
    }
    private void linhaTeste(LinearLayout l, String n, String v) {
        LinearLayout r = new LinearLayout(c); r.setPadding(0, dp(5), 0, dp(5));
        r.addView(texto(n, 14, SUAVE, false), new LinearLayout.LayoutParams(0, -2, 1));
        TextView x = texto(v, 14, CLARO, true); x.setGravity(Gravity.END); r.addView(x, new LinearLayout.LayoutParams(0, -2, .8f)); l.addView(r);
    }

    /* ---------- painel ---------- */
    private void abrir() {
        montarPainel(); fundo.setOnClickListener(v -> fechar());
        FrameLayout.LayoutParams l = (FrameLayout.LayoutParams) painel.getLayoutParams();
        l.width = Math.min(dp(360), raiz.getWidth() - dp(24)); l.topMargin = l.bottomMargin = dp(12); l.gravity = Gravity.CENTER_VERTICAL | (g().getFloat("ax", 0) > .5f ? Gravity.RIGHT : Gravity.LEFT); l.leftMargin = l.rightMargin = dp(12);
        painel.setLayoutParams(l);
        fundo.setVisibility(View.VISIBLE); painel.setVisibility(View.VISIBLE); alca.setVisibility(View.GONE);
    }
    private void fechar() { verSalas = false; fundo.setVisibility(View.GONE); painel.setVisibility(View.GONE); alca.setVisibility(View.VISIBLE); telaCheia(); }

    private void montarPainel() {
        LinearLayout l = new LinearLayout(c);
        l.setOrientation(LinearLayout.VERTICAL); l.setPadding(dp(16), dp(14), dp(16), dp(16));
        LinearLayout topo = new LinearLayout(c); topo.setGravity(Gravity.CENTER_VERTICAL);
        topo.addView(texto("Ferramentas do mapa", 18, CLARO, true), new LinearLayout.LayoutParams(0, -2, 1));
        TextView x = texto("✕", 18, CLARO, false); x.setGravity(Gravity.CENTER); x.setContentDescription("Fechar as ferramentas"); x.setOnClickListener(v -> fechar());
        topo.addView(x, new LinearLayout.LayoutParams(dp(48), dp(48)));
        l.addView(topo);
        botao(l, "Voltar ao aplicativo", true, v -> p.sairDoModo());

        if (MapaPlugin.ajusta()) {
            int q = qualidade();
            secao(l, "Qualidade do mapa");
            for (int i = 0; i < 3; i++) { final int n = i; opcao(l, QUAL[i], QUALD[i], q == i, v -> { fechar(); if (qualidade() == n) return; g().edit().putInt("qual", n).apply(); aplica(); p.aplicaLeve(); p.web().reload(); }); }
        }
        botao(l, "Testar o desempenho (20 segundos)", false, v -> testar());
        secao(l, "Tela");
        chave(l, "Medidor de fluidez", "Quadros por segundo no botão redondo. Mexa no mapa para medir.", "medidor", false, () -> { raiz.removeCallbacks(medir); if (g().getBoolean("medidor", false)) raiz.post(medir); else { p.web().evaluateJavascript("if(window.__aiq){__aiq.on=0;delete window.__aiq}", null); rosto(-1); } });
        chave(l, "Tela sempre acesa", null, "acesa", true, this::aplica);
        l.addView(texto("Girar a tela", 15, CLARO, false), margem(10));
        segmento(l, new String[] { "Livre", "Deitada", "Em pé" }, g().getInt("giro", 0), i -> { g().edit().putInt("giro", i).apply(); aplica(); montarPainel(); });
        botao(l, "Travar toques", false, v -> { fechar(); travar(true); });

        secao(l, "Sala");
        if (salas.length() > 0) botao(l, verSalas ? "Esconder as salas" : "Trocar de sala", false, v -> { verSalas = !verSalas; montarPainel(); });
        if (verSalas) for (int i = 0; i < salas.length(); i++) {
            JSONObject s = salas.optJSONObject(i); if (s == null) continue;
            final String u = s.optString("u"); if (!MapaPlugin.owlbear(Uri.parse(u))) continue;
            opcao(l, s.optString("n", "Sala"), null, false, v -> { fechar(); p.abrirSala(u); });
        }
        botao(l, "Minhas salas no Owlbear", false, v -> { fechar(); p.abrirSala(MapaPlugin.INICIO); });
        String u = p.web() == null ? null : p.web().getUrl();
        if (u != null && u.contains("/room/")) botao(l, "Convidar para esta sala", false, v -> { fechar(); p.tela().startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "Entre no mapa de Almas Impuras: " + u), "Convidar para o mapa")); });
        botao(l, "Recarregar o mapa", false, v -> { fechar(); p.web().reload(); });
        botao(l, "Abrir no navegador", false, v -> { fechar(); p.fora(Uri.parse(u == null ? MapaPlugin.INICIO : u)); });

        int y = painel.getScrollY();
        painel.removeAllViews(); painel.addView(l); painel.post(() -> painel.scrollTo(0, y));
    }

    private GradientDrawable forma(String cor, int raio, int borda) { GradientDrawable d = new GradientDrawable(); d.setColor(Color.parseColor(cor)); d.setCornerRadius(dp(raio)); d.setStroke(dp(1), borda); return d; }
    private LinearLayout.LayoutParams margem(int topo) { LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(-1, -2); l.topMargin = dp(topo); return l; }
    private TextView texto(String t, int tam, int cor, boolean forte) { TextView v = new TextView(c); v.setText(t); v.setTextSize(tam); v.setTextColor(cor); if (forte) v.setTypeface(Typeface.DEFAULT_BOLD); return v; }
    private void secao(LinearLayout l, String t) { TextView v = texto(t, 13, OURO, true); if (android.os.Build.VERSION.SDK_INT >= 28) v.setAccessibilityHeading(true); l.addView(v, margem(14)); }
    private void botao(LinearLayout l, String t, boolean forte, View.OnClickListener f) {
        TextView b = texto(t, 15, CLARO, forte); b.setGravity(Gravity.CENTER); b.setMinHeight(dp(48)); b.setPadding(dp(12), dp(8), dp(12), dp(8));
        b.setBackground(forma(forte ? "#a5182f" : "#14ffffff", 12, forte ? VINHO : LINHA)); b.setOnClickListener(f); l.addView(b, margem(8));
    }
    private LinearLayout linha(LinearLayout l, String t, String d, boolean on, View.OnClickListener f) {
        LinearLayout r = new LinearLayout(c); r.setGravity(Gravity.CENTER_VERTICAL); r.setMinimumHeight(dp(48)); r.setPadding(dp(12), dp(8), dp(12), dp(8));
        r.setBackground(forma(on ? "#59a5182f" : "#14ffffff", 12, on ? OURO : LINHA));
        LinearLayout tx = new LinearLayout(c); tx.setOrientation(LinearLayout.VERTICAL); tx.addView(texto(t, 15, CLARO, on)); if (d != null) tx.addView(texto(d, 12, SUAVE, false));
        r.addView(tx, new LinearLayout.LayoutParams(0, -2, 1)); r.setOnClickListener(f); l.addView(r, margem(8)); return r;
    }
    private void opcao(LinearLayout l, String t, String d, boolean on, View.OnClickListener f) { LinearLayout r = linha(l, t, d, on, f); r.setSelected(on); if (on) r.addView(texto("✓", 16, OURO, true)); }
    private void chave(LinearLayout l, String t, String d, String k, boolean padrao, Runnable f) {
        boolean on = g().getBoolean(k, padrao);
        LinearLayout r = linha(l, t, d, on, v -> { g().edit().putBoolean(k, !g().getBoolean(k, padrao)).apply(); f.run(); montarPainel(); });
        r.addView(texto(on ? "Ligado" : "Desligado", 13, on ? OURO : SUAVE, true));
    }
    private void segmento(LinearLayout l, String[] op, int sel, IntConsumer f) {
        LinearLayout r = new LinearLayout(c);
        for (int i = 0; i < op.length; i++) {
            final int n = i; TextView b = texto(op[i], 14, CLARO, i == sel); b.setGravity(Gravity.CENTER); b.setSelected(i == sel); b.setBackground(forma(i == sel ? "#59a5182f" : "#14ffffff", 12, i == sel ? OURO : LINHA)); b.setOnClickListener(v -> f.accept(n));
            LinearLayout.LayoutParams p2 = new LinearLayout.LayoutParams(0, dp(48), 1); if (i > 0) p2.leftMargin = dp(8); r.addView(b, p2);
        }
        l.addView(r, margem(6));
    }
}
