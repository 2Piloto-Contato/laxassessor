package com.laxassessor.app;

import com.google.androidbrowserhelper.playbilling.digitalgoods.DigitalGoodsRequestHandler;

/** Ponte entre o site (Digital Goods API) e o Google Play. O Chrome liga este serviço sempre que o site
 *  consulta a assinatura, e aproveitamos para confirmar compras novas (senão o Google devolve o dinheiro em 3 dias). */
public class DelegationService extends com.google.androidbrowserhelper.trusted.DelegationService {
    @Override
    public void onCreate() {
        super.onCreate();
        registerExtraCommandHandler(new DigitalGoodsRequestHandler(getApplicationContext()));
        PurchaseAcknowledger.run(getApplicationContext());
    }
}
