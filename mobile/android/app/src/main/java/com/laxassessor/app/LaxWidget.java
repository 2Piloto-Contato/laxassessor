package com.laxassessor.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Widget da tela inicial: o Lax (com a cara do mês), quanto saiu hoje, a previsão do fim do mês,
 *  a próxima fatura/conta e o microfone. O app manda um resumo pronto (LaxPlugin.widget); aqui só desenha.
 *  Três tamanhos: 2x2, 4x2 e 4x3 ou maior. No Android 12+ o próprio celular escolhe ao redimensionar. */
public class LaxWidget extends AppWidgetProvider {
    static final String PREFS = "lax_widget";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) draw(ctx, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager m, int id, Bundle o) {
        draw(ctx, m, id);
    }

    /** Chamado pelo app quando os números mudam. */
    static void refresh(Context ctx) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        int[] ids = m.getAppWidgetIds(new ComponentName(ctx, LaxWidget.class));
        for (int id : ids) draw(ctx, m, id);
    }

    static JSONObject data(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try { return new JSONObject(p.getString("data", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    static void draw(Context ctx, AppWidgetManager m, int id) {
        JSONObject d = data(ctx);
        RemoteViews v;
        if (Build.VERSION.SDK_INT >= 31) {
            Map<SizeF, RemoteViews> map = new HashMap<>();
            map.put(new SizeF(100f, 80f), build(ctx, d, R.layout.widget_small));
            map.put(new SizeF(220f, 80f), build(ctx, d, R.layout.widget_medium));
            map.put(new SizeF(220f, 200f), build(ctx, d, R.layout.widget_large));
            v = new RemoteViews(map);
        } else {
            Bundle o = m.getAppWidgetOptions(id);
            int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110);
            v = build(ctx, d, w < 200 ? R.layout.widget_small : h >= 200 ? R.layout.widget_large : R.layout.widget_medium);
        }
        m.updateAppWidget(id, v);
    }

    static RemoteViews build(Context ctx, JSONObject d, int layout) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), layout);
        String hoje = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        boolean fresh = hoje.equals(d.optString("d")), has = d.length() > 0, hide = d.optBoolean("hide");
        /* virou o dia e o app ainda não abriu: hoje começa zerado */
        String today = !has ? "R$ 0,00" : fresh ? d.optString("today", "R$ 0,00") : (hide ? "R$ •••" : "R$ 0,00");
        String todayN = fresh ? d.optString("todayN", "") : "nada ainda";
        String mood = fresh ? d.optString("mood", "feliz") : "feliz";
        boolean small = layout == R.layout.widget_small, large = layout == R.layout.widget_large;

        v.setImageViewResource(R.id.wg_lax, moodRes(mood));
        v.setTextViewText(R.id.wg_today, today);
        v.setTextViewText(R.id.wg_l1, small ? "Hoje" : "Gastos de hoje");

        String fim = d.optString("fim", "");
        boolean pos = d.optBoolean("fimPos", true), showFim = has && !fim.isEmpty();
        if (large) {
            String cabe = fresh ? d.optString("cabe", "") : "";
            v.setTextViewText(R.id.wg_todayN, !has ? "toque em Falar" : cabe.isEmpty() ? todayN : cabe);
            v.setTextViewText(R.id.wg_fimV_pos, showFim ? fim : "—");
            v.setTextViewText(R.id.wg_fimV_neg, fim);
            v.setViewVisibility(R.id.wg_fimV_pos, !showFim || pos ? View.VISIBLE : View.GONE);
            v.setViewVisibility(R.id.wg_fimV_neg, showFim && !pos ? View.VISIBLE : View.GONE);
            v.setTextViewText(R.id.wg_fimL, showFim ? d.optString("fimL", "") : "anote uma entrada");
            v.setTextViewText(R.id.wg_hi, d.optString("hi", "Oi!"));
            v.setTextViewText(R.id.wg_msg, fresh ? d.optString("msg", "Me conta o que você gastou hoje.") : "Dia novo! Me conta o que saiu hoje.");
        } else {
            String chip = small ? d.optString("fimS", fim) : "Fim do mês  " + fim;
            v.setTextViewText(R.id.wg_fim_pos, chip);
            v.setTextViewText(R.id.wg_fim_neg, chip);
            v.setViewVisibility(R.id.wg_fim_pos, showFim && pos ? View.VISIBLE : View.GONE);
            v.setViewVisibility(R.id.wg_fim_neg, showFim && !pos ? View.VISIBLE : View.GONE);
            if (!small) {   /* quanto ainda cabe gastar hoje, sem passar do ritmo do mês */
                String cabe = fresh ? d.optString("cabe", "") : "";
                v.setTextViewText(R.id.wg_cabe, cabe);
                v.setViewVisibility(R.id.wg_cabe, cabe.isEmpty() ? View.GONE : View.VISIBLE);
            }
        }
        if (!small) {
            String line = d.optString("line", "");
            v.setViewVisibility(R.id.wg_lineBox, line.isEmpty() ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.wg_line, line);
            v.setImageViewResource(R.id.wg_lineIc, "card".equals(d.optString("lineK")) ? R.drawable.ic_wg_card : R.drawable.ic_wg_bell);
            v.setOnClickPendingIntent(R.id.wg_lineBox, open(ctx, "a=" + ("card".equals(d.optString("lineK")) ? "cartoes" : "contas"), 3));
        }
        v.setOnClickPendingIntent(R.id.wg_root, open(ctx, "", 1));
        v.setOnClickPendingIntent(R.id.wg_mic, open(ctx, "a=falar&r=w", 2));
        if (large) {
            v.setOnClickPendingIntent(R.id.wg_gasto, open(ctx, "a=gasto", 4));
            v.setOnClickPendingIntent(R.id.wg_entrada, open(ctx, "a=entrada", 5));
        }
        return v;
    }

    static int moodRes(String m) {
        switch (m) {
            case "orgulho": return R.drawable.lax_w_orgulho;
            case "preocupado": return R.drawable.lax_w_preocupado;
            case "festa": return R.drawable.lax_w_festa;
            default: return R.drawable.lax_w_feliz;
        }
    }

    /** Abre o app no laxapp://open?..., o mesmo caminho dos atalhos do ícone. */
    static PendingIntent open(Context ctx, String q, int code) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("laxapp://open" + (q.isEmpty() ? "" : "?" + q)), ctx, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, 700 + code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
