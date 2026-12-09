import Foundation
import UIKit
import Capacitor
import StoreKit
import LocalAuthentication
import WidgetKit
import AVFoundation

/*
 Plugin "Lax" do iPhone: o mesmo contrato do LaxPlugin.java do Android, para o native.js tratar os dois igual.
 - pending / evento "intent": atalhos do ícone (toque longo) e links laxapp://
 - setIcon: troca o ícone da tela inicial (ícone alternativo)
 - bioAvailable / bioAuth: Face ID ou Touch ID
 - billingDetails / billingPurchases / billingBuy / billingRestore: assinatura pela App Store (StoreKit 2)
 - widget / widgetCount / widgetPin: resumo do dia para o widget (LaxShared) e quantos estão na tela
 - audioPlayback / playAudio / stopAudio: a voz do Lax tocada pelo iPhone (AVAudioPlayer), sem depender do som da página
*/
@objc(LaxPlugin)
public class LaxPlugin: CAPPlugin, CAPBridgedPlugin, AVAudioPlayerDelegate {
    public let identifier = "LaxPlugin"
    public let jsName = "Lax"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "pending", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setIcon", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "bioAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "bioAuth", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "billingDetails", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "billingPurchases", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "billingBuy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "billingRestore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "widget", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "widgetCount", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "widgetPin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "audioPlayback", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "playAudio", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopAudio", returnType: CAPPluginReturnPromise)
    ]

    /* ---------------- o que chega de fora ---------------- */
    /** Atalho escolhido antes do app (e do plugin) existir: guardado até o app web pedir. */
    static var pendingUrl: String?
    static weak var shared: LaxPlugin?
    private var updates: Task<Void, Never>?

    /** laxapp://open?a=gasto vira "./?a=gasto", igual ao Android. */
    static func local(_ url: URL) -> String? {
        guard url.scheme == "laxapp" else { return nil }
        return "./?" + (URLComponents(url: url, resolvingAgainstBaseURL: false)?.percentEncodedQuery ?? "")
    }

    /** Chamado pelo SceneDelegate quando a pessoa toca num atalho do ícone. */
    static func deliver(_ url: String) {
        if let p = shared { p.notifyListeners("intent", data: ["url": url], retainUntilConsumed: true) } else { pendingUrl = url }
    }

    public override func load() {
        LaxPlugin.shared = self
        /* app aberto (de fechado) por um link laxapp:// */
        if LaxPlugin.pendingUrl == nil, let url = ApplicationDelegateProxy.shared.lastURL { LaxPlugin.pendingUrl = LaxPlugin.local(url) }
        NotificationCenter.default.addObserver(self, selector: #selector(openURL(_:)), name: .capacitorOpenURL, object: nil)
        /* renovações e compras feitas fora do app (ou que terminaram depois) */
        updates = Task.detached {
            for await r in Transaction.updates { if case .verified(let t) = r { await t.finish() } }
        }
    }

    deinit { updates?.cancel() }

    @objc func openURL(_ n: Notification) {
        guard let o = n.object as? [String: Any], let url = o["url"] as? URL, let u = LaxPlugin.local(url) else { return }
        notifyListeners("intent", data: ["url": u], retainUntilConsumed: true)
    }

    @objc func pending(_ call: CAPPluginCall) {
        var o: [String: Any] = [:]
        if let u = LaxPlugin.pendingUrl { o["url"] = u }
        LaxPlugin.pendingUrl = nil
        call.resolve(o)
    }

    /* ---------------- widget ---------------- */
    /** Guarda o resumo do dia (já formatado pelo app web) e pede ao iPhone para redesenhar os widgets. */
    @objc func widget(_ call: CAPPluginCall) {
        let o: [String: Any] = (call.getObject("data") ?? [:]).mapValues { $0 as Any }
        guard JSONSerialization.isValidJSONObject(o), let d = try? JSONSerialization.data(withJSONObject: o) else {
            call.reject("resumo inválido"); return
        }
        LaxShared.save(d)
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    /** Quantos widgets do LAX estão na tela. O iPhone não deixa o app pôr o widget sozinho (canPin falso). */
    @objc func widgetCount(_ call: CAPPluginCall) {
        WidgetCenter.shared.getCurrentConfigurations { r in
            let n = (try? r.get())?.count ?? 0
            call.resolve(["n": n, "canPin": false])
        }
    }

    @objc func widgetPin(_ call: CAPPluginCall) { call.resolve(["ok": false]) }

    /* depois de ouvir, o microfone deixa o áudio em modo de gravação: volta para "tocar",
       no alto-falante e mesmo com a chave de silencioso ligada (a voz do Lax é o app falando) */
    @objc func audioPlayback(_ call: CAPPluginCall) {
        LaxPlugin.playback()
        call.resolve(["ok": true])
    }
    static func playback() {
        let s = AVAudioSession.sharedInstance()
        try? s.setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        try? s.setActive(true)
    }

    /* ---------------- voz do Lax tocada pelo próprio iPhone ----------------
       O som da página (Web Audio / <audio>) dentro do app pode ficar mudo: respeita a chave de
       silencioso e é cortado depois do microfone. Aqui a fala toca pelo AVAudioPlayer, no modo
       "playback", como a voz do aparelho. file = caminho dentro de public (ex.: "voz/ola_1.mp3");
       b64 = mp3 vindo do servidor. O fim chega pelo evento "audioEnd" com o mesmo id. */
    private var player: AVAudioPlayer?
    private var playerId: Int = 0
    @objc func playAudio(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        var data: Data?
        if let f = call.getString("file"), !f.contains("..") {
            let url = Bundle.main.bundleURL.appendingPathComponent("public").appendingPathComponent(f)
            data = try? Data(contentsOf: url)
        } else if let b = call.getString("b64") {
            data = Data(base64Encoded: b)
        }
        guard let d = data else { call.resolve(["ok": false, "error": "sem áudio"]); return }
        DispatchQueue.main.async {
            self.finish(stopped: true)
            LaxPlugin.playback()
            do {
                let p = try AVAudioPlayer(data: d)
                p.delegate = self
                p.volume = 1
                p.prepareToPlay()
                self.player = p
                self.playerId = id
                let ok = p.play()
                if !ok { self.player = nil }
                call.resolve(["ok": ok, "duration": p.duration])
            } catch {
                call.resolve(["ok": false, "error": error.localizedDescription])
            }
        }
    }
    @objc func stopAudio(_ call: CAPPluginCall) {
        /* só para o que já estava tocando quando o app pediu (não corta uma fala nova que chegou antes) */
        let upTo = call.getInt("upTo") ?? Int.max
        DispatchQueue.main.async { if self.playerId <= upTo { self.finish(stopped: true) }; call.resolve(["ok": true]) }
    }
    private func finish(stopped: Bool) {
        guard let p = player else { return }
        p.delegate = nil
        if p.isPlaying { p.stop() }
        player = nil
        notifyListeners("audioEnd", data: ["id": playerId, "stopped": stopped])
    }
    public func audioPlayerDidFinishPlaying(_ p: AVAudioPlayer, successfully flag: Bool) {
        DispatchQueue.main.async { if p === self.player { self.finish(stopped: false) } }
    }
    public func audioPlayerDecodeErrorDidOccur(_ p: AVAudioPlayer, error: Error?) {
        DispatchQueue.main.async { if p === self.player { self.finish(stopped: true) } }
    }

    /* ---------------- ícone da tela inicial ---------------- */
    @objc func setIcon(_ call: CAPPluginCall) {
        let want = call.getString("id") ?? "lax"
        let name: String?
        switch want { case "lax": name = nil; case "moedas": name = "IconeMoedas"; default: call.reject("ícone desconhecido"); return }
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else { call.reject("este aparelho não troca o ícone"); return }
            if UIApplication.shared.alternateIconName == name { call.resolve(); return }
            UIApplication.shared.setAlternateIconName(name) { e in if let e = e { call.reject(e.localizedDescription) } else { call.resolve() } }
        }
    }

    /* ---------------- Face ID / Touch ID ---------------- */
    @objc func bioAvailable(_ call: CAPPluginCall) {
        var e: NSError?
        call.resolve(["ok": LAContext().canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &e)])
    }

    @objc func bioAuth(_ call: CAPPluginCall) {
        let ctx = LAContext()
        ctx.localizedFallbackTitle = ""            // sem "Digitar código do iPhone": quem não confirmar usa o PIN do Lax
        ctx.localizedCancelTitle = "Usar o PIN"
        let why = call.getString("title") ?? "Abrir o LAX"
        ctx.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: why) { ok, e in
            if ok { call.resolve() } else { call.reject("cancel: " + (e?.localizedDescription ?? "")) }
        }
    }

    /* ---------------- assinatura (App Store) ---------------- */
    private func ids(_ call: CAPPluginCall) -> [String] { (call.getArray("ids") ?? []).compactMap { $0 as? String } }

    @objc func billingDetails(_ call: CAPPluginCall) {
        let want = ids(call)
        Task {
            do {
                let ps = try await Product.products(for: want)
                let items: [[String: Any]] = ps.map { p in
                    var o: [String: Any] = ["itemId": p.id, "title": p.displayName,
                                            "price": ["value": "\(p.price)", "currency": p.priceFormatStyle.currencyCode]]
                    if let intro = p.subscription?.introductoryOffer, intro.paymentMode == .freeTrial {
                        o["trialDays"] = LaxPlugin.days(intro.period)
                    }
                    return o
                }
                call.resolve(["items": items])
            } catch { call.reject("App Store indisponível: \(error.localizedDescription)") }
        }
    }

    private static func days(_ p: Product.SubscriptionPeriod) -> Int {
        switch p.unit { case .day: return p.value; case .week: return p.value * 7; case .month: return p.value * 30; case .year: return p.value * 365; @unknown default: return p.value }
    }

    /** Assinaturas que valem agora (a App Store confere a assinatura de cada uma no próprio aparelho). */
    private static func active() async -> [[String: Any]] {
        var items: [[String: Any]] = []
        for await r in Transaction.currentEntitlements {
            guard case .verified(let t) = r, t.revocationDate == nil, t.productType == .autoRenewable else { continue }
            if let exp = t.expirationDate, exp < Date() { continue }
            items.append(["itemId": t.productID, "purchaseToken": String(t.originalID)])
        }
        return items
    }

    @objc func billingPurchases(_ call: CAPPluginCall) {
        Task { call.resolve(["items": await LaxPlugin.active()]) }
    }

    /** "Restaurar compras": busca na App Store as assinaturas desta conta Apple (pode pedir a senha). */
    @objc func billingRestore(_ call: CAPPluginCall) {
        Task {
            do { try await AppStore.sync() } catch { call.reject("cancel: \(error.localizedDescription)"); return }
            call.resolve(["items": await LaxPlugin.active()])
        }
    }

    @objc func billingBuy(_ call: CAPPluginCall) {
        guard let sku = call.getString("sku") else { call.reject("sem plano"); return }
        Task { @MainActor in
            do {
                guard let p = try await Product.products(for: [sku]).first else { call.reject("plano não encontrado na App Store"); return }
                let r: Product.PurchaseResult
                if #available(iOS 17.0, *), let scene = self.bridge?.viewController?.view.window?.windowScene {
                    r = try await p.purchase(confirmIn: scene)
                } else {
                    r = try await p.purchase()
                }
                switch r {
                case .success(let v):
                    guard case .verified(let t) = v else { call.reject("compra não confirmada pela App Store"); return }
                    await t.finish()
                    call.resolve()
                case .userCancelled: call.reject("cancel")
                case .pending: call.resolve(["pending": true])     // esperando aprovação (Compartilhamento Familiar, por exemplo)
                @unknown default: call.reject("compra não concluída")
                }
            } catch { call.reject("compra não concluída: \(error.localizedDescription)") }
        }
    }
}

/** A tela do app: igual à do Capacitor, mais o plugin do Lax. */
class LaxViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(LaxPlugin())
    }
}
