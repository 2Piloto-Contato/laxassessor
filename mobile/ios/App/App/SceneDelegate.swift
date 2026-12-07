import UIKit

// SwiftUI owns the window, and a scene delegate that implements
// scene(_:openURLContexts:) would take URL delivery away from App.swift's .onOpenURL.
// Aqui ficam só os atalhos do ícone (toque longo no LAX), que o SwiftUI não entrega.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        if let item = connectionOptions.shortcutItem, let u = SceneDelegate.url(item) { LaxPlugin.pendingUrl = u }
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        guard let u = SceneDelegate.url(shortcutItem) else { completionHandler(false); return }
        LaxPlugin.deliver(u)
        completionHandler(true)
    }

    /** Os atalhos guardam o mesmo link do Android (laxapp://open?a=gasto) em userInfo["url"]. */
    static func url(_ item: UIApplicationShortcutItem) -> String? {
        guard let s = item.userInfo?["url"] as? String, let url = URL(string: s) else { return nil }
        return LaxPlugin.local(url)
    }
}
