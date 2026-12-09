import WidgetKit
import SwiftUI

/*
 Widget do LAX no iPhone.
 - Tela inicial: pequeno (hoje, fim do mês, Lax saindo pelo canto, microfone), médio (+ 7 dias e fatura/conta,
   botões − +) e grande (+ recado do Lax, renda do mês já gasta e gráfico dos 7 dias).
 - Tela de bloqueio: redondo (anel da renda do mês com o microfone), retangular (hoje e barra do mês) e em linha.
 Os dados vêm do app já formatados (LaxShared, no chaveiro); a virada do dia é feita aqui.
 Os toques abrem laxapp://open?..., o mesmo caminho dos atalhos do ícone.
*/

// MARK: - dados

struct LaxEntry: TimelineEntry {
    let date: Date
    let raw: [String: Any]
    let fresh: Bool
    /** dias desde o resumo (0 = hoje): empurra o gráfico dos 7 dias na virada do dia */
    let lag: Int

    private func s(_ k: String, _ def: String = "") -> String {
        if let v = raw[k] as? String, !v.isEmpty { return v }
        return def
    }
    private func b(_ k: String, _ def: Bool) -> Bool { raw[k] as? Bool ?? def }

    var has: Bool { !raw.isEmpty }
    var hide: Bool { b("hide", false) }
    var today: String { !has ? "R$ 0,00" : fresh ? s("today", "R$ 0,00") : (hide ? "R$ •••" : "R$ 0,00") }
    /* embaixo do valor de hoje: quanto ainda cabe gastar hoje (se o app calculou), senão quantos gastos */
    var todayN: String { !fresh ? "nada ainda" : s("cabe", "").isEmpty ? s("todayN", "nada ainda") : s("cabe", "") }
    var mood: String {
        let m = fresh ? s("mood", "feliz") : "feliz"
        return ["feliz", "orgulho", "preocupado", "festa"].contains(m) ? m : "feliz"
    }
    var fim: String { s("fim") }
    var fimL: String { s("fimL", "deve sobrar") }
    var fimPos: Bool { b("fimPos", true) }
    var showFim: Bool { has && !fim.isEmpty }
    /** "R$ 380" sem o sinal, para o pequeno ("deve sobrar / R$ 380") */
    var fimAbs: String {
        var f = fim
        for p in ["+ ", "− ", "- "] where f.hasPrefix(p) { f.removeFirst(p.count) }
        return f.hasPrefix("R$") || f.hasPrefix("•") ? f : "R$ " + f
    }
    /** "Fatura Nubank · R$ 640 · fecha dia 28" vira título "Fatura Nubank" e detalhe "R$ 640 · fecha dia 28" */
    var lineTitle: String { s("line").components(separatedBy: " · ").first ?? "" }
    var lineSub: String { s("line").components(separatedBy: " · ").dropFirst().joined(separator: " · ") }
    var hasLine: Bool { !s("line").isEmpty }
    var isCard: Bool { s("lineK") == "card" }
    var hi: String { s("hi", "Oi!") }
    var msg: String {
        if !has { return "Me conta o que você gastou hoje que eu faço as contas." }
        return fresh ? s("msg", "Me conta o que você gastou hoje.") : "Dia novo! Me conta o que saiu hoje."
    }
    /** quanto da renda do mês já saiu (0...1), se o app souber */
    var pct: Double? {
        guard has, !hide, let p = (raw["pct"] as? NSNumber)?.doubleValue else { return nil }
        if lag > 0 && Calendar.current.component(.day, from: date) == 1 { return nil } /* mês novo */
        return min(1, max(0, p))
    }
    var pctL: String { s("pctL") }
    /** gastos dos últimos 7 dias, do mais antigo até hoje (vazio se o app não mandou ou está escondido) */
    var week: [Double] {
        guard has, !hide, let a = raw["wk"] as? [Any], a.count == 7 else { return [] }
        let v = a.map { ($0 as? NSNumber)?.doubleValue ?? 0 }
        let n = min(7, max(0, lag))
        return Array(v.dropFirst(n)) + Array(repeating: 0, count: n)
    }
    /** letras dos dias da semana do gráfico (D S T Q Q S S) */
    var weekLetters: [String] {
        let L = ["D", "S", "T", "Q", "Q", "S", "S"], cal = Calendar.current
        return (0..<7).map { i in
            let d = cal.date(byAdding: .day, value: i - 6, to: date) ?? date
            return L[(cal.component(.weekday, from: d) - 1) % 7]
        }
    }

    static func dayKey(_ d: Date) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
    static func days(from key: String, to date: Date) -> Int {
        let p = key.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3, let d0 = Calendar.current.date(from: DateComponents(year: p[0], month: p[1], day: p[2])) else { return 0 }
        return Calendar.current.dateComponents([.day], from: d0, to: Calendar.current.startOfDay(for: date)).day ?? 0
    }

    static var sample: LaxEntry {
        LaxEntry(date: Date(), raw: [
            "d": dayKey(Date()), "today": "R$ 42,90", "todayN": "2 gastos", "fim": "+ R$ 380", "fimS": "sobra R$ 380",
            "fimL": "deve sobrar", "fimPos": true, "line": "Fatura Nubank · R$ 640 · fecha dia 28", "lineK": "card",
            "mood": "feliz", "hi": "Oi!", "msg": "Mês no azul até aqui. Bora manter!",
            "wk": [38, 12, 64, 0, 25, 51, 42.9], "pct": 0.62, "pctL": "gastou 62% da renda"
        ], fresh: true, lag: 0)
    }
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> LaxEntry { .sample }

    func getSnapshot(in context: Context, completion: @escaping (LaxEntry) -> Void) {
        let d = LaxShared.read() ?? [:]
        completion(context.isPreview && d.isEmpty ? .sample : entry(Date(), d))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<LaxEntry>) -> Void) {
        let now = Date(), d = LaxShared.read() ?? [:]
        let cal = Calendar.current
        let midnight = cal.startOfDay(for: cal.date(byAdding: .day, value: 1, to: now) ?? now)
        let next = cal.date(byAdding: .day, value: 1, to: midnight) ?? midnight
        /* agora e, à meia-noite, o dia novo zerado (o app manda outro resumo quando abrir) */
        completion(Timeline(entries: [entry(now, d), entry(midnight, d)], policy: .after(next)))
    }

    private func entry(_ date: Date, _ d: [String: Any]) -> LaxEntry {
        let k = d["d"] as? String ?? ""
        return LaxEntry(date: date, raw: d, fresh: k == LaxEntry.dayKey(date), lag: k.isEmpty ? 0 : LaxEntry.days(from: k, to: date))
    }
}

// MARK: - cores

extension UIColor {
    convenience init(argb: UInt32) {
        self.init(red: CGFloat((argb >> 16) & 0xFF) / 255, green: CGFloat((argb >> 8) & 0xFF) / 255,
                  blue: CGFloat(argb & 0xFF) / 255, alpha: CGFloat((argb >> 24) & 0xFF) / 255)
    }
}

enum W {
    static func dyn(_ light: UInt32, _ dark: UInt32) -> Color {
        Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(argb: dark) : UIColor(argb: light) })
    }
    static let bg1 = dyn(0xFFFFFFFF, 0xFF17221D)
    static let bg2 = dyn(0xFFF1F8F3, 0xFF0B120F)
    static let halo = dyn(0x403FCF7A, 0x382FCB70)
    static let text = dyn(0xFF0F1F17, 0xFFF1F7F3)
    static let sub = dyn(0xFF6B7C73, 0xFF93A69C)
    static let tile = dyn(0xB3FFFFFF, 0x0DFFFFFF)
    static let tileLine = dyn(0x120F3D26, 0x14FFFFFF)
    static let pos = dyn(0xFF12924A, 0xFF6EE7A0)
    static let posBg = dyn(0xFFE3F6EA, 0xFF1C4630)
    static let neg = dyn(0xFFD4412F, 0xFFFF9A8B)
    static let negBg = dyn(0xFFFDEAE6, 0xFF4A2420)
    static let bar = dyn(0x1F0F3D26, 0x1FFFFFFF)
    static let acc = dyn(0xFF1FAE5B, 0xFF2FCB70)
    static let acc2 = dyn(0xFF0E8A43, 0xFF1FAE5B)
    static let shadow = Color(UIColor(argb: 0x551FAE5B))
    static let laxShadow = Color(UIColor(argb: 0x330A3A20))
    static var accGrad: LinearGradient { LinearGradient(colors: [acc, acc2], startPoint: .top, endPoint: .bottom) }

    static func url(_ q: String) -> URL { URL(string: "laxapp://open" + (q.isEmpty ? "" : "?" + q))! }
    static let app = url("")
    static let falar = url("a=falar&r=w")
    static let gasto = url("a=gasto")
    static let entrada = url("a=entrada")
    static let cartoes = url("a=cartoes")
    static let contas = url("a=contas")
}

// MARK: - peças

/** fundo: branco que desce para verde-claro (ou verde-quase-preto), com um brilho verde atrás do Lax */
struct LaxBG: View {
    var haloAt: UnitPoint = .bottomTrailing
    var haloR: CGFloat = 130
    var lax: String? = nil
    var body: some View {
        ZStack {
            LinearGradient(colors: [W.bg1, W.bg2], startPoint: .top, endPoint: .bottom)
            RadialGradient(colors: [W.halo, W.halo.opacity(0)], center: haloAt, startRadius: 0, endRadius: haloR)
            if let lax {
                /* o Lax sai pelo canto do pequeno */
                Image("lax_" + lax).resizable().interpolation(.high).scaledToFit().frame(height: 62)
                    .shadow(color: W.laxShadow, radius: 6, x: 0, y: 5)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing)
                    .offset(x: 8, y: 6)
                    .accessibilityHidden(true)
            }
        }
    }
}

extension View {
    /* iOS 17 pede o fundo pela API própria (senão o widget mostra um aviso); no 16 vai por baixo, com margem */
    @ViewBuilder func laxBackground(_ bg: LaxBG) -> some View {
        if #available(iOSApplicationExtension 17.0, *) { containerBackground(for: .widget) { bg } }
        else { padding(16).background(bg) }
    }
    @ViewBuilder func lockBackground() -> some View {
        if #available(iOSApplicationExtension 17.0, *) { containerBackground(for: .widget) { Color.clear } }
        else { self }
    }
    /* números que mudam rolando (iOS 17) */
    @ViewBuilder func numeric() -> some View {
        if #available(iOSApplicationExtension 17.0, *) { contentTransition(.numericText()) } else { self }
    }
}

struct Cap: View {
    let t: String
    var size: CGFloat = 10.5
    var body: some View {
        Text(t.uppercased()).font(.system(size: size, weight: .heavy, design: .rounded)).tracking(0.9)
            .foregroundColor(W.sub).lineLimit(1)
    }
}

/** "R$ 42,90" com o R$ e os centavos menores */
struct Amount: View {
    let v: String
    let size: CGFloat
    var color: Color = W.text
    var body: some View {
        Group {
            if v.hasPrefix("R$ "), let c = v.lastIndex(of: ","), v.distance(from: c, to: v.endIndex) == 3 {
                let main = String(v[v.index(v.startIndex, offsetBy: 3)..<c]), cents = String(v[c...])
                Text("R$ ").font(.system(size: size * 0.5, weight: .bold, design: .rounded)).foregroundColor(W.sub)
                + Text(main).font(.system(size: size, weight: .heavy, design: .rounded)).foregroundColor(color)
                + Text(cents).font(.system(size: size * 0.56, weight: .heavy, design: .rounded)).foregroundColor(color)
            } else {
                Text(v).font(.system(size: size, weight: .heavy, design: .rounded)).foregroundColor(color)
            }
        }
        .monospacedDigit().tracking(-0.6).lineLimit(1).minimumScaleFactor(0.5).numeric()
    }
}

/** "+ R$ 380" grande e colorido, com o R$ menor */
struct FimAmount: View {
    let e: LaxEntry
    let size: CGFloat
    var body: some View {
        let c = e.fimPos ? W.pos : W.neg
        return (Text(e.fimPos ? "+" : "−").font(.system(size: size, weight: .heavy, design: .rounded))
            + Text(" R$ ").font(.system(size: size * 0.5, weight: .bold, design: .rounded))
            + Text(e.fimAbs.replacingOccurrences(of: "R$ ", with: "")).font(.system(size: size, weight: .heavy, design: .rounded)))
            .foregroundColor(c).monospacedDigit().tracking(-0.6).lineLimit(1).minimumScaleFactor(0.5).numeric()
    }
}

struct Chip: View {
    let e: LaxEntry
    var body: some View {
        HStack(spacing: 3) {
            Image(systemName: e.fimPos ? "arrow.up" : "arrow.down").font(.system(size: 9, weight: .black))
            Text((e.fimPos ? "sobra " : "falta ") + e.fimAbs).font(.system(size: 11.5, weight: .heavy, design: .rounded))
                .monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
        }
        .foregroundColor(e.fimPos ? W.pos : W.neg)
        .padding(.leading, 6).padding(.trailing, 8).padding(.vertical, 4)
        .background(Capsule().fill(e.fimPos ? W.posBg : W.negBg))
    }
}

struct MicBtn: View {
    var size: CGFloat = 36
    var body: some View {
        Image(systemName: "mic.fill").font(.system(size: size * 0.42, weight: .bold)).foregroundColor(.white)
            .frame(width: size, height: size)
            .background(
                Circle().fill(W.accGrad)
                    .overlay(Circle().strokeBorder(Color.white.opacity(0.35), lineWidth: 0.6).blendMode(.overlay))
            )
            .shadow(color: W.shadow, radius: 4, x: 0, y: 3)
            .accessibilityLabel("Falar um gasto")
    }
}

struct RoundBtn: View {
    let icon: String
    var size: CGFloat = 34
    var label: String
    var body: some View {
        Image(systemName: icon).font(.system(size: size * 0.4, weight: .bold)).foregroundColor(W.text)
            .frame(width: size, height: size)
            .background(Circle().fill(W.tile).overlay(Circle().strokeBorder(W.tileLine, lineWidth: 1)))
            .accessibilityLabel(label)
    }
}

struct Tile<C: View>: View {
    var r: CGFloat = 16
    @ViewBuilder let content: () -> C
    var body: some View {
        content()
            .background(RoundedRectangle(cornerRadius: r, style: .continuous).fill(W.tile)
                .overlay(RoundedRectangle(cornerRadius: r, style: .continuous).strokeBorder(W.tileLine, lineWidth: 1)))
    }
}

/** a próxima fatura ou conta: ícone, nome e o detalhe embaixo */
struct LineBox: View {
    let e: LaxEntry
    var body: some View {
        Tile(r: 12) {
            HStack(spacing: 8) {
                Image(systemName: e.isCard ? "creditcard.fill" : "bell.fill").font(.system(size: 10.5, weight: .bold))
                    .foregroundColor(W.pos).frame(width: 22, height: 22)
                    .background(RoundedRectangle(cornerRadius: 6, style: .continuous).fill(W.posBg))
                VStack(alignment: .leading, spacing: 1) {
                    Text(e.lineTitle).font(.system(size: 12, weight: .bold, design: .rounded)).foregroundColor(W.text)
                        .lineLimit(1).minimumScaleFactor(0.8)
                    if !e.lineSub.isEmpty {
                        Text(e.lineSub).font(.system(size: 10, weight: .semibold)).foregroundColor(W.sub)
                            .lineLimit(1).minimumScaleFactor(0.8)
                    }
                }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 7).frame(height: 36)
        }
    }
}

/** barras dos últimos 7 dias; hoje em verde */
struct WeekBars: View {
    let e: LaxEntry
    var barW: CGFloat = 8
    var spread = false
    var body: some View {
        let v = e.week, mx = max(v.max() ?? 0, 1), L = e.weekLetters
        HStack(alignment: .bottom, spacing: spread ? 0 : 4) {
            ForEach(0..<7, id: \.self) { i in
                if spread && i > 0 { Spacer(minLength: 2) }
                VStack(spacing: 4) {
                    GeometryReader { g in
                        VStack {
                            Spacer(minLength: 0)
                            RoundedRectangle(cornerRadius: min(4, barW / 2), style: .continuous)
                                .fill(i == 6 ? AnyShapeStyle(W.accGrad) : AnyShapeStyle(W.bar))
                                .frame(width: barW, height: max(3, g.size.height * CGFloat((i < v.count ? v[i] : 0) / mx)))
                        }
                        .frame(maxWidth: .infinity)
                    }
                    .frame(width: barW)
                    Text(L[i]).font(.system(size: 9, weight: i == 6 ? .heavy : .bold, design: .rounded))
                        .foregroundColor(i == 6 ? W.text : W.sub)
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Gastos dos últimos 7 dias")
    }
}

struct MonthBar: View {
    let p: Double
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(W.bar)
                Capsule().fill(LinearGradient(colors: [W.acc, W.acc2], startPoint: .leading, endPoint: .trailing))
                    .frame(width: max(6, g.size.width * CGFloat(p)))
            }
        }
        .frame(height: 6)
    }
}

struct LaxFace: View {
    let mood: String
    let h: CGFloat
    var body: some View {
        Image("lax_" + mood).resizable().interpolation(.high).scaledToFit().frame(height: h)
            .shadow(color: W.laxShadow, radius: 6, x: 0, y: 5)
            .accessibilityHidden(true)
    }
}

// MARK: - tamanhos

struct SmallView: View {
    let e: LaxEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top) {
                Cap(t: "Hoje").padding(.top, 3)
                Spacer(minLength: 4)
                MicBtn(size: 36)
            }
            Amount(v: e.today, size: 30).padding(.top, 1)
            Text(e.todayN).font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub).lineLimit(1).padding(.top, 3)
            Spacer(minLength: 2)
            if e.showFim {
                VStack(alignment: .leading, spacing: 0) {
                    Text(e.fimL).font(.system(size: 11, weight: .semibold)).foregroundColor(W.sub).lineLimit(1)
                    HStack(spacing: 3) {
                        Image(systemName: e.fimPos ? "arrow.up" : "arrow.down").font(.system(size: 10, weight: .black))
                        Text(e.fimAbs).font(.system(size: 15, weight: .heavy, design: .rounded)).monospacedDigit()
                            .lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .foregroundColor(e.fimPos ? W.pos : W.neg)
                }
                .frame(maxWidth: 84, alignment: .leading)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

struct MediumView: View {
    let e: LaxEntry
    var body: some View {
        VStack(spacing: 0) {
            HStack(alignment: .center, spacing: 12) {
                LaxFace(mood: e.mood, h: 62)
                VStack(alignment: .leading, spacing: 0) {
                    Cap(t: "Gastei hoje")
                    Amount(v: e.today, size: 30).padding(.top, 3)
                    Group {
                        if e.showFim { Chip(e: e) }
                        else { Text(e.todayN).font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub).lineLimit(1) }
                    }
                    .padding(.top, 5)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                if !e.week.isEmpty {
                    VStack(alignment: .trailing, spacing: 4) {
                        Cap(t: "7 dias", size: 9)
                        WeekBars(e: e, barW: 8).frame(height: 46)
                    }
                    .frame(width: 80)
                }
            }
            Spacer(minLength: 6)
            HStack(spacing: 6) {
                if e.hasLine { Link(destination: e.isCard ? W.cartoes : W.contas) { LineBox(e: e) } }
                else {
                    Text(e.msg).font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub).lineLimit(2)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                Link(destination: W.falar) { MicBtn(size: 34) }
                Link(destination: W.gasto) { RoundBtn(icon: "minus", label: "Anotar gasto") }
                Link(destination: W.entrada) { RoundBtn(icon: "plus", label: "Anotar entrada") }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct LargeView: View {
    let e: LaxEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .center, spacing: 10) {
                LaxFace(mood: e.mood, h: 64)
                Tile {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(e.hi).font(.system(size: 14, weight: .heavy, design: .rounded)).foregroundColor(W.text).lineLimit(1)
                        Text(e.msg).font(.system(size: 12, weight: .medium)).foregroundColor(W.sub)
                            .lineLimit(3).minimumScaleFactor(0.85).fixedSize(horizontal: false, vertical: true)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 12).padding(.vertical, 9)
                }
            }
            HStack(spacing: 8) {
                Tile {
                    VStack(alignment: .leading, spacing: 0) {
                        Cap(t: "Hoje")
                        Amount(v: e.today, size: 24).padding(.top, 5)
                        Text(e.todayN).font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub).lineLimit(1).padding(.top, 4)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 12).padding(.vertical, 10)
                }
                Tile {
                    VStack(alignment: .leading, spacing: 0) {
                        Cap(t: "Fim do mês")
                        Group {
                            if e.showFim { FimAmount(e: e, size: 24) }
                            else { Text("—").font(.system(size: 24, weight: .heavy, design: .rounded)).foregroundColor(W.sub) }
                        }
                        .padding(.top, 5)
                        Text(e.showFim ? e.fimL : "anote uma entrada").font(.system(size: 12, weight: .semibold))
                            .foregroundColor(W.sub).lineLimit(1).padding(.top, 4)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 12).padding(.vertical, 10)
                }
            }
            Tile {
                VStack(alignment: .leading, spacing: 0) {
                    HStack(alignment: .firstTextBaseline) {
                        Cap(t: "Últimos 7 dias")
                        Spacer(minLength: 4)
                        if e.pct != nil {
                            Text(e.pctL).font(.system(size: 11, weight: .semibold)).foregroundColor(W.sub).lineLimit(1)
                        }
                    }
                    if let p = e.pct { MonthBar(p: p).padding(.top, 7) }
                    Group {
                        if e.week.isEmpty {
                            Text(e.hide ? "Escondido pelo PIN" : "Anote seus gastos que o gráfico aparece aqui.")
                                .font(.system(size: 12, weight: .medium)).foregroundColor(W.sub)
                                .frame(maxWidth: .infinity, maxHeight: .infinity)
                        } else {
                            WeekBars(e: e, barW: 16, spread: true).padding(.horizontal, 6)
                        }
                    }
                    .padding(.top, 8)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                .padding(.horizontal, 12).padding(.top, 10).padding(.bottom, 8)
            }
            HStack(spacing: 6) {
                if e.hasLine { Link(destination: e.isCard ? W.cartoes : W.contas) { LineBox(e: e) } }
                else { Spacer(minLength: 0) }
                Link(destination: W.falar) { MicBtn(size: 36) }
                Link(destination: W.gasto) { RoundBtn(icon: "minus", label: "Anotar gasto") }
                Link(destination: W.entrada) { RoundBtn(icon: "plus", label: "Anotar entrada") }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

/* tela de bloqueio */
struct CircleView: View {
    let e: LaxEntry
    var body: some View {
        if let p = e.pct {
            Gauge(value: p) { Text("Renda") } currentValueLabel: {
                Image(systemName: "mic.fill").font(.system(size: 17, weight: .bold))
            }
            .gaugeStyle(.accessoryCircularCapacity)
            .widgetAccentable()
            .accessibilityLabel("Falar um gasto. " + e.pctL)
        } else {
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 1) {
                    Image(systemName: "mic.fill").font(.system(size: 18, weight: .bold))
                    Text("LAX").font(.system(size: 9, weight: .heavy, design: .rounded))
                }
            }
            .widgetAccentable()
            .accessibilityLabel("Falar um gasto")
        }
    }
}

struct RectView: View {
    let e: LaxEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Text("LAX · hoje").font(.system(size: 12, weight: .bold, design: .rounded)).widgetAccentable()
            Text(e.today).font(.system(size: 20, weight: .heavy, design: .rounded)).monospacedDigit()
                .lineLimit(1).minimumScaleFactor(0.6)
            if let p = e.pct {
                HStack(spacing: 6) {
                    Gauge(value: p) { EmptyView() }.gaugeStyle(.accessoryLinearCapacity)
                    if e.showFim {
                        Text((e.fimPos ? "sobra " : "falta ") + e.fimAbs).font(.system(size: 11, weight: .semibold)).lineLimit(1)
                            .fixedSize()
                    }
                }
            } else {
                Text(e.showFim ? "Fim do mês " + e.fim : e.todayN).font(.system(size: 12)).lineLimit(1)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct LaxWidgetView: View {
    @Environment(\.widgetFamily) var family
    let e: LaxEntry
    var body: some View {
        switch family {
        case .systemSmall:
            SmallView(e: e).laxBackground(LaxBG(lax: e.mood)).widgetURL(W.falar)
        case .systemMedium:
            MediumView(e: e).laxBackground(LaxBG(haloAt: UnitPoint(x: 0.12, y: 0.2), haloR: 120)).widgetURL(W.app)
        case .systemLarge, .systemExtraLarge:
            LargeView(e: e).laxBackground(LaxBG(haloAt: UnitPoint(x: 0.12, y: 0.05), haloR: 160)).widgetURL(W.app)
        case .accessoryCircular:
            CircleView(e: e).lockBackground().widgetURL(W.falar)
        case .accessoryRectangular:
            RectView(e: e).lockBackground().widgetURL(W.app)
        case .accessoryInline:
            Text("Hoje " + e.today).lockBackground().widgetURL(W.app)
        @unknown default:
            SmallView(e: e).laxBackground(LaxBG(lax: e.mood)).widgetURL(W.falar)
        }
    }
}

// MARK: - registro

struct LaxWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LaxWidget", provider: Provider()) { e in LaxWidgetView(e: e) }
            .configurationDisplayName("Lax: seu dia")
            .description("Quanto você gastou hoje, como o mês deve fechar e o microfone para anotar sem procurar o app.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge,
                                .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

@main
struct LaxWidgets: WidgetBundle {
    var body: some Widget { LaxWidget() }
}
