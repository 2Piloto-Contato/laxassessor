import Foundation
import Security

/*
 Resumo do dia que o app entrega ao widget.
 Fica no chaveiro (keychain), num grupo do mesmo time ("TEAMID.com.laxassessor.shared"), que o app e o widget
 podem ler. Assim não é preciso registrar um App Group na conta de desenvolvedor.
 Sem esse direito (simulador sem assinatura) cada um lê só o seu, e o widget mostra o estado vazio.
*/
enum LaxShared {
    static let service = "com.laxassessor.widget"
    static let account = "resumo"

    private static var base: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: service,
         kSecAttrAccount as String: account]
    }

    static func save(_ data: Data) {
        let attrs: [String: Any] = [kSecValueData as String: data,
                                    kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]
        let st = SecItemUpdate(base as CFDictionary, attrs as CFDictionary)
        if st == errSecItemNotFound {
            var a = base
            a.merge(attrs) { $1 }
            SecItemAdd(a as CFDictionary, nil)
        }
    }

    static func read() -> [String: Any]? {
        var q = base
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let d = out as? Data else { return nil }
        return (try? JSONSerialization.jsonObject(with: d)) as? [String: Any]
    }
}
