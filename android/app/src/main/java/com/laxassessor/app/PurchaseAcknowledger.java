package com.laxassessor.app;

import android.content.Context;
import android.util.Log;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryPurchasesParams;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/** Confirma (acknowledge) assinaturas pagas que ainda não foram confirmadas. */
final class PurchaseAcknowledger {
    private static final String TAG = "LaxBilling";

    static void run(Context ctx) {
        final BillingClient client = BillingClient.newBuilder(ctx)
                .setListener((result, purchases) -> { })
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult setup) {
                if (setup.getResponseCode() != BillingClient.BillingResponseCode.OK) { client.endConnection(); return; }
                client.queryPurchasesAsync(
                        QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
                        (res, list) -> {
                            List<Purchase> todo = new ArrayList<>();
                            if (list != null) for (Purchase p : list)
                                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED && !p.isAcknowledged()) todo.add(p);
                            if (todo.isEmpty()) { client.endConnection(); return; }
                            AtomicInteger left = new AtomicInteger(todo.size());
                            for (Purchase p : todo) {
                                client.acknowledgePurchase(
                                        AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
                                        r -> {
                                            Log.i(TAG, "acknowledge: " + r.getResponseCode());
                                            if (left.decrementAndGet() == 0) client.endConnection();
                                        });
                            }
                        });
            }
            @Override public void onBillingServiceDisconnected() { }
        });
    }

    private PurchaseAcknowledger() { }
}
