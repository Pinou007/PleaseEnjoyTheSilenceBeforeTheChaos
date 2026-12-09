package fr.pinou007.silencebeforechaos;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.widget.RemoteViews;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class ChaosSoundWidgetProvider extends AppWidgetProvider {

    private static final String ACTION_TRIGGER_CHAOS = "fr.pinou007.silencebeforechaos.ACTION_TRIGGER_CHAOS";
    private static MediaPlayer activePlayer;

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            Intent intent = new Intent(context, ChaosSoundWidgetProvider.class);
            intent.setAction(ACTION_TRIGGER_CHAOS);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                flags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pendingIntent = PendingIntent.getBroadcast(context, appWidgetId, intent, flags);

            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_sound);
            views.setOnClickPendingIntent(R.id.widget_sound_root, pendingIntent);
            appWidgetManager.updateAppWidget(appWidgetId, views);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_TRIGGER_CHAOS.equals(intent.getAction())) {
            playRandomBundledSound(context);
        }
    }

    private static synchronized void playRandomBundledSound(Context context) {
        try {
            String[] files = context.getAssets().list("public/song");
            if (files == null || files.length == 0) return;

            List<String> audioFiles = new ArrayList<>();
            for (String f : files) {
                String lower = f.toLowerCase();
                if (lower.endsWith(".mp3") || lower.endsWith(".wav") || lower.endsWith(".ogg") || lower.endsWith(".m4a")) {
                    audioFiles.add(f);
                }
            }
            if (audioFiles.isEmpty()) return;

            String picked = audioFiles.get(new Random().nextInt(audioFiles.size()));
            if (activePlayer != null) {
                try {
                    activePlayer.stop();
                    activePlayer.release();
                } catch (Exception ignored) {}
                activePlayer = null;
            }

            AssetFileDescriptor afd = context.getAssets().openFd("public/song/" + picked);
            MediaPlayer mp = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                mp.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
            }
            mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            afd.close();
            mp.setOnCompletionListener(player -> {
                try {
                    player.release();
                } catch (Exception ignored) {}
                if (activePlayer == player) activePlayer = null;
            });
            mp.prepare();
            mp.start();
            activePlayer = mp;
        } catch (Exception ignored) {
        }
    }
}
