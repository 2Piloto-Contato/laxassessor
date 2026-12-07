package com.laxassessor.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(LaxPlugin.class);   // assinatura, digital, ícone e atalhos
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
