package com.palomapp.app;

/** 9/12 · Widget «inv» de la pantalla de inicio. Lo pinta WidgetsPantalla con la foto que deja la app. */
public class WidgetInv extends WidgetsPantalla.Base {
    @Override String tipo() { return "inv"; }
    /** Toques en la cifra (% ↔ €) y en la tarjetita del periodo */
    @Override public void onReceive(android.content.Context ctx, android.content.Intent i) { super.onReceive(ctx, i); WidgetsPantalla.alRecibir(ctx, i); }
}
