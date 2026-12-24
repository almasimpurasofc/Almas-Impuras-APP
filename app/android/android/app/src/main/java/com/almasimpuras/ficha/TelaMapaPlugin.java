package com.almasimpuras.ficha;

import android.view.Window;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.WebViewListener;
import com.getcapacitor.annotation.CapacitorPlugin;

/* O mapa (pasta vtt/ do site) é uma página do próprio aplicativo. Daqui ele só pede a tela cheia, sempre acesa, enquanto está à frente.
   Quem chama: src/mapa.js (mapa por cima da ficha) e mapa/src/casco.js (Modo mapa). */
@CapacitorPlugin(name = "TelaMapa")
public class TelaMapaPlugin extends Plugin {
    @Override
    public void load() {
        // faltou memória e o Android encerrou o navegador: volta para a abertura, em vez de fechar o aplicativo
        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                Toast.makeText(getContext(), "Faltou memória e a página foi reaberta. No mapa, use Máximo desempenho.", Toast.LENGTH_LONG).show();
                getActivity().recreate();
                return true;
            }
        });
    }

    @PluginMethod
    public void liga(PluginCall call) {
        tela(true);
        call.resolve();
    }

    @PluginMethod
    public void desliga(PluginCall call) {
        tela(false);
        call.resolve();
    }

    private void tela(boolean cheia) {
        getActivity().runOnUiThread(() -> {
            Window w = getActivity().getWindow();
            WindowInsetsControllerCompat i = WindowCompat.getInsetsController(w, w.getDecorView());
            if (cheia) {
                w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                i.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                i.hide(WindowInsetsCompat.Type.systemBars());
            } else {
                w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                i.show(WindowInsetsCompat.Type.systemBars());
            }
        });
    }
}
