package com.laxassessor.app;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        /* aberto pela lista de recentes: não repete o atalho, texto compartilhado ou botão de notificação que abriu o app da outra vez */
        Intent in = getIntent();
        if (in != null && (in.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) setIntent(new Intent(Intent.ACTION_MAIN).setClass(this, MainActivity.class));
        registerPlugin(LaxPlugin.class);   // assinatura, digital, ícone e atalhos
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
