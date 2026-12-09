import WidgetKit
import SwiftUI
import AppIntents

/*
 Widgets de PalomApp para la pantalla de inicio del iPhone (25/11/2026, docs/49 B1+B2).
 - «Te queda este mes» (pequeño y mediano): lee el resumen que dejó la app en la cajita compartida (App Group).
 - «Apuntar gasto» (pequeño): abre PalomApp directamente en un gasto nuevo (palomapp://gasto).
 Aspecto: oscuro como el de Android; en claro, papel claro con el violeta de la paleta de la app.
*/

// MARK: - Colores

extension Color {
    init(hex: UInt32) {
        self.init(.sRGB, red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255, opacity: 1)
    }
    static func dinamico(claro: UInt32, oscuro: UInt32) -> Color {
        Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(Color(hex: oscuro)) : UIColor(Color(hex: claro)) })
    }
}

enum Paleta {
    static let fondo = Color.dinamico(claro: 0xF7F5FB, oscuro: 0x16161E)
    static let texto = Color.dinamico(claro: 0x16161E, oscuro: 0xFFFFFF)
    static let suave = Color.dinamico(claro: 0x5B5B6B, oscuro: 0xB4B4C4)
    static let acento = Color.dinamico(claro: 0x6D3FE0, oscuro: 0xFFC93C)
    static let sobreAcento = Color.dinamico(claro: 0xFFFFFF, oscuro: 0x16161E)
    static let negativo = Color.dinamico(claro: 0xB3261E, oscuro: 0xFF8A8A)
    static let pista = Color.dinamico(claro: 0xE3DEF0, oscuro: 0x2C2C38)
    static let positivo = Color.dinamico(claro: 0x13795A, oscuro: 0x4ADE80)
    static let tarjeta = Color.dinamico(claro: 0xFFFFFF, oscuro: 0x22222C)
}

extension Color {
    /// «#RRGGBB» de la foto; si no se entiende, gris
    static func web(_ s: String?) -> Color {
        guard let s = s, s.count == 7, s.hasPrefix("#"), let n = UInt32(s.dropFirst(), radix: 16) else { return Color(hex: 0xA3A7B3) }
        return Color(hex: n)
    }
}

extension View {
    /// iOS 17 pide el fondo «del contenedor»; en iOS 16 se pinta a mano
    @ViewBuilder func fondoWidget() -> some View {
        if #available(iOS 17.0, *) { self.containerBackground(Paleta.fondo, for: .widget) }
        else { self.padding(14).background(Paleta.fondo) }
    }
}

// MARK: - Te queda este mes

struct EntradaQueda: TimelineEntry {
    let date: Date
    let resumen: ResumenGuardado
}

struct ProveedorQueda: TimelineProvider {
    func leer() -> ResumenGuardado { WidgetAlmacen.leer(de: UserDefaults(suiteName: WidgetClaves.grupo)) }
    func placeholder(in context: Context) -> EntradaQueda { EntradaQueda(date: Date(), resumen: .ejemplo) }
    func getSnapshot(in context: Context, completion: @escaping (EntradaQueda) -> Void) {
        completion(EntradaQueda(date: Date(), resumen: context.isPreview ? .ejemplo : leer()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<EntradaQueda>) -> Void) {
        let ahora = Date(), r = leer()
        // una entrada para ahora y otra a medianoche (cambia el día: la barra avanza y, si acabó el mes, «Empieza un mes nuevo»)
        let medianoche = Calendar.current.nextDate(after: ahora, matching: DateComponents(hour: 0, minute: 0, second: 5), matchingPolicy: .nextTime) ?? ahora.addingTimeInterval(6 * 3600)
        let entradas = [EntradaQueda(date: ahora, resumen: r), EntradaQueda(date: medianoche, resumen: r)]
        completion(Timeline(entries: entradas, policy: .after(ahora.addingTimeInterval(3 * 3600))))
    }
}

struct VistaQueda: View {
    @Environment(\.widgetFamily) var familia
    let entrada: EntradaQueda

    var body: some View {
        let v = WidgetDatos.calcular(entrada.resumen, hoy: WidgetDatos.iso(entrada.date))
        let grande = familia == .systemMedium
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 6) {
                Text(v.texto).font(.system(size: 12)).foregroundColor(Paleta.suave).lineLimit(1)
                Spacer(minLength: 0)
                if !v.mes.isEmpty { Text(v.mes).font(.system(size: 12, weight: .bold)).foregroundColor(Paleta.acento).lineLimit(1) }
            }
            Spacer(minLength: 0)
            Text(v.cifra)
                .font(.system(size: grande ? 40 : 28, weight: .bold, design: .rounded))
                .minimumScaleFactor(0.4).lineLimit(1)
                .foregroundColor(v.negativo ? Paleta.negativo : Paleta.texto)
                .privacySensitive() // con el móvil bloqueado el sistema tapa la cifra
            if v.barra >= 0 {
                if grande, v.diasQuedan >= 0 {
                    Text(WidgetDatos.diasTexto(v.diasQuedan)).font(.system(size: 12)).foregroundColor(Paleta.suave).lineLimit(1)
                }
                Barra(parte: Double(v.barra) / 1000)
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(v.descripcion)
        .widgetURL(URL(string: "\(WidgetClaves.esquema)://inicio"))
        .fondoWidget()
    }
}

struct Barra: View {
    let parte: Double
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Paleta.pista)
                Capsule().fill(Paleta.acento).frame(width: max(6, g.size.width * CGFloat(min(1, max(0, parte)))))
            }
        }
        .frame(height: 6)
    }
}

struct QuedaWidget: Widget {
    let kind = "es.palomapp.finanzas.queda"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorQueda()) { VistaQueda(entrada: $0) }
            .configurationDisplayName("Te queda este mes")
            .description("Lo que te queda este mes y cuánto mes ha pasado.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// MARK: - Apuntar gasto

struct EntradaGasto: TimelineEntry { let date: Date }

struct ProveedorGasto: TimelineProvider {
    func placeholder(in context: Context) -> EntradaGasto { EntradaGasto(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (EntradaGasto) -> Void) { completion(EntradaGasto(date: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<EntradaGasto>) -> Void) {
        completion(Timeline(entries: [EntradaGasto(date: Date())], policy: .never)) // no cambia nunca
    }
}

struct VistaGasto: View {
    var body: some View {
        VStack(spacing: 8) {
            ZStack {
                Circle().fill(Paleta.acento)
                Image(systemName: "plus").font(.system(size: 26, weight: .bold)).foregroundColor(Paleta.sobreAcento)
            }
            .frame(width: 56, height: 56)
            Text("Gasto").font(.system(size: 15, weight: .semibold)).foregroundColor(Paleta.texto)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Apuntar un gasto en PalomApp")
        .widgetURL(URL(string: "\(WidgetClaves.esquema)://gasto"))
        .fondoWidget()
    }
}

struct GastoWidget: Widget {
    let kind = "es.palomapp.finanzas.gasto"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorGasto()) { _ in VistaGasto() }
            .configurationDisplayName("Apuntar gasto")
            .description("Apunta un gasto en dos toques.")
            .supportedFamilies([.systemSmall])
    }
}

// MARK: - 9/12 · Los 5 widgets nuevos (En qué gastas, Inversiones, Últimos movimientos, Juntos, Tu semana)
// Leen la «foto» que deja la app (WidgetFoto en WidgetDatos.swift). Pequeño, mediano y grande. Tocar el widget abre su pantalla
// (palomapp://gastos, inv, ultimos, juntos, semana); en Inversiones, con iOS 17, la cifra cambia % ↔ € y la tarjetita el periodo.

struct EntradaFoto: TimelineEntry {
    let date: Date
    let sesion: Bool
    let foto: WidgetFoto
    let invPer: String
    let invModo: String
}

struct ProveedorFoto: TimelineProvider {
    func leer(_ fecha: Date) -> EntradaFoto {
        let d = UserDefaults(suiteName: WidgetClaves.grupo)
        let r = WidgetAlmacen.leer(de: d)
        return EntradaFoto(date: fecha, sesion: r.sesion, foto: r.sesion ? WidgetAlmacen.leerFoto(de: d) : .vacia,
                           invPer: d?.string(forKey: WidgetClaves.invPer) ?? "1m", invModo: d?.string(forKey: WidgetClaves.invModo) ?? "pct")
    }
    func placeholder(in context: Context) -> EntradaFoto { EntradaFoto(date: Date(), sesion: true, foto: FotoEjemplo.foto, invPer: "1m", invModo: "pct") }
    func getSnapshot(in context: Context, completion: @escaping (EntradaFoto) -> Void) {
        completion(context.isPreview ? placeholder(in: context) : leer(Date()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<EntradaFoto>) -> Void) {
        let ahora = Date()
        completion(Timeline(entries: [leer(ahora)], policy: .after(ahora.addingTimeInterval(3600))))
    }
}

/// Datos inventados para la galería de widgets
enum FotoEjemplo {
    static let foto: WidgetFoto = {
        let json = ##"{"gastos":{"mes":"Diciembre","total":"642 €","cats":[{"n":"Supermercado","c":"#2F9E6E","v":"220 €","p":0.34},{"n":"Restaurantes","c":"#D9534F","v":"160 €","p":0.25},{"n":"Transporte","c":"#3B82F6","v":"110 €","p":0.17},{"n":"Ocio","c":"#A855F7","v":"90 €","p":0.14},{"n":"Otras","c":"#A3A7B3","v":"62 €","p":0.1}]},"ultimos":[{"d":"Mercadona","cat":"Supermercado","c":"#2F9E6E","ic":"cart","imp":"−23,40 €","f":"Hoy"},{"d":"Cena","cat":"Restaurantes","c":"#D9534F","ic":"fork","imp":"−38,00 €","f":"Ayer"},{"d":"Nómina","cat":"Nómina","c":"#2FB67C","ic":"cash","imp":"+1.450,00 €","ing":true,"f":"1 dic"}],"juntos":{"debes":"12,50 €","teDeben":"40,00 €","nDebes":1,"nTeDeben":2,"personas":[{"n":"Ana","ini":"A","c":"#6D5BF0","s":"+25,00 €","bien":true,"t":"te debe"},{"n":"Luis","ini":"L","c":"#13795A","s":"+15,00 €","bien":true,"t":"te debe"},{"n":"Marta","ini":"M","c":"#B83F6E","s":"−12,50 €","bien":false,"t":"le debes"}],"grupos":[{"n":"Piso","s":"+27,50 €","bien":true}]},"semana":{"etq":"8–14 dic","dias":[{"l":"L","d":8,"pasado":true},{"l":"M","d":9,"hoy":true,"c":["#8B7CF6"]},{"l":"X","d":10},{"l":"J","d":11,"c":["#E7A33E"]},{"l":"V","d":12},{"l":"S","d":13,"c":["#8B7CF6","#2FB67C"]},{"l":"D","d":14}],"prox":[{"cuando":"Hoy","t":"Llamar al seguro","c":"#8B7CF6"},{"cuando":"Jueves","t":"Recibo de la luz","c":"#E7A33E"},{"cuando":"Sábado","t":"Cena con amigos","c":"#8B7CF6"}]},"inv":{"per":{"1m":{"l":"Mes","pct":"+2,14 %","eur":"+84 €","bienPct":true,"bienEur":true,"pts":[0,0.1,0.05,0.3,0.25,0.5,0.45,0.7,0.65,0.9,1],"cero":0}},"valor":"3.940 €"}}"##
        return (try? JSONDecoder().decode(WidgetFoto.self, from: Data(json.utf8))) ?? .vacia
    }()
}

/// Cabecera común: icono, nombre y algo a la derecha
struct CabeceraW: View {
    let icono: String, titulo: String
    var dcha: String = ""
    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: icono).font(.system(size: 12, weight: .semibold)).foregroundColor(Paleta.acento)
            Text(titulo).font(.system(size: 12, weight: .semibold)).foregroundColor(Paleta.suave).lineLimit(1)
            Spacer(minLength: 4)
            if !dcha.isEmpty { Text(dcha).font(.system(size: 12, weight: .bold)).foregroundColor(Paleta.acento).lineLimit(1) }
        }
    }
}

/// Mensaje cuando no hay nada que enseñar
struct VacioW: View {
    let icono: String, titulo: String, texto: String
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            CabeceraW(icono: icono, titulo: titulo)
            Spacer(minLength: 0)
            Text(texto).font(.system(size: 13)).foregroundColor(Paleta.suave).lineLimit(3)
            Spacer(minLength: 0)
        }
    }
}

/// Envoltura común: fondo, enlace y descripción para VoiceOver
struct MarcoW<C: View>: View {
    let enlace: String, descripcion: String
    @ViewBuilder let contenido: () -> C
    var body: some View {
        contenido()
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .widgetURL(URL(string: "\(WidgetClaves.esquema)://\(enlace)"))
            .accessibilityLabel(descripcion)
            .fondoWidget()
    }
}

// MARK: En qué gastas

struct AnilloW: View {
    let cats: [FotoCat]
    var grosor: CGFloat = 10
    var body: some View {
        ZStack {
            Circle().stroke(Paleta.pista, lineWidth: grosor)
            ForEach(Array(cats.enumerated()), id: \.offset) { i, c in
                let ini = cats.prefix(i).reduce(0.0) { $0 + ($1.p ?? 0) }, p = c.p ?? 0
                Circle().trim(from: CGFloat(ini), to: CGFloat(max(ini, ini + p - 0.008)))
                    .stroke(Color.web(c.c), style: StrokeStyle(lineWidth: grosor, lineCap: .butt))
                    .rotationEffect(.degrees(-90))
            }
        }
    }
}

struct FilaCatW: View {
    let c: FotoCat
    var barra = false
    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(spacing: 6) {
                Circle().fill(Color.web(c.c)).frame(width: 8, height: 8)
                Text(c.n ?? "").font(.system(size: 12, weight: .medium)).foregroundColor(Paleta.texto).lineLimit(1)
                Spacer(minLength: 4)
                Text(c.v ?? "").font(.system(size: 12, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(1).privacySensitive()
            }
            if barra {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Paleta.pista)
                        Capsule().fill(Color.web(c.c)).frame(width: max(4, g.size.width * CGFloat(min(1, max(0, c.p ?? 0)))))
                    }
                }.frame(height: 5)
            }
        }
    }
}

struct VistaGastosW: View {
    @Environment(\.widgetFamily) var familia
    let e: EntradaFoto
    var body: some View {
        let g = e.foto.gastos, cats = g?.cats ?? []
        MarcoW(enlace: "gastos", descripcion: "En qué gastas" + ((g?.total ?? "").isEmpty ? "" : ": " + (g?.total ?? ""))) {
            if !e.sesion { VacioW(icono: "chart.pie", titulo: "En qué gastas", texto: "Abre PalomApp") }
            else if cats.isEmpty { VacioW(icono: "chart.pie", titulo: "En qué gastas", texto: "Aún no hay gastos en " + (g?.mes ?? "este mes").lowercased() + ".") }
            else if familia == .systemSmall {
                VStack(spacing: 6) {
                    CabeceraW(icono: "chart.pie", titulo: g?.mes ?? "")
                    ZStack {
                        AnilloW(cats: cats, grosor: 11)
                        Text(g?.total ?? "").font(.system(size: 15, weight: .bold, design: .rounded)).foregroundColor(Paleta.texto).minimumScaleFactor(0.5).lineLimit(1).padding(.horizontal, 14).privacySensitive()
                    }
                }
            } else if familia == .systemMedium {
                VStack(alignment: .leading, spacing: 6) {
                    CabeceraW(icono: "chart.pie", titulo: "En qué gastas", dcha: g?.mes ?? "")
                    HStack(spacing: 14) {
                        ZStack {
                            AnilloW(cats: cats, grosor: 10)
                            Text(g?.total ?? "").font(.system(size: 13, weight: .bold, design: .rounded)).foregroundColor(Paleta.texto).minimumScaleFactor(0.5).lineLimit(1).padding(.horizontal, 12).privacySensitive()
                        }.frame(width: 96, height: 96)
                        VStack(alignment: .leading, spacing: 7) { ForEach(Array(cats.prefix(4).enumerated()), id: \.offset) { _, c in FilaCatW(c: c) } }
                    }
                }
            } else {
                VStack(alignment: .leading, spacing: 10) {
                    CabeceraW(icono: "chart.pie", titulo: "En qué gastas", dcha: g?.mes ?? "")
                    HStack {
                        Spacer()
                        ZStack {
                            AnilloW(cats: cats, grosor: 14)
                            VStack(spacing: 2) {
                                Text("Gastado").font(.system(size: 11)).foregroundColor(Paleta.suave)
                                Text(g?.total ?? "").font(.system(size: 20, weight: .bold, design: .rounded)).foregroundColor(Paleta.texto).minimumScaleFactor(0.5).lineLimit(1).privacySensitive()
                            }.padding(.horizontal, 18)
                        }.frame(width: 140, height: 140)
                        Spacer()
                    }
                    VStack(alignment: .leading, spacing: 8) { ForEach(Array(cats.prefix(6).enumerated()), id: \.offset) { _, c in FilaCatW(c: c, barra: true) } }
                    Spacer(minLength: 0)
                }
            }
        }
    }
}

struct GastosW: Widget {
    let kind = "es.palomapp.finanzas.gastos"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorFoto()) { VistaGastosW(e: $0) }
            .configurationDisplayName("En qué gastas")
            .description("Tus categorías de este mes en un anillo.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

// MARK: Inversiones (con iOS 17 se toca: la cifra cambia % ↔ € y la tarjetita el periodo)

@available(iOS 17.0, *)
struct InvPeriodoIntent: AppIntent {
    static var title: LocalizedStringResource = "Cambiar el periodo de Inversiones"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        let d = UserDefaults(suiteName: WidgetClaves.grupo)
        d?.set(WidgetAlmacen.siguientePeriodo(d?.string(forKey: WidgetClaves.invPer)), forKey: WidgetClaves.invPer)
        return .result()
    }
}

@available(iOS 17.0, *)
struct InvModoIntent: AppIntent {
    static var title: LocalizedStringResource = "Ver Inversiones en % o en euros"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        let d = UserDefaults(suiteName: WidgetClaves.grupo)
        d?.set(d?.string(forKey: WidgetClaves.invModo) == "eur" ? "pct" : "eur", forKey: WidgetClaves.invModo)
        return .result()
    }
}

/// La línea suave (puntos de 0 a 1; 1 = arriba)
struct LineaW: Shape {
    let pts: [Double]
    var cerrar = false
    func path(in r: CGRect) -> Path {
        var p = Path()
        guard pts.count > 1 else { return p }
        let x = { (i: Int) -> CGFloat in r.minX + r.width * CGFloat(i) / CGFloat(pts.count - 1) }
        let y = { (v: Double) -> CGFloat in r.maxY - r.height * CGFloat(min(1, max(0, v))) }
        var prev = CGPoint(x: x(0), y: y(pts[0]))
        p.move(to: prev)
        for i in 1..<pts.count {
            let cur = CGPoint(x: x(i), y: y(pts[i]))
            p.addQuadCurve(to: CGPoint(x: (prev.x + cur.x) / 2, y: (prev.y + cur.y) / 2), control: prev)
            prev = cur
        }
        p.addLine(to: prev)
        if cerrar { p.addLine(to: CGPoint(x: r.maxX, y: r.maxY)); p.addLine(to: CGPoint(x: r.minX, y: r.maxY)); p.closeSubpath() }
        return p
    }
}

struct GraficoW: View {
    let per: FotoPeriodo, color: Color
    var body: some View {
        let pts = per.pts ?? []
        GeometryReader { g in
            ZStack {
                Path { p in let y = g.size.height * CGFloat(1 - min(1, max(0, per.cero ?? 0))); p.move(to: CGPoint(x: 0, y: y)); p.addLine(to: CGPoint(x: g.size.width, y: y)) }
                    .stroke(Paleta.pista, style: StrokeStyle(lineWidth: 1, dash: [3, 4]))
                LineaW(pts: pts, cerrar: true).fill(color.opacity(0.14))
                LineaW(pts: pts).stroke(color, style: StrokeStyle(lineWidth: 2.4, lineCap: .round, lineJoin: .round))
            }
        }
    }
}

struct VistaInvW: View {
    @Environment(\.widgetFamily) var familia
    let e: EntradaFoto
    var body: some View {
        let inv = e.foto.inv, tabla = inv?.per ?? [:]
        let clave = tabla[e.invPer] != nil ? e.invPer : (WidgetClaves.periodos.first { tabla[$0] != nil } ?? "1m")
        let per = tabla[clave], eur = e.invModo == "eur"
        let cifra = (eur ? per?.eur : per?.pct) ?? "", bien = (eur ? per?.bienEur : per?.bienPct) ?? true
        let color = bien ? Paleta.positivo : Paleta.negativo
        MarcoW(enlace: "inv", descripcion: "Inversiones, " + (per?.l ?? "") + ": " + cifra) {
            if !e.sesion { VacioW(icono: "chart.line.uptrend.xyaxis", titulo: "Inversiones", texto: "Abre PalomApp") }
            else if per == nil { VacioW(icono: "chart.line.uptrend.xyaxis", titulo: "Inversiones", texto: "Abre PalomApp para cargar los precios.") }
            else {
                VStack(alignment: .leading, spacing: familia == .systemSmall ? 4 : 8) {
                    CabeceraW(icono: "chart.line.uptrend.xyaxis", titulo: "Inversiones", dcha: familia == .systemLarge ? (inv?.valor ?? "") : "")
                    HStack(alignment: .center, spacing: 6) {
                        botonCifra(cifra, color: color)
                        Spacer(minLength: 0)
                        botonPeriodo(per?.l ?? "")
                    }
                    GraficoW(per: per!, color: color).frame(maxHeight: .infinity)
                    if familia == .systemLarge { Text("Toca la cifra para verla en % o en euros, y la tarjeta para cambiar el periodo.").font(.system(size: 11)).foregroundColor(Paleta.suave).lineLimit(2) }
                }
            }
        }
    }
    @ViewBuilder func botonCifra(_ t: String, color: Color) -> some View {
        let txt = Text(t).font(.system(size: familia == .systemSmall ? 22 : 28, weight: .bold, design: .rounded)).foregroundColor(color).minimumScaleFactor(0.5).lineLimit(1).privacySensitive()
        if #available(iOS 17.0, *) { Button(intent: InvModoIntent()) { txt }.buttonStyle(.plain) } else { txt }
    }
    @ViewBuilder func botonPeriodo(_ t: String) -> some View {
        let txt = Text(t).font(.system(size: 12, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(1)
            .padding(.horizontal, 10).padding(.vertical, 5).background(Capsule().fill(Paleta.pista))
        if #available(iOS 17.0, *) { Button(intent: InvPeriodoIntent()) { txt }.buttonStyle(.plain) } else { txt }
    }
}

struct InvW: Widget {
    let kind = "es.palomapp.finanzas.inversiones"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorFoto()) { VistaInvW(e: $0) }
            .configurationDisplayName("Inversiones")
            .description("Tu rentabilidad con su línea. Toca para cambiar el periodo o verlo en euros.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

// MARK: Últimos movimientos

enum IconoW {
    static func sf(_ k: String?) -> String {
        switch k ?? "" {
        case "cart": return "cart"
        case "fork": return "fork.knife"
        case "home": return "house"
        case "bolt": return "bolt"
        case "car": return "car"
        case "film": return "film"
        case "ball": return "sportscourt"
        case "shirt": return "tshirt"
        case "heart": return "heart"
        case "gift": return "gift"
        case "plane": return "airplane"
        case "play": return "play.rectangle"
        case "shield": return "shield"
        case "book": return "book"
        case "paw": return "pawprint"
        case "repeat": return "repeat"
        case "receipt": return "doc.text"
        case "piggy": return "banknote"
        case "trend": return "chart.line.uptrend.xyaxis"
        case "debt": return "creditcard"
        case "cash": return "eurosign.circle"
        case "users": return "person.2"
        case "swap": return "arrow.left.arrow.right"
        case "wallet": return "wallet.pass"
        default: return "tag"
        }
    }
}

struct FilaMovW: View {
    let m: FotoMov
    var body: some View {
        HStack(spacing: 8) {
            ZStack {
                Circle().fill(Color.web(m.c).opacity(0.18))
                Image(systemName: IconoW.sf(m.ic)).font(.system(size: 11, weight: .semibold)).foregroundColor(Color.web(m.c))
            }.frame(width: 26, height: 26)
            VStack(alignment: .leading, spacing: 1) {
                Text(m.d ?? "").font(.system(size: 13, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(1)
                Text((m.f ?? "") + " · " + (m.cat ?? "")).font(.system(size: 11)).foregroundColor(Paleta.suave).lineLimit(1)
            }
            Spacer(minLength: 4)
            Text(m.imp ?? "").font(.system(size: 13, weight: .bold, design: .rounded)).foregroundColor(m.ing == true ? Paleta.positivo : Paleta.texto).lineLimit(1).privacySensitive()
        }
    }
}

struct VistaUltimosW: View {
    @Environment(\.widgetFamily) var familia
    let e: EntradaFoto
    var body: some View {
        let l = e.foto.ultimos ?? []
        MarcoW(enlace: "ultimos", descripcion: "Últimos movimientos") {
            if !e.sesion { VacioW(icono: "list.bullet", titulo: "Últimos movimientos", texto: "Abre PalomApp") }
            else if l.isEmpty { VacioW(icono: "list.bullet", titulo: "Últimos movimientos", texto: "Aún no has apuntado nada.") }
            else if familia == .systemSmall, let m = l.first {
                VStack(alignment: .leading, spacing: 6) {
                    CabeceraW(icono: "list.bullet", titulo: "Lo último")
                    Spacer(minLength: 0)
                    ZStack { Circle().fill(Color.web(m.c).opacity(0.18)); Image(systemName: IconoW.sf(m.ic)).font(.system(size: 14, weight: .semibold)).foregroundColor(Color.web(m.c)) }.frame(width: 32, height: 32)
                    Text(m.d ?? "").font(.system(size: 14, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(2)
                    Text(m.imp ?? "").font(.system(size: 20, weight: .bold, design: .rounded)).foregroundColor(m.ing == true ? Paleta.positivo : Paleta.texto).minimumScaleFactor(0.5).lineLimit(1).privacySensitive()
                    Text(m.f ?? "").font(.system(size: 11)).foregroundColor(Paleta.suave)
                }
            } else {
                VStack(alignment: .leading, spacing: familia == .systemLarge ? 10 : 7) {
                    CabeceraW(icono: "list.bullet", titulo: "Últimos movimientos")
                    ForEach(Array(l.prefix(familia == .systemLarge ? 7 : 3).enumerated()), id: \.offset) { _, m in FilaMovW(m: m) }
                    Spacer(minLength: 0)
                }
            }
        }
    }
}

struct UltimosW: Widget {
    let kind = "es.palomapp.finanzas.ultimos"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorFoto()) { VistaUltimosW(e: $0) }
            .configurationDisplayName("Últimos movimientos")
            .description("Lo último que apuntaste.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

// MARK: Juntos

struct CajaJuntosW: View {
    let titulo: String, cifra: String, n: Int, color: Color
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(titulo).font(.system(size: 11, weight: .semibold)).foregroundColor(Paleta.suave)
            Text(cifra).font(.system(size: 17, weight: .bold, design: .rounded)).foregroundColor(color).minimumScaleFactor(0.5).lineLimit(1).privacySensitive()
            Text(n == 0 ? "nadie" : n == 1 ? "1 persona" : "\(n) personas").font(.system(size: 10)).foregroundColor(Paleta.suave)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(8)
        .background(RoundedRectangle(cornerRadius: 12).fill(color.opacity(0.12)))
    }
}

struct CaraW: View {
    let p: FotoPersona
    var body: some View {
        VStack(spacing: 3) {
            ZStack { Circle().fill(Color.web(p.c)); Text(p.ini ?? "?").font(.system(size: 12, weight: .bold)).foregroundColor(.white) }.frame(width: 30, height: 30)
            Text(p.n ?? "").font(.system(size: 10, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(1)
            Text(p.s ?? "").font(.system(size: 10, weight: .bold)).foregroundColor(p.bien == true ? Paleta.positivo : Paleta.negativo).lineLimit(1).minimumScaleFactor(0.6).privacySensitive()
        }.frame(maxWidth: .infinity)
    }
}

struct VistaJuntosW: View {
    @Environment(\.widgetFamily) var familia
    let e: EntradaFoto
    var body: some View {
        let j = e.foto.juntos
        MarcoW(enlace: "juntos", descripcion: "Juntos: debes " + (j?.debes ?? "") + ", te deben " + (j?.teDeben ?? "")) {
            if !e.sesion { VacioW(icono: "person.2", titulo: "Juntos", texto: "Abre PalomApp") }
            else if j == nil { VacioW(icono: "person.2", titulo: "Juntos", texto: "Aún no compartes gastos con nadie.") }
            else {
                VStack(alignment: .leading, spacing: 8) {
                    CabeceraW(icono: "person.2", titulo: "Juntos")
                    if familia == .systemSmall {
                        VStack(spacing: 6) {
                            CajaJuntosW(titulo: "Debes", cifra: j?.debes ?? "", n: j?.nDebes ?? 0, color: Paleta.negativo)
                            CajaJuntosW(titulo: "Te deben", cifra: j?.teDeben ?? "", n: j?.nTeDeben ?? 0, color: Paleta.positivo)
                        }
                    } else {
                        HStack(spacing: 8) {
                            CajaJuntosW(titulo: "Debes", cifra: j?.debes ?? "", n: j?.nDebes ?? 0, color: Paleta.negativo)
                            CajaJuntosW(titulo: "Te deben", cifra: j?.teDeben ?? "", n: j?.nTeDeben ?? 0, color: Paleta.positivo)
                        }
                        let ps = j?.personas ?? []
                        if familia == .systemMedium {
                            if ps.isEmpty { Text("Estás en paz con todos").font(.system(size: 12)).foregroundColor(Paleta.suave) }
                            else { HStack(spacing: 4) { ForEach(Array(ps.prefix(4).enumerated()), id: \.offset) { _, p in CaraW(p: p) } } }
                        } else {
                            if ps.isEmpty { Text("Estás en paz con todos").font(.system(size: 13)).foregroundColor(Paleta.suave) }
                            ForEach(Array(ps.prefix(5).enumerated()), id: \.offset) { _, p in
                                HStack(spacing: 8) {
                                    ZStack { Circle().fill(Color.web(p.c)); Text(p.ini ?? "?").font(.system(size: 11, weight: .bold)).foregroundColor(.white) }.frame(width: 26, height: 26)
                                    VStack(alignment: .leading, spacing: 0) {
                                        Text(p.n ?? "").font(.system(size: 13, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(1)
                                        Text(p.t ?? "").font(.system(size: 11)).foregroundColor(Paleta.suave)
                                    }
                                    Spacer(minLength: 4)
                                    Text(p.s ?? "").font(.system(size: 13, weight: .bold, design: .rounded)).foregroundColor(p.bien == true ? Paleta.positivo : Paleta.negativo).privacySensitive()
                                }
                            }
                            let gs = j?.grupos ?? []
                            if !gs.isEmpty {
                                Text("Grupos").font(.system(size: 11, weight: .semibold)).foregroundColor(Paleta.suave).padding(.top, 2)
                                ForEach(Array(gs.prefix(3).enumerated()), id: \.offset) { _, g in
                                    HStack { Text(g.n ?? "").font(.system(size: 12)).foregroundColor(Paleta.texto).lineLimit(1); Spacer(); Text(g.s ?? "").font(.system(size: 12, weight: .semibold)).foregroundColor(g.s == "en paz" ? Paleta.suave : (g.bien == true ? Paleta.positivo : Paleta.negativo)).privacySensitive() }
                                }
                            }
                        }
                    }
                    Spacer(minLength: 0)
                }
            }
        }
    }
}

struct JuntosW: Widget {
    let kind = "es.palomapp.finanzas.juntos"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorFoto()) { VistaJuntosW(e: $0) }
            .configurationDisplayName("Juntos")
            .description("Lo que debes y te deben, por persona.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

// MARK: Tu semana

struct DiaW: View {
    let d: FotoDia
    var body: some View {
        let hoy = d.hoy == true
        VStack(spacing: 2) {
            Text(d.l ?? "").font(.system(size: 10, weight: .semibold)).foregroundColor(hoy ? Paleta.acento : Paleta.suave)
            Text("\(d.d ?? 0)").font(.system(size: 14, weight: .bold, design: .rounded)).foregroundColor(hoy ? Paleta.acento : (d.pasado == true ? Paleta.suave : Paleta.texto))
            HStack(spacing: 2) { ForEach(Array((d.c ?? []).prefix(3).enumerated()), id: \.offset) { _, c in Circle().fill(Color.web(c)).frame(width: 4, height: 4) } }.frame(height: 4)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 4)
        .background(RoundedRectangle(cornerRadius: 9).fill(hoy ? Paleta.acento.opacity(0.15) : Color.clear))
    }
}

struct FilaProxW: View {
    let p: FotoProx
    var body: some View {
        HStack(spacing: 6) {
            Circle().fill(Color.web(p.c)).frame(width: 7, height: 7)
            Text((p.cuando ?? "") + ":").font(.system(size: 12, weight: .bold)).foregroundColor(Paleta.texto)
            Text(p.t ?? "").font(.system(size: 12)).foregroundColor(Paleta.texto).lineLimit(1)
            Spacer(minLength: 0)
        }
    }
}

struct VistaSemanaW: View {
    @Environment(\.widgetFamily) var familia
    let e: EntradaFoto
    var body: some View {
        let s = e.foto.semana, prox = s?.prox ?? []
        MarcoW(enlace: "semana", descripcion: "Tu semana" + (prox.first.map { ". " + ($0.cuando ?? "") + ": " + ($0.t ?? "") } ?? "")) {
            if !e.sesion || s == nil { VacioW(icono: "calendar", titulo: "Tu semana", texto: "Abre PalomApp") }
            else if familia == .systemSmall {
                let hoy = (s?.dias ?? []).first { $0.hoy == true }
                VStack(alignment: .leading, spacing: 4) {
                    CabeceraW(icono: "calendar", titulo: "Tu semana")
                    if let h = hoy { Text((h.l ?? "") + " \(h.d ?? 0)").font(.system(size: 26, weight: .bold, design: .rounded)).foregroundColor(Paleta.acento) }
                    Spacer(minLength: 0)
                    if let p = prox.first {
                        Text(p.cuando ?? "").font(.system(size: 11, weight: .bold)).foregroundColor(Paleta.suave)
                        Text(p.t ?? "").font(.system(size: 13, weight: .semibold)).foregroundColor(Paleta.texto).lineLimit(3)
                    } else { Text("Nada en las próximas dos semanas.").font(.system(size: 12)).foregroundColor(Paleta.suave).lineLimit(3) }
                }
            } else {
                VStack(alignment: .leading, spacing: 8) {
                    CabeceraW(icono: "calendar", titulo: "Tu semana", dcha: s?.etq ?? "")
                    HStack(spacing: 2) { ForEach(Array((s?.dias ?? []).enumerated()), id: \.offset) { _, d in DiaW(d: d) } }
                    if prox.isEmpty { Text("Nada en las próximas dos semanas.").font(.system(size: 12)).foregroundColor(Paleta.suave) }
                    else { ForEach(Array(prox.prefix(familia == .systemLarge ? 6 : 1).enumerated()), id: \.offset) { _, p in FilaProxW(p: p) } }
                    Spacer(minLength: 0)
                }
            }
        }
    }
}

struct SemanaW: Widget {
    let kind = "es.palomapp.finanzas.semana"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ProveedorFoto()) { VistaSemanaW(e: $0) }
            .configurationDisplayName("Tu semana")
            .description("Tus tareas, planes y fijos de la semana.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

@main
struct PalomaWidgetBundle: WidgetBundle {
    var body: some Widget {
        QuedaWidget()
        GastoWidget()
        GastosW()
        InvW()
        UltimosW()
        JuntosW()
        SemanaW()
    }
}
