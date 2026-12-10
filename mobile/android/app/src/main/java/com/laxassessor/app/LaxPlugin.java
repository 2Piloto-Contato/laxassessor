package com.laxassessor.app;

import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.widget.Toast;

import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;

import java.util.ArrayList;
import java.util.List;

/** A ponte do LAX com o Android: assinatura (Google Play Billing), digital ou rosto,
 *  troca do ícone da tela inicial e o que chega de fora (atalhos do ícone, texto compartilhado). */
@CapacitorPlugin(name = "Lax")
public class LaxPlugin extends Plugin {

    /* ---------------- o que chega de fora ---------------- */
    private String pendingUrl = null;

    @Override
    public void load() {
        Intent it = getActivity().getIntent();
        // reaberto pela lista de apps recentes (ou o Android recriou o app): o atalho/compartilhamento já foi usado, não repete
        boolean old = it != null && (it.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        pendingUrl = old ? null : urlOf(it);
        if (it != null && pendingUrl != null) { Intent c = new Intent(it).setData(null).setAction(Intent.ACTION_MAIN); c.removeExtra(Intent.EXTRA_TEXT); getActivity().setIntent(c); }
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        String u = urlOf(intent);
        if (u != null) {
            JSObject o = new JSObject();
            o.put("url", u);
            notifyListeners("intent", o, true);
        }
    }

    /** Atalho do ícone (laxapp://open?a=gasto) ou texto compartilhado com o Lax vira "./?a=...&text=...". */
    static String urlOf(Intent i) {
        if (i == null) return null;
        if (Intent.ACTION_SEND.equals(i.getAction())) {
            /* alguns apps mandam texto com formatação (CharSequence), que getStringExtra devolve vazio */
            CharSequence ct = i.getCharSequenceExtra(Intent.EXTRA_TEXT), cs = i.getCharSequenceExtra(Intent.EXTRA_SUBJECT);
            String t = ct != null ? ct.toString() : null, s = cs != null ? cs.toString() : null;
            String all = ((s != null ? s + "\n" : "") + (t != null ? t : "")).trim();
            return all.isEmpty() ? null : "./?text=" + Uri.encode(all);
        }
        Uri d = i.getData();
        if (d != null && "laxapp".equals(d.getScheme())) return "./?" + (d.getEncodedQuery() != null ? d.getEncodedQuery() : "");
        return null;
    }

    /* ---------------- widget da tela inicial ---------------- */
    /** O app manda o resumo já formatado (hoje, fim do mês, fatura, humor do Lax); o widget só desenha. */
    @PluginMethod
    public void widget(PluginCall call) {
        JSObject d = call.getObject("data", new JSObject());
        getContext().getSharedPreferences(LaxWidget.PREFS, android.content.Context.MODE_PRIVATE).edit().putString("data", d.toString()).apply();
        LaxWidget.refresh(getContext());
        call.resolve();
    }

    /** Tem widget na tela inicial? (para o app não oferecer de novo) */
    @PluginMethod
    public void widgetCount(PluginCall call) {
        android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(getContext());
        JSObject o = new JSObject();
        o.put("n", m.getAppWidgetIds(new ComponentName(getContext(), LaxWidget.class)).length);
        o.put("canPin", android.os.Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported());
        call.resolve(o);
    }

    /** Pede ao celular para pôr o widget na tela inicial (o próprio Android mostra a confirmação). */
    @PluginMethod
    public void widgetPin(PluginCall call) {
        android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(getContext());
        boolean ok = android.os.Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported()
            && m.requestPinAppWidget(new ComponentName(getContext(), LaxWidget.class), null, null);
        JSObject o = new JSObject();
        o.put("ok", ok);
        call.resolve(o);
    }

    @PluginMethod
    public void pending(PluginCall call) {
        JSObject o = new JSObject();
        if (pendingUrl != null) o.put("url", pendingUrl);
        pendingUrl = null;
        call.resolve(o);
    }

    /* ---------------- ícone da tela inicial ---------------- */
    private static final String[][] ICONS = {{"lax", ".IconeLax"}, {"moedas", ".IconeMoedas"}};

    @PluginMethod
    public void setIcon(PluginCall call) {
        String want = call.getString("id", "lax");
        boolean known = false;
        for (String[] ic : ICONS) if (ic[0].equals(want)) known = true;
        if (!known) { call.reject("ícone desconhecido"); return; }
        PackageManager pm = getContext().getPackageManager();
        for (String[] ic : ICONS) {
            ComponentName c = new ComponentName(getContext(), getContext().getPackageName() + ic[1]);
            int st = ic[0].equals(want) ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
            pm.setComponentEnabledSetting(c, st, PackageManager.DONT_KILL_APP);
        }
        call.resolve();
    }

    /* ---------------- digital ou rosto ---------------- */
    private static final int AUTH = BiometricManager.Authenticators.BIOMETRIC_WEAK;

    @PluginMethod
    public void bioAvailable(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", BiometricManager.from(getContext()).canAuthenticate(AUTH) == BiometricManager.BIOMETRIC_SUCCESS);
        call.resolve(o);
    }

    @PluginMethod
    public void bioAuth(PluginCall call) {
        final String title = call.getString("title", "LAX");
        getActivity().runOnUiThread(() -> {
            BiometricPrompt p = new BiometricPrompt((FragmentActivity) getActivity(), ContextCompat.getMainExecutor(getContext()),
                new BiometricPrompt.AuthenticationCallback() {
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { call.resolve(); }
                    @Override public void onAuthenticationError(int code, CharSequence msg) { call.reject("cancel: " + msg); }
                });
            p.authenticate(new BiometricPrompt.PromptInfo.Builder()
                .setTitle(title).setSubtitle("Use a digital ou o rosto")
                .setNegativeButtonText("Usar o PIN").setAllowedAuthenticators(AUTH).build());
        });
    }

    /* ---------------- assinatura (Google Play Billing) ---------------- */
    private BillingClient billing;
    private PluginCall buyCall;
    private final android.os.Handler main = new android.os.Handler(android.os.Looper.getMainLooper());

    private interface Ready { void run(BillingClient c); }

    /* Quem pediu algo enquanto a conexão com a Google Play ainda abria espera aqui.
       Se a conexão cair ou demorar mais de 15 s, todos recebem um erro e o app avisa a pessoa,
       em vez de ficar esperando para sempre. Tudo roda na linha principal, uma coisa de cada vez. */
    private final List<PluginCall> waitCalls = new ArrayList<>();
    private final List<Ready> waitRuns = new ArrayList<>();
    private boolean connecting = false;
    private static final long CONNECT_TIMEOUT_MS = 15_000;

    private void withBilling(PluginCall call, Ready r) {
        main.post(() -> {
            if (billing != null && billing.isReady()) { r.run(billing); return; }
            if (billing == null) {
                billing = BillingClient.newBuilder(getContext())
                    .setListener(this::onPurchases)
                    .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                    .enableAutoServiceReconnection()   // a biblioteca reconecta sozinha numa próxima chamada
                    .build();
            }
            waitCalls.add(call); waitRuns.add(r);
            main.postDelayed(() -> {
                int i = waitCalls.indexOf(call);
                if (i < 0) return;
                waitCalls.remove(i); waitRuns.remove(i);
                call.reject("Google Play não respondeu (tempo esgotado)");
            }, CONNECT_TIMEOUT_MS);
            if (connecting) return;
            connecting = true;
            billing.startConnection(new BillingClientStateListener() {
                @Override public void onBillingSetupFinished(BillingResult res) {
                    main.post(() -> {
                        connecting = false;
                        int code = res.getResponseCode();
                        flushWaiting(code == BillingClient.BillingResponseCode.OK ? null : "Google Play indisponível (" + code + ")");
                    });
                }
                @Override public void onBillingServiceDisconnected() {
                    main.post(() -> {
                        connecting = false;
                        flushWaiting("Google Play desconectou");
                        /* caiu no meio de uma compra: o app avisa e confere a assinatura de novo depois */
                        PluginCall b = buyCall; buyCall = null;
                        if (b != null) b.reject("Google Play desconectou");
                    });
                }
            });
        });
    }

    private void flushWaiting(String error) {
        List<PluginCall> cs = new ArrayList<>(waitCalls);
        List<Ready> rs = new ArrayList<>(waitRuns);
        waitCalls.clear(); waitRuns.clear();
        for (int i = 0; i < cs.size(); i++) {
            if (error == null && billing != null) {
                try { rs.get(i).run(billing); } catch (Exception e) { cs.get(i).reject("Google Play: " + e.getMessage()); }
            } else cs.get(i).reject(error == null ? "Google Play indisponível" : error);
        }
    }

    private void onPurchases(BillingResult res, List<Purchase> list) {
        PluginCall c = buyCall; buyCall = null;
        int code = res.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && list != null) {
            for (Purchase p : list) acknowledge(p);
            if (c != null) c.resolve();
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            if (c != null) c.reject("cancel");
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            if (c != null) c.resolve();
        } else if (c != null) c.reject("compra não concluída (" + code + ")");
    }

    /** Sem confirmar, o Google devolve o dinheiro em 3 dias. */
    private void acknowledge(Purchase p) {
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || p.isAcknowledged() || billing == null) return;
        billing.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> {
            /* falhou (sem internet, serviço caiu): tenta de novo daqui a 1 minuto; a próxima volta ao app também confere */
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> { if (billing != null && billing.isReady()) acknowledge(p); }, 60_000);
        });
    }

    private QueryProductDetailsParams params(List<String> ids) {
        List<QueryProductDetailsParams.Product> L = new ArrayList<>();
        for (String id : ids) L.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.SUBS).build());
        return QueryProductDetailsParams.newBuilder().setProductList(L).build();
    }

    private static List<String> strings(JSONArray a) {
        List<String> L = new ArrayList<>();
        if (a != null) for (int i = 0; i < a.length(); i++) L.add(a.optString(i));
        return L;
    }

    /** Preço que se repete (o da assinatura em si, depois do período grátis). */
    private static ProductDetails.PricingPhase recurring(ProductDetails d) {
        List<ProductDetails.SubscriptionOfferDetails> offers = d.getSubscriptionOfferDetails();
        if (offers == null) return null;
        ProductDetails.PricingPhase best = null;
        for (ProductDetails.SubscriptionOfferDetails o : offers)
            for (ProductDetails.PricingPhase ph : o.getPricingPhases().getPricingPhaseList())
                if (ph.getRecurrenceMode() == ProductDetails.RecurrenceMode.INFINITE_RECURRING) { if (o.getOfferId() == null) return ph; if (best == null) best = ph; }
        return best;
    }

    @PluginMethod
    public void billingDetails(PluginCall call) {
        List<String> ids = strings(call.getArray("ids", new JSArray()));
        withBilling(call, c -> c.queryProductDetailsAsync(params(ids), (res, out) -> {
            JSArray items = new JSArray();
            if (out != null) for (ProductDetails d : out.getProductDetailsList()) {
                JSObject o = new JSObject();
                o.put("itemId", d.getProductId());
                o.put("title", d.getName());
                ProductDetails.PricingPhase ph = recurring(d);
                if (ph != null) {
                    JSObject pr = new JSObject();
                    pr.put("value", String.valueOf(ph.getPriceAmountMicros() / 1e6));
                    pr.put("currency", ph.getPriceCurrencyCode());
                    o.put("price", pr);
                }
                items.put(o);
            }
            JSObject r = new JSObject(); r.put("items", items); call.resolve(r);
        }));
    }

    @PluginMethod
    public void billingPurchases(PluginCall call) {
        withBilling(call, c -> c.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(), (res, list) -> {
                // erro passageiro da Play Store (sem internet, serviço fora): não responde "nenhuma assinatura", senão quem pagou ficaria bloqueado
                if (res.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.reject("Google Play indisponível (" + res.getResponseCode() + ")"); return; }
                JSArray items = new JSArray();
                if (list != null) for (Purchase p : list) {
                    if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
                    acknowledge(p);
                    for (String id : p.getProducts()) {
                        JSObject o = new JSObject(); o.put("itemId", id); o.put("purchaseToken", p.getPurchaseToken()); items.put(o);
                    }
                }
                JSObject r = new JSObject(); r.put("items", items); call.resolve(r);
            }));
    }

    @PluginMethod
    public void billingBuy(PluginCall call) {
        String sku = call.getString("sku");
        if (sku == null) { call.reject("sem plano"); return; }
        List<String> ids = new ArrayList<>(); ids.add(sku);
        withBilling(call, c -> c.queryProductDetailsAsync(params(ids), (res, out) -> {
            ProductDetails d = out == null || out.getProductDetailsList().isEmpty() ? null : out.getProductDetailsList().get(0);
            if (d == null || d.getSubscriptionOfferDetails() == null || d.getSubscriptionOfferDetails().isEmpty()) {
                call.reject("plano não encontrado na Google Play"); return;
            }
            /* o plano básico, sem oferta: os 7 dias grátis já foram dados dentro do app, sem cartão */
            ProductDetails.SubscriptionOfferDetails pick = null;
            for (ProductDetails.SubscriptionOfferDetails o : d.getSubscriptionOfferDetails())
                if (o.getOfferId() == null) { pick = o; break; }
            if (pick == null) pick = d.getSubscriptionOfferDetails().get(0);
            List<BillingFlowParams.ProductDetailsParams> L = new ArrayList<>();
            L.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).setOfferToken(pick.getOfferToken()).build());
            final BillingFlowParams fp = BillingFlowParams.newBuilder().setProductDetailsParamsList(L).build();
            getActivity().runOnUiThread(() -> {
                buyCall = call;
                BillingResult r = c.launchBillingFlow(getActivity(), fp);
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { buyCall = null; call.reject("não abriu o pagamento (" + r.getResponseCode() + ")"); }
            });
        }));
    }
}
