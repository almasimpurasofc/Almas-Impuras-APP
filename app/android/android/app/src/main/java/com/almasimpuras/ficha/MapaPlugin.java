package com.almasimpuras.ficha;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Message;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.RenderProcessGoneDetail;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.ScriptHandler;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Mapa do Owlbear dentro do aplicativo (0.22.0): um segundo navegador (WebView) por cima da ficha, com uma barra pequena.
   Voltar para a ficha só esconde o mapa: a sala continua carregada e conectada. "Fechar" descarrega.
   Desempenho (0.23.1): com o mapa na frente, a ficha fica invisível e o navegador dela para de desenhar (os dois dividem o mesmo processo);
   dados e avisos continuam chegando. "Leve" na barra = mapa com menos pontos por centímetro (guardado no aparelho, desligado por padrão).
   Modo mapa (0.25.0): só o mapa, em tela cheia, com as ferramentas de ModoMapa.java. A página da ficha é descarregada (os dois navegadores
   dividem o mesmo processo e a mesma memória) e volta pela abertura ao sair do modo.
   O site do Owlbear não tem acesso nenhum à ficha (nenhuma ponte JavaScript é criada neste navegador).
   Do lado da ficha: src/mapa.js (Capacitor.Plugins.MapaOwlbear). */
@CapacitorPlugin(name = "MapaOwlbear")
public class MapaPlugin extends Plugin {
    private LinearLayout caixa;
    private FrameLayout corpo;
    private WebView web;
    private TextView titulo;
    private OnBackPressedCallback voltar;
    private TextView bLeve;
    private ScriptHandler menor;
    private ModoMapa modo; // null = mapa por cima da ficha, com a barra
    private ValueCallback<Uri[]> arquivos;
    private ActivityResultLauncher<Intent> escolher;

    @Override
    public void load() {
        // faltou memória e o Android encerrou o navegador: volta para a abertura, em vez de fechar o aplicativo
        bridge.addWebViewListener(new com.getcapacitor.WebViewListener() {
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                android.widget.Toast.makeText(getContext(), "Faltou memória e a página foi reaberta. No mapa, use Máximo desempenho.", android.widget.Toast.LENGTH_LONG).show();
                getActivity().recreate();
                return true;
            }
        });
        // imagens de mapas e tokens: o seletor de arquivos do Android
        escolher = bridge.registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), r -> {
            if (arquivos == null) return;
            Uri[] l = null;
            Intent d = r.getData();
            if (r.getResultCode() == Activity.RESULT_OK && d != null && d.getClipData() != null) {
                l = new Uri[d.getClipData().getItemCount()];
                for (int i = 0; i < l.length; i++) l[i] = d.getClipData().getItemAt(i).getUri();
            } else {
                l = WebChromeClient.FileChooserParams.parseResult(r.getResultCode(), d);
            }
            arquivos.onReceiveValue(l);
            arquivos = null;
        });
    }

    static final String INICIO = "https://www.owlbear.rodeo/";
    static boolean owlbear(Uri u) {
        String h = u == null || u.getHost() == null ? "" : u.getHost().toLowerCase();
        return "https".equals(u == null ? "" : u.getScheme()) && (h.equals("owlbear.rodeo") || h.endsWith(".owlbear.rodeo") || h.equals("owlbear.app") || h.endsWith(".owlbear.app"));
    }

    @PluginMethod
    public void abrir(PluginCall call) {
        String url = call.getString("url", "");
        Uri u = Uri.parse(url == null ? "" : url);
        if (!url.isEmpty() && !owlbear(u)) { call.reject("Endereço que não é do Owlbear."); return; }
        getActivity().runOnUiThread(() -> {
            if (modo != null) { call.reject("O modo mapa está aberto."); return; }
            boolean novo = web == null;
            if (novo) montar();
            if (novo || (!url.isEmpty() && !mesma(web.getUrl(), url))) web.loadUrl(url.isEmpty() ? INICIO : url);
            mostrar(true);
            call.resolve();
        });
    }

    /* só o mapa: {url, salas:[{u,n}]} */
    @PluginMethod
    public void modo(PluginCall call) {
        String url = call.getString("url", "");
        if (url == null) url = "";
        if (!url.isEmpty() && !owlbear(Uri.parse(url))) { call.reject("Endereço que não é do Owlbear."); return; }
        final String alvo = url.isEmpty() ? INICIO : url;
        final com.getcapacitor.JSArray salas = call.getArray("salas", new com.getcapacitor.JSArray());
        getActivity().runOnUiThread(() -> {
            call.resolve(); // antes de descarregar a ficha, que é quem espera a resposta
            descarregar();
            modo = new ModoMapa(this, salas);
            montar();
            web.loadUrl(alvo);
            mostrar(true);
            modo.entrar(corpo);
            WebView ficha = bridge.getWebView();
            ficha.setVisibility(View.GONE);
            ficha.loadUrl("about:blank");
        });
    }

    /* volta ao aplicativo: descarrega o mapa e abre a ficha de novo, pela abertura */
    void sairDoModo() {
        if (modo == null) return;
        String u = web == null ? null : web.getUrl();
        if (u != null && u.contains("/room/")) guardado().edit().putString("ultima", u).apply();
        modo.sair(); modo = null;
        descarregar();
        WebView ficha = bridge.getWebView();
        ficha.onResume();
        ficha.loadUrl(bridge.getAppUrl());
    }

    @PluginMethod
    public void fechar(PluginCall call) { getActivity().runOnUiThread(() -> { descarregar(); call.resolve(); }); }

    @PluginMethod
    public void estado(PluginCall call) { getActivity().runOnUiThread(() -> {
        JSObject o = situacao();
        o.put("ultima", guardado().getString("ultima", "")); // última sala do modo mapa: entra nas "abertas neste aparelho"
        guardado().edit().remove("ultima").apply();
        call.resolve(o);
    }); }

    private JSObject situacao() {
        JSObject o = new JSObject();
        o.put("ligado", web != null);
        o.put("visivel", caixa != null && caixa.getVisibility() == View.VISIBLE);
        o.put("url", web == null || web.getUrl() == null ? "" : web.getUrl());
        return o;
    }
    private void avisa() { notifyListeners("mudou", situacao()); }

    /* a mesma sala, com ou sem "www." e o nome no fim: não recarrega */
    private static boolean mesma(String a, String b) {
        if (a == null || b == null) return false;
        Uri x = Uri.parse(a), y = Uri.parse(b);
        java.util.List<String> p = x.getPathSegments(), q = y.getPathSegments();
        if (p.size() > 1 && q.size() > 1 && p.get(0).equals("room") && q.get(0).equals("room")) return p.get(1).equals(q.get(1));
        return p.equals(q);
    }

    private int dp(float v) { return Math.round(v * getContext().getResources().getDisplayMetrics().density); }

    private TextView botao(String txt, String fala, View.OnClickListener f) {
        TextView b = new TextView(getContext());
        b.setText(txt); b.setContentDescription(fala); b.setTextColor(Color.parseColor("#f3e6d6")); b.setTextSize(15);
        b.setGravity(Gravity.CENTER); b.setMinWidth(dp(48)); b.setMinHeight(dp(48)); b.setPadding(dp(12), 0, dp(12), 0);
        b.setClickable(true); b.setFocusable(true); b.setOnClickListener(f);
        return b;
    }

    private void barra() {
        LinearLayout barra = new LinearLayout(getContext());
        barra.setGravity(Gravity.CENTER_VERTICAL);
        barra.addView(botao("‹ Ficha", "Voltar à ficha", v -> mostrar(false)));
        titulo = new TextView(getContext());
        titulo.setTextColor(Color.parseColor("#c3aa9c")); titulo.setTextSize(13); titulo.setSingleLine(true);
        titulo.setEllipsize(android.text.TextUtils.TruncateAt.END); titulo.setGravity(Gravity.CENTER);
        barra.addView(titulo, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            bLeve = botao("Leve", "", v -> { guardado().edit().putBoolean("leve", !leve()).apply(); aplicaLeve(); web.reload();
                android.widget.Toast.makeText(getContext(), leve() ? "Mapa leve: menos nítido, mais fluido." : "Mapa na nitidez normal.", android.widget.Toast.LENGTH_SHORT).show(); });
            barra.addView(bLeve);
        }
        barra.addView(botao("⟳", "Recarregar o mapa", v -> web.reload()));
        barra.addView(botao("↗", "Abrir no navegador", v -> fora(Uri.parse(web.getUrl() == null ? INICIO : web.getUrl()))));
        barra.addView(botao("✕", "Fechar o mapa", v -> descarregar()));
        caixa.addView(barra, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(48)));
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void montar() {
        caixa = new LinearLayout(getContext());
        caixa.setOrientation(LinearLayout.VERTICAL);
        caixa.setBackgroundColor(Color.parseColor("#0d0608"));
        caixa.setClickable(true); // os toques não passam para a ficha, que fica atrás

        if (modo == null) barra();

        corpo = new FrameLayout(getContext());
        caixa.addView(corpo, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        web = new WebView(getActivity());
        web.setBackgroundColor(Color.parseColor("#0d0608"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(true); s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true); s.setTextZoom(100);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true); // as extensões da sala abrem dentro da página
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
        if (android.os.Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        aplicaLeve();
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String e = r.getUrl().getScheme();
                if ("https".equals(e) || "about".equals(e) || "blob".equals(e) || "data".equals(e)) return false;
                if (r.isForMainFrame()) fora(r.getUrl());
                return true;
            }
            @Override public void doUpdateVisitedHistory(WebView v, String url, boolean recarga) { rotulo(); avisa(); }
            @Override public void onPageFinished(WebView v, String url) { rotulo(); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (modo != null) { modo.sair(); modo = null; } descarregar(); return true; } // faltou memória: a ficha continua
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onReceivedTitle(WebView v, String t) { rotulo(); }
            @Override public boolean onCreateWindow(WebView v, boolean dialogo, boolean toque, Message msg) {
                // link que abre em outra janela: Owlbear fica aqui, o resto vai para o navegador
                WebView t = new WebView(getActivity());
                t.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                        if (owlbear(r.getUrl())) web.loadUrl(r.getUrl().toString()); else fora(r.getUrl());
                        w.post(w::destroy);
                        return true;
                    }
                });
                ((WebView.WebViewTransport) msg.obj).setWebView(t);
                msg.sendToTarget();
                return true;
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (arquivos != null) arquivos.onReceiveValue(null);
                arquivos = cb;
                try {
                    Intent i = p.createIntent();
                    if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    escolher.launch(i);
                } catch (ActivityNotFoundException e) { arquivos = null; return false; }
                return true;
            }
        });
        corpo.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        ViewGroup raiz = getActivity().findViewById(android.R.id.content);
        raiz.addView(caixa, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        ViewCompat.setOnApplyWindowInsetsListener(caixa, (v, ins) -> { margens(); return ins; });
        caixa.addOnLayoutChangeListener((v, a, b, c, d, e, f, g, h) -> margens());

        voltar = new OnBackPressedCallback(false) { @Override public void handleOnBackPressed() { if (modo != null) modo.voltar(); else mostrar(false); } };
        getActivity().getOnBackPressedDispatcher().addCallback(voltar);
    }

    /* menos pontos: dentro da sala, a página enxerga uma tela de no máximo 1,5 (ou 1) ponto por pixel e desenha bem menos (os aparelhos têm
       de 1,5 a 3,5). No modo mapa sai também o desfoque dos painéis do Owlbear, refeito a cada quadro sobre o mapa. Só o mapa perde
       nitidez: textos e botões continuam iguais. Precisa recarregar a página para valer. */
    android.content.SharedPreferences guardado() { return getContext().getSharedPreferences("mapa", android.content.Context.MODE_PRIVATE); }
    private boolean leve() { return guardado().getBoolean("leve", false); }
    static boolean ajusta() { return WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT); }
    void aplicaLeve() {
        if (web == null || !ajusta()) return;
        if (menor != null) { menor.remove(); menor = null; }
        int q = modo != null ? modo.qualidade() : leve() ? 1 : 0;
        if (q > 0) menor = WebViewCompat.addDocumentStartJavaScript(web,
            "(()=>{const d=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');if(d&&d.get){const g=d.get;Object.defineProperty(window,'devicePixelRatio',{configurable:true,enumerable:true,get(){const r=g.call(window);return location.pathname.startsWith('/room/')?Math.min(r," + (q == 1 ? "1.5" : "1") + "):r}})}"
            + (modo == null ? "" : "try{const c=new CSSStyleSheet();c.replaceSync('*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,c]}catch(e){}")
            + "})()",
            new java.util.HashSet<>(java.util.Arrays.asList("https://www.owlbear.rodeo", "https://owlbear.rodeo")));
        if (bLeve == null) return;
        bLeve.setTextColor(Color.parseColor(leve() ? "#e9c27a" : "#8f7c72"));
        bLeve.setContentDescription(leve() ? "Mapa leve ligado" : "Mapa leve desligado");
    }

    WebView web() { return web; }
    void abrirSala(String u) { if (web != null) web.loadUrl(u); }
    Activity tela() { return getActivity(); }

    /* barra de status, recorte da câmera e teclado */
    private void margens() {
        if (caixa == null) return;
        WindowInsetsCompat w = ViewCompat.getRootWindowInsets(caixa);
        if (w == null) return;
        Insets i = w.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
        int[] l = new int[2]; caixa.getLocationInWindow(l);
        int topo = Math.max(0, i.top - l[1]), pe = Math.max(0, i.bottom - Math.max(0, caixa.getRootView().getHeight() - l[1] - caixa.getHeight()));
        if (caixa.getPaddingTop() != topo || caixa.getPaddingBottom() != pe || caixa.getPaddingLeft() != i.left || caixa.getPaddingRight() != i.right)
            caixa.post(() -> { if (caixa != null) caixa.setPadding(i.left, topo, i.right, pe); });
    }

    /* de qual site é a página: importante saber quando se escreve uma senha */
    private void rotulo() {
        if (web == null) return;
        String h = web.getUrl() == null ? null : Uri.parse(web.getUrl()).getHost();
        if (modo != null) modo.site(h, web.getUrl() == null || owlbear(Uri.parse(web.getUrl())));
        if (titulo == null) return;
        titulo.setText(h == null ? "Mapa" : h.replaceFirst("^www\\.", ""));
    }

    private void mostrar(boolean sim) {
        if (caixa == null) return;
        caixa.setVisibility(sim ? View.VISIBLE : View.GONE);
        voltar.setEnabled(sim);
        bridge.getWebView().setVisibility(sim ? View.INVISIBLE : View.VISIBLE); // a ficha não gasta desenho atrás do mapa
        if (sim) { caixa.bringToFront(); caixa.requestApplyInsets(); web.requestFocus(); }
        else {
            android.view.inputmethod.InputMethodManager t = (android.view.inputmethod.InputMethodManager) getContext().getSystemService(android.content.Context.INPUT_METHOD_SERVICE);
            if (t != null) t.hideSoftInputFromWindow(caixa.getWindowToken(), 0);
            bridge.getWebView().requestFocus();
        }
        avisa();
    }

    private void descarregar() {
        if (web == null) return;
        if (voltar != null) voltar.remove();
        if (caixa.getParent() instanceof ViewGroup) ((ViewGroup) caixa.getParent()).removeView(caixa);
        corpo.removeAllViews();
        web.destroy();
        if (bridge.getWebView() != null) bridge.getWebView().setVisibility(View.VISIBLE);
        bLeve = null; menor = null;
        web = null; caixa = null; corpo = null; titulo = null; voltar = null;
        CookieManager.getInstance().flush();
        avisa();
    }

    void fora(Uri u) {
        try { getActivity().startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
        catch (ActivityNotFoundException e) { /* nenhum aplicativo abre esse endereço */ }
    }

    @Override
    protected void handleOnDestroy() { if (web != null) descarregar(); }
    @Override
    protected void handleOnPause() { CookieManager.getInstance().flush(); if (web != null) web.onPause(); }
    @Override
    protected void handleOnResume() { if (web != null) web.onResume(); if (modo != null) modo.telaCheia(); }
}
