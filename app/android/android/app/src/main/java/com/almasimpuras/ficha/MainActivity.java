package com.almasimpuras.ficha;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

/* Almas Impuras · Ficha: o app do site (pasta www, montada por build.py) dentro do Android.
   As barras do sistema continuam à mostra (é uma ficha, com teclado); o Capacitor passa as margens para o CSS. */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TelaMapaPlugin.class); // tela cheia e acesa enquanto o mapa está à frente
        // reaberto pelos aplicativos recentes, ou refeito pelo Android: o link de convite antigo não entra na sala outra vez
        if (savedInstanceState != null || (getIntent() != null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0)) setIntent(new Intent(Intent.ACTION_MAIN));
        super.onCreate(savedInstanceState);
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebSettings s = getBridge().getWebView().getSettings();
            s.setTextZoom(100);
            getBridge().getWebView().setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
            // sem a barra de rolagem do Android: a ficha desenha a sua, na cor do tema (src/config.js, #rolagem)
            getBridge().getWebView().setVerticalScrollBarEnabled(false);
            getBridge().getWebView().setHorizontalScrollBarEnabled(false);
        }
    }
}
