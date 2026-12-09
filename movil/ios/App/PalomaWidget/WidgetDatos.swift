import Foundation

/*
 Lo que comparten la app y el widget de la pantalla de inicio (iPhone, 25/11/2026, docs/49 B1+B2).
 Sin nada de pantalla (solo Foundation) para poder probarlo en el ordenador: movil/ios/PruebasWidget.
 Las reglas son las mismas que en Android (WidgetDatos.java).

 Privacidad: en la «cajita compartida» (App Group) solo se guarda lo que se VE en el widget
 (rótulo, mes, cifra, fechas del mes). Nunca claves, correo ni sesión.
*/

public enum WidgetClaves {
    public static let grupo = "group.es.palomapp.finanzas"
    public static let resumen = "widgetResumen"
    public static let esquema = "palomapp"
    // 9/12: la «foto» de los 5 widgets nuevos (JSON tal cual lo deja la web) y lo que eliges tocando el de Inversiones
    public static let foto = "widgetFoto"
    public static let invPer = "widgetInvPer"
    public static let invModo = "widgetInvModo"
    public static let periodos = ["1s", "1m", "6m", "1a"]
}

/* 9/12 · La foto de los widgets En qué gastas, Inversiones, Últimos movimientos, Juntos y Tu semana (misma forma que
   widgetFoto() en app.js y que WidgetsPantalla.java). Todo opcional: si falta algo, el widget dice «Abre PalomApp». */
public struct FotoCat: Codable, Equatable { public var n: String?; public var c: String?; public var v: String?; public var p: Double? }
public struct FotoGastos: Codable, Equatable { public var mes: String?; public var total: String?; public var cats: [FotoCat]? }
public struct FotoMov: Codable, Equatable { public var d: String?; public var cat: String?; public var c: String?; public var ic: String?; public var imp: String?; public var ing: Bool?; public var f: String? }
public struct FotoPersona: Codable, Equatable { public var n: String?; public var ini: String?; public var c: String?; public var s: String?; public var bien: Bool?; public var t: String? }
public struct FotoGrupo: Codable, Equatable { public var n: String?; public var s: String?; public var bien: Bool? }
public struct FotoJuntos: Codable, Equatable { public var debes: String?; public var teDeben: String?; public var nDebes: Int?; public var nTeDeben: Int?; public var personas: [FotoPersona]?; public var grupos: [FotoGrupo]? }
public struct FotoDia: Codable, Equatable { public var l: String?; public var d: Int?; public var hoy: Bool?; public var pasado: Bool?; public var c: [String]?; public var n: Int? }
public struct FotoProx: Codable, Equatable { public var cuando: String?; public var t: String?; public var c: String? }
public struct FotoSemana: Codable, Equatable { public var etq: String?; public var dias: [FotoDia]?; public var prox: [FotoProx]? }
public struct FotoPeriodo: Codable, Equatable { public var l: String?; public var pct: String?; public var eur: String?; public var bienPct: Bool?; public var bienEur: Bool?; public var pts: [Double]?; public var cero: Double? }
public struct FotoInv: Codable, Equatable { public var per: [String: FotoPeriodo]?; public var valor: String? }
public struct WidgetFoto: Codable, Equatable {
    public var oculto: Bool?
    public var gastos: FotoGastos?
    public var ultimos: [FotoMov]?
    public var juntos: FotoJuntos?
    public var semana: FotoSemana?
    public var inv: FotoInv?
    public static let vacia = WidgetFoto()
}

/// Lo que deja la web en el móvil (misma forma que `widgetResumen()` en app.js)
public struct ResumenGuardado: Codable, Equatable {
    public var sesion: Bool
    public var texto: String
    public var mes: String
    public var queda: String
    public var oculto: Bool
    public var negativo: Bool
    public var progreso: Double // 0 a 1; -1 = sin dato
    public var desde: String
    public var hasta: String

    public init(sesion: Bool = false, texto: String = "", mes: String = "", queda: String = "", oculto: Bool = false,
                negativo: Bool = false, progreso: Double = -1, desde: String = "", hasta: String = "") {
        self.sesion = sesion; self.texto = texto; self.mes = mes; self.queda = queda; self.oculto = oculto
        self.negativo = negativo; self.progreso = progreso; self.desde = desde; self.hasta = hasta
    }

    public static let vacio = ResumenGuardado()
    /// Para la vista previa de la galería de widgets (datos inventados)
    public static let ejemplo = ResumenGuardado(sesion: true, texto: "Te queda este mes", mes: "Noviembre", queda: "1.234,56 €",
                                                oculto: false, negativo: false, progreso: 0.5, desde: "2026-11-01", hasta: "2026-11-30")
}

public enum WidgetAlmacen {
    static func recorta(_ v: Any?, _ max: Int) -> String { String(((v as? String) ?? "").prefix(max)) }

    /// Del diccionario que manda la web al resumen que se guarda: solo los campos que se ven, con límite de largo
    public static func resumen(desde d: [String: Any]) -> ResumenGuardado {
        guard (d["sesion"] as? Bool) == true else { return .vacio }
        let oculto = (d["oculto"] as? Bool) == true
        var p = -1.0
        if let n = d["progreso"] as? NSNumber { p = n.doubleValue }
        return ResumenGuardado(
            sesion: true,
            texto: recorta(d["texto"], 40),
            mes: recorta(d["mes"], 20),
            queda: oculto ? "•••" : recorta(d["queda"], 24), // con las cifras ocultas no sale ni una cifra del móvil
            oculto: oculto,
            negativo: !oculto && (d["negativo"] as? Bool) == true,
            progreso: p.isFinite ? p : -1,
            desde: recorta(d["desde"], 10),
            hasta: recorta(d["hasta"], 10))
    }

    /// Sin sesión se BORRA todo lo guardado
    public static func guardar(_ d: [String: Any], en defaults: UserDefaults) {
        let r = resumen(desde: d)
        if !r.sesion {
            for k in [WidgetClaves.resumen, WidgetClaves.foto, WidgetClaves.invPer, WidgetClaves.invModo] { defaults.removeObject(forKey: k) }
            return
        }
        if let data = try? JSONEncoder().encode(r) { defaults.set(data, forKey: WidgetClaves.resumen) }
        // 9/12: la foto de los widgets nuevos solo se guarda si se entiende (y como mucho 60 000 letras)
        if let txt = d["extra"] as? String, txt.count <= 60000, let data = txt.data(using: .utf8), let f = try? JSONDecoder().decode(WidgetFoto.self, from: data),
           let limpio = try? JSONEncoder().encode(f) { defaults.set(limpio, forKey: WidgetClaves.foto) }
    }

    public static func leerFoto(de defaults: UserDefaults?) -> WidgetFoto {
        guard let data = defaults?.data(forKey: WidgetClaves.foto), let f = try? JSONDecoder().decode(WidgetFoto.self, from: data) else { return .vacia }
        return f
    }

    /// El periodo del widget de Inversiones que toca después de `actual` (Semana → Mes → 6 meses → Año → Semana)
    public static func siguientePeriodo(_ actual: String?) -> String {
        let o = WidgetClaves.periodos, i = o.firstIndex(of: actual ?? "1m") ?? 1
        return o[(i + 1) % o.count]
    }

    public static func leer(de defaults: UserDefaults?) -> ResumenGuardado {
        guard let data = defaults?.data(forKey: WidgetClaves.resumen), let r = try? JSONDecoder().decode(ResumenGuardado.self, from: data) else { return .vacio }
        return r
    }
}

/// Lo que se pinta
public struct VistaWidget: Equatable {
    public var texto = "", mes = "", cifra = "Abre PalomApp", descripcion = "PalomApp"
    public var barra = -1 // 0 a 1000; -1 = sin barra
    public var negativo = false
    public var diasQuedan = -1 // -1 = no se sabe
    public init() {}
}

public enum WidgetDatos {
    /// «AAAA-MM-DD» → número de día desde 1970 (sin zonas horarias; -1 si no se entiende)
    public static func dia(_ iso: String) -> Int {
        let c = Array(iso.utf8)
        guard c.count >= 10, c[4] == 45, c[7] == 45,
              let y0 = Int(String(iso.prefix(4))), let m = Int(String(iso.dropFirst(5).prefix(2))), let d = Int(String(iso.dropFirst(8).prefix(2))),
              (1...12).contains(m), (1...31).contains(d) else { return -1 }
        let y = m <= 2 ? y0 - 1 : y0 // días civiles (Howard Hinnant)
        let era = (y >= 0 ? y : y - 399) / 400, yoe = y - era * 400
        let doy = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1, doe = yoe * 365 + yoe / 4 - yoe / 100 + doy
        return era * 146097 + doe - 719468
    }

    /// Parte del mes que ya ha pasado (hoy cuenta como empezado), de 0 a 1000. -1 si no hay fechas.
    public static func progreso(desde: String, hasta: String, hoy: String) -> Int {
        let a = dia(desde), b = dia(hasta), h = dia(hoy)
        if a < 0 || b < a || h < 0 { return -1 }
        let p = Double(h - a + 1) / Double(b - a + 1)
        return Int((max(0, min(1, p)) * 1000).rounded())
    }

    public static func calcular(_ r: ResumenGuardado, hoy: String) -> VistaWidget {
        var v = VistaWidget()
        if !r.sesion { v.texto = "PalomApp"; v.cifra = "Abre PalomApp"; v.descripcion = "PalomApp: abre la app para ver cuánto te queda"; return v }
        v.texto = r.texto.isEmpty ? "Te queda este mes" : r.texto
        v.mes = r.mes
        let h = dia(hoy), b = dia(r.hasta)
        if h >= 0 && b >= 0 && h > b { // el mes guardado ya terminó: no se enseñan cifras viejas
            v.texto = "Empieza un mes nuevo"; v.mes = ""; v.cifra = "Abre PalomApp"; v.descripcion = "Empieza un mes nuevo: abre PalomApp"
            return v
        }
        v.cifra = r.oculto ? "•••" : (r.queda.isEmpty ? "Abre PalomApp" : r.queda)
        v.negativo = !r.oculto && r.negativo
        var p = progreso(desde: r.desde, hasta: r.hasta, hoy: hoy)
        if p < 0 && r.progreso >= 0 { p = Int((max(0, min(1, r.progreso)) * 1000).rounded()) }
        v.barra = p
        if h >= 0 && b >= 0 { v.diasQuedan = b - h }
        v.descripcion = v.texto + (v.mes.isEmpty ? "" : ", " + v.mes) + ": " + (r.oculto ? "cifra oculta" : v.cifra)
        return v
    }

    /// «Quedan 5 días», «Queda 1 día», «Último día del mes»; vacío si no se sabe
    public static func diasTexto(_ n: Int) -> String {
        if n < 0 { return "" }
        if n == 0 { return "Último día del mes" }
        return n == 1 ? "Queda 1 día" : "Quedan \(n) días"
    }

    /// El día de hoy como «AAAA-MM-DD» en la zona del móvil
    public static func iso(_ d: Date, calendario: Calendar = .current) -> String {
        let c = calendario.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
}
