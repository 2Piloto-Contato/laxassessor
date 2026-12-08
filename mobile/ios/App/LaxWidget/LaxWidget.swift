import WidgetKit
import SwiftUI

/*
 Widget do LAX no iPhone: o mesmo resumo do widget do Android.
 - Tela inicial: pequeno (Lax, hoje, fim do mês, microfone), médio (+ fatura/conta e botões − +)
   e grande (+ recado do Lax).
 - Tela de bloqueio: redondo (microfone), retangular (hoje e fim do mês) e em linha.
 Os dados vêm do app já formatados (LaxShared, no chaveiro); a virada do dia é feita aqui.
 Os toques abrem laxapp://open?..., o mesmo caminho dos atalhos do ícone.
*/

// MARK: - dados

struct LaxEntry: TimelineEntry {
    let date: Date
    let raw: [String: Any]
    let fresh: Bool

    private func s(_ k: String, _ def: String = "") -> String {
        if let v = raw[k] as? String, !v.isEmpty { return v }
        return def
    }
    private func b(_ k: String, _ def: Bool) -> Bool { raw[k] as? Bool ?? def }

    var has: Bool { !raw.isEmpty }
    var hide: Bool { b("hide", false) }
    var today: String { !has ? "R$ 0,00" : fresh ? s("today", "R$ 0,00") : (hide ? "R$ •••" : "R$ 0,00") }
    var todayN: String { fresh ? s("todayN", "nada ainda") : "nada ainda" }
    var mood: String {
        let m = fresh ? s("mood", "feliz") : "feliz"
        return ["feliz", "orgulho", "preocupado", "festa"].contains(m) ? m : "feliz"
    }
    var fim: String { s("fim") }
    var fimS: String { s("fimS", fim) }
    var fimL: String { s("fimL", "deve sobrar") }
    var fimPos: Bool { b("fimPos", true) }
    var showFim: Bool { has && !fim.isEmpty }
    var line: String { s("line") }
    var isCard: Bool { s("lineK") == "card" }
    var hi: String { s("hi", "Oi!") }
    var msg: String {
        if !has { return "Me conta o que você gastou hoje que eu faço as contas." }
        return fresh ? s("msg", "Me conta o que você gastou hoje.") : "Dia novo! Me conta o que saiu hoje."
    }

    static func dayKey(_ d: Date) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    static var sample: LaxEntry {
        LaxEntry(date: Date(), raw: [
            "d": dayKey(Date()), "today": "R$ 42,90", "todayN": "2 gastos", "fim": "+ R$ 380", "fimS": "sobra R$ 380",
            "fimL": "deve sobrar", "fimPos": true, "line": "Fatura Nubank · R$ 640 · fecha dia 28", "lineK": "card",
            "mood": "feliz", "hi": "Oi!", "msg": "Mês no azul até aqui. Bora manter!"
        ], fresh: true)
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
        LaxEntry(date: date, raw: d, fresh: (d["d"] as? String) == LaxEntry.dayKey(date))
    }
}

// MARK: - cores e peças

extension UIColor {
    convenience init(argb: UInt32) {
        self.init(red: CGFloat((argb >> 16) & 0xFF) / 255, green: CGFloat((argb >> 8) & 0xFF) / 255,
                  blue: CGFloat(argb & 0xFF) / 255, alpha: CGFloat((argb >> 24) & 0xFF) / 255)
    }
}

/* as mesmas cores do Android (values/ e values-night/widget_colors.xml) */
enum W {
    static func dyn(_ light: UInt32, _ dark: UInt32) -> Color {
        Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(argb: dark) : UIColor(argb: light) })
    }
    static let top = dyn(0xFFFFFFFF, 0xFF1E2925)
    static let bot = dyn(0xFFEFF6F1, 0xFF0D1412)
    static let glow = dyn(0x3322A457, 0x4D22A457)
    static let text = dyn(0xFF14201B, 0xFFF2F7F4)
    static let sub = dyn(0xFF5E6E66, 0xFFA3B3AC)
    static let tile = dyn(0x0D0B3D2A, 0x12FFFFFF)
    static let posBg = dyn(0xFFDDF4E6, 0xFF183F2C)
    static let posTx = dyn(0xFF0B7A3E, 0xFF7FEFAE)
    static let negBg = dyn(0xFFFDE6E3, 0xFF472220)
    static let negTx = dyn(0xFFC2392B, 0xFFFF9C8E)
    static let btn = dyn(0xFF14201B, 0xFFF2F7F4)
    static let btnTx = dyn(0xFFFFFFFF, 0xFF14201B)
    static let green = Color(UIColor(argb: 0xFF22A457))

    static func url(_ q: String) -> URL { URL(string: "laxapp://open" + (q.isEmpty ? "" : "?" + q))! }
    static let app = url("")
    static let falar = url("a=falar&r=w")
    static let gasto = url("a=gasto")
    static let entrada = url("a=entrada")
    static let cartoes = url("a=cartoes")
    static let contas = url("a=contas")
}

struct LaxBG: View {
    var body: some View {
        ZStack {
            LinearGradient(colors: [W.top, W.bot], startPoint: .top, endPoint: .bottom)
            RadialGradient(colors: [W.glow, .clear], center: .topTrailing, startRadius: 0, endRadius: 220)
        }
    }
}

extension View {
    /* iOS 17 pede o fundo pela API própria (senão o widget mostra um aviso); no 16 vai por baixo, com margem */
    @ViewBuilder func laxBackground(_ accessory: Bool = false) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            if accessory { containerBackground(for: .widget) { Color.clear } }
            else { containerBackground(for: .widget) { LaxBG() } }
        } else {
            if accessory { self } else { padding(16).background(LaxBG()) }
        }
    }
}

struct LaxFace: View {
    let mood: String
    let h: CGFloat
    var body: some View {
        Image("lax_" + mood).resizable().interpolation(.high).scaledToFit().frame(height: h)
            .accessibilityHidden(true)
    }
}

struct Chip: View {
    let text: String
    let pos: Bool
    var body: some View {
        Text(text).font(.system(size: 12, weight: .bold, design: .rounded)).monospacedDigit()
            .lineLimit(1).minimumScaleFactor(0.7)
            .foregroundColor(pos ? W.posTx : W.negTx)
            .padding(.horizontal, 9).padding(.vertical, 4)
            .background(Capsule().fill(pos ? W.posBg : W.negBg))
    }
}

struct RoundBtn: View {
    let icon: String
    let size: CGFloat
    var filled = false
    var body: some View {
        Image(systemName: icon).font(.system(size: size * 0.42, weight: .bold))
            .foregroundColor(filled ? W.btnTx : W.text)
            .frame(width: size, height: size)
            .background(Circle().fill(filled ? AnyShapeStyle(W.btn) : AnyShapeStyle(W.tile)))
    }
}

struct MicPill: View {
    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: "mic.fill").font(.system(size: 14, weight: .bold))
            Text("Falar").font(.system(size: 14, weight: .bold, design: .rounded))
        }
        .foregroundColor(W.btnTx)
        .padding(.horizontal, 16).frame(height: 36)
        .background(Capsule().fill(W.btn))
    }
}

struct LineBox: View {
    let e: LaxEntry
    var body: some View {
        HStack(spacing: 7) {
            Image(systemName: e.isCard ? "creditcard.fill" : "bell.fill").font(.system(size: 12, weight: .semibold))
                .foregroundColor(W.green)
            Text(e.line).font(.system(size: 12, weight: .semibold)).foregroundColor(W.text)
                .lineLimit(1).minimumScaleFactor(0.75)
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 10).frame(height: 36)
        .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(W.tile))
    }
}

// MARK: - tamanhos

struct SmallView: View {
    let e: LaxEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top, spacing: 0) {
                LaxFace(mood: e.mood, h: 46)
                Spacer(minLength: 4)
                RoundBtn(icon: "mic.fill", size: 34, filled: true)
            }
            Spacer(minLength: 4)
            Text("Gastei hoje").font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub)
            Text(e.today).font(.system(size: 26, weight: .bold, design: .rounded)).monospacedDigit()
                .foregroundColor(W.text).lineLimit(1).minimumScaleFactor(0.55)
            Spacer(minLength: 4)
            if e.showFim { Chip(text: e.fimS, pos: e.fimPos) }
            else { Text(e.todayN).font(.system(size: 12, weight: .medium)).foregroundColor(W.sub).lineLimit(1) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

struct MediumView: View {
    let e: LaxEntry
    var body: some View {
        VStack(spacing: 10) {
            HStack(alignment: .center, spacing: 10) {
                LaxFace(mood: e.mood, h: 58)
                VStack(alignment: .leading, spacing: 1) {
                    Text("Gastei hoje").font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub)
                    Text(e.today).font(.system(size: 28, weight: .bold, design: .rounded)).monospacedDigit()
                        .foregroundColor(W.text).lineLimit(1).minimumScaleFactor(0.55)
                    Text(e.todayN).font(.system(size: 12, weight: .medium)).foregroundColor(W.sub).lineLimit(1)
                }
                Spacer(minLength: 0)
                VStack(alignment: .trailing, spacing: 3) {
                    Text("Fim do mês").font(.system(size: 11, weight: .semibold)).foregroundColor(W.sub)
                    if e.showFim { Chip(text: e.fim, pos: e.fimPos) }
                    else { Text("anote uma entrada").font(.system(size: 11)).foregroundColor(W.sub).lineLimit(1) }
                }
            }
            HStack(spacing: 6) {
                if e.line.isEmpty {
                    Link(destination: W.falar) { MicPill() }
                    Spacer(minLength: 0)
                } else {
                    Link(destination: e.isCard ? W.cartoes : W.contas) { LineBox(e: e) }
                    Link(destination: W.falar) { RoundBtn(icon: "mic.fill", size: 34, filled: true) }
                }
                Link(destination: W.gasto) { RoundBtn(icon: "minus", size: 34) }
                Link(destination: W.entrada) { RoundBtn(icon: "plus", size: 34) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

struct LargeView: View {
    let e: LaxEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .center, spacing: 12) {
                LaxFace(mood: e.mood, h: 84)
                VStack(alignment: .leading, spacing: 3) {
                    Text(e.hi).font(.system(size: 15, weight: .bold, design: .rounded)).foregroundColor(W.text)
                    Text(e.msg).font(.system(size: 13)).foregroundColor(W.sub).lineLimit(3).minimumScaleFactor(0.85)
                }
                Spacer(minLength: 0)
            }
            HStack(spacing: 10) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Gastei hoje").font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub)
                    Text(e.today).font(.system(size: 26, weight: .bold, design: .rounded)).monospacedDigit()
                        .foregroundColor(W.text).lineLimit(1).minimumScaleFactor(0.55)
                    Text(e.todayN).font(.system(size: 12)).foregroundColor(W.sub).lineLimit(1)
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(12)
                .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(W.tile))
                VStack(alignment: .leading, spacing: 2) {
                    Text("Fim do mês").font(.system(size: 12, weight: .semibold)).foregroundColor(W.sub)
                    if e.showFim {
                        Text(e.fim).font(.system(size: 26, weight: .bold, design: .rounded)).monospacedDigit()
                            .foregroundColor(e.fimPos ? W.posTx : W.negTx).lineLimit(1).minimumScaleFactor(0.55)
                        Text(e.fimL).font(.system(size: 12)).foregroundColor(W.sub).lineLimit(1)
                    } else {
                        Text("—").font(.system(size: 26, weight: .bold, design: .rounded)).foregroundColor(W.sub)
                        Text("anote uma entrada").font(.system(size: 12)).foregroundColor(W.sub).lineLimit(1)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(12)
                .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(W.tile))
            }
            if !e.line.isEmpty { Link(destination: e.isCard ? W.cartoes : W.contas) { LineBox(e: e) } }
            Spacer(minLength: 0)
            HStack(spacing: 8) {
                Link(destination: W.falar) { MicPill() }
                Spacer(minLength: 0)
                Link(destination: W.gasto) { RoundBtn(icon: "minus", size: 36) }
                Link(destination: W.entrada) { RoundBtn(icon: "plus", size: 36) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

/* tela de bloqueio */
struct CircleView: View {
    var body: some View {
        ZStack {
            AccessoryWidgetBackground()
            VStack(spacing: 1) {
                Image(systemName: "mic.fill").font(.system(size: 18, weight: .bold))
                Text("LAX").font(.system(size: 9, weight: .bold, design: .rounded))
            }
        }
        .widgetAccentable()
    }
}

struct RectView: View {
    let e: LaxEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("LAX · hoje").font(.system(size: 12, weight: .semibold)).widgetAccentable()
            Text(e.today).font(.system(size: 20, weight: .bold, design: .rounded)).monospacedDigit()
                .lineLimit(1).minimumScaleFactor(0.6)
            Text(e.showFim ? "Fim do mês " + e.fim : e.todayN).font(.system(size: 12)).lineLimit(1)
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
            SmallView(e: e).laxBackground().widgetURL(W.falar)
        case .systemMedium:
            MediumView(e: e).laxBackground().widgetURL(W.app)
        case .systemLarge, .systemExtraLarge:
            LargeView(e: e).laxBackground().widgetURL(W.app)
        case .accessoryCircular:
            CircleView().laxBackground(true).widgetURL(W.falar)
        case .accessoryRectangular:
            RectView(e: e).laxBackground(true).widgetURL(W.app)
        case .accessoryInline:
            Text("Hoje " + e.today).laxBackground(true).widgetURL(W.app)
        @unknown default:
            SmallView(e: e).laxBackground().widgetURL(W.falar)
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
