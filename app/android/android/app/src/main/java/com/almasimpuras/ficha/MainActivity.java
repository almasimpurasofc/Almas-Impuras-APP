package com.almasimpuras.ficha;

import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

/* Almas Impuras · Ficha: o app do site (pasta www, montada por build.py) dentro do Android.
   As barras do sistema continuam à mostra (é uma ficha, com teclado); o Capacitor passa as margens para o CSS. */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebSettings s = getBridge().getWebView().getSettings();
            s.setTextZoom(100);
            getBridge().getWebView().setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
        }
    }
}
