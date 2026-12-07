package com.laxassessor.app;

import android.app.Activity;
import android.content.ComponentName;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

/** Troca o ícone da tela inicial (conquista "Chuva de moedas"). Sem tela: liga um apelido, desliga o outro e fecha. */
public class IconActivity extends Activity {
    private static final String[][] ICONS = {{"lax", ".IconeLax"}, {"moedas", ".IconeMoedas"}};

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Uri u = getIntent().getData();
        String want = u == null ? null : u.getQueryParameter("i");
        boolean known = false;
        for (String[] ic : ICONS) if (ic[0].equals(want)) known = true;
        if (known) {
            PackageManager pm = getPackageManager();
            for (String[] ic : ICONS) {
                ComponentName c = new ComponentName(this, getPackageName() + ic[1]);
                int st = ic[0].equals(want) ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                        : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
                pm.setComponentEnabledSetting(c, st, PackageManager.DONT_KILL_APP);
            }
            Toast.makeText(this, "Ícone trocado. Pode levar alguns segundos para aparecer.", Toast.LENGTH_LONG).show();
        }
        finish();
    }
}
