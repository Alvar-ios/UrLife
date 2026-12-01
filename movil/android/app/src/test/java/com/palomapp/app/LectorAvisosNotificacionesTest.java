package com.palomapp.app;

import org.junit.Test;
import java.util.ArrayList;
import java.util.List;
import static org.junit.Assert.*;

/** 01/12: intereses y dividendos de valores, «mensual» que no bloquea, saldos y movimientos sin clasificar. Textos INVENTADOS. */
public class LectorAvisosNotificacionesTest {
    private final List<String> fallos = new ArrayList<>();
    private void es(String pkg, String t, String x, double imp, boolean entra, String tipo) {
        LectorAvisos.Movimiento m = LectorAvisos.leer(pkg, t, x);
        String caso = "[" + t + " | " + x + "]";
        if (m == null) { fallos.add("NO LEE " + caso); return; }
        if (Math.abs(m.importe - imp) > 0.001) fallos.add("IMPORTE " + m.importe + " (esperado " + imp + ") " + caso);
        if (m.entra != entra) fallos.add("SIGNO " + caso);
        if (!m.tipo.equals(tipo)) fallos.add("TIPO " + m.tipo + " (esperado " + tipo + ") " + caso);
    }
    private void nada(String pkg, String t, String x) {
        LectorAvisos.Movimiento m = LectorAvisos.leer(pkg, t, x);
        if (m != null) fallos.add("APUNTA LO QUE NO ES (" + m + ") [" + t + " | " + x + "]");
    }
    private void saldo(String pkg, String t, String x, double imp) {
        LectorAvisos.Movimiento m = LectorAvisos.saldo(pkg, t, x);
        String caso = "[" + t + " | " + x + "]";
        if (m == null) { fallos.add("NO ES SALDO " + caso); return; }
        if (Math.abs(m.importe - imp) > 0.001 || !m.tipo.equals("saldo")) fallos.add("SALDO MAL " + m + " " + caso);
    }
    private void sinClasificar(String pkg, String t, String x, double imp) {
        LectorAvisos.Movimiento m = LectorAvisos.sinClasificar(pkg, t, x);
        String caso = "[" + t + " | " + x + "]";
        if (m == null) { fallos.add("NO SIN CLASIFICAR " + caso); return; }
        if (Math.abs(m.importe - imp) > 0.001 || !m.tipo.equals("sinClasificar")) fallos.add("SIN CLASIFICAR MAL " + m + " " + caso);
    }

    @Test public void interesDeValoresSeLee() {
        // el caso real de Trade Republic: «interés» con tilde y «pago mensual» no bloquea
        es("de.traderepublic.app", "Trade Republic", "Obtuviste 0,88 € de interés · Has recibido tu pago mensual.", 0.88, true, "intereses");
        es("de.traderepublic.app", "Trade Republic", "Has recibido 2,40 € de intereses de tu cuenta.", 2.40, true, "intereses");
    }

    @Test public void dividendoConAccionesSeLee() {
        es("de.traderepublic.app", "Trade Republic", "Has recibido un dividendo de 2,40 € de tus acciones de Apple.", 2.40, true, "dividendo");
    }

    @Test public void compraYVentaDeValoresSigueSinApuntarse() {
        nada("de.traderepublic.app", "Trade Republic", "Orden de compra ejecutada: 3 acciones de Apple por 540,00 €");
        nada("de.traderepublic.app", "Trade Republic", "Venta ejecutada: 2 participaciones de un ETF por 120,00 €");
    }

    @Test public void mensualSigueBloqueandoResumenes() {
        nada("es.bancoejemplo", "Banco", "Tu resumen mensual ya está disponible. Entra para verlo.");
        nada("es.bancoejemplo", "Banco", "Tu extracto mensual de la cuenta ya está listo.");
    }

    @Test public void nominaSantanderSinDireccionNoSeApuntaSinoSinClasificar() {
        nada("es.santander", "Santander", "Ha habido un movimiento de 1424.99 EUR en tu cuenta.");
        sinClasificar("es.santander", "Santander", "Ha habido un movimiento de 1424.99 EUR en tu cuenta.", 1424.99);
    }

    @Test public void saldoNoEsMovimientoPeroSeDetecta() {
        nada("es.santander", "Santander", "Te quedan 354,06 € en tu cuenta.");
        saldo("es.santander", "Santander", "Te quedan 354,06 € en tu cuenta.", 354.06);
        // un cargo que trae el saldo sigue siendo un cargo
        nada("es.santander", "Santander", "Compra de 12,50 € en MERCADONA. Te quedan 354,06 €.") ;
    }

    @Test public void sinClasificarNoSeDetectaEnAvisosSinMovimiento() {
        LectorAvisos.Movimiento m = LectorAvisos.sinClasificar("es.bancoejemplo", "Banco", "Tu tarjeta cumple años pronto.");
        if (m != null) fallos.add("SIN CLASIFICAR DE MÁS " + m);
    }

    @Test public void todoBien() {
        if (!fallos.isEmpty()) throw new AssertionError(String.join("\n", fallos));
    }
}
