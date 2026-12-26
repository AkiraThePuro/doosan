package com.doosan.toolmanager;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import androidx.activity.EdgeToEdge;
import androidx.core.content.FileProvider;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // [LÓGICA]: Ponte nativa leve para exportar Backup JSON direto pelo Android
        // (compartilha para Google Drive, WhatsApp ou Arquivos sem exigir permissões extras).
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new BackupBridge(), "AndroidBackupBridge");
        }
    }

    private final class BackupBridge {
        @JavascriptInterface
        public boolean shareJson(String filename, String jsonContent) {
            try {
                String safeName = (filename == null ? "doosan-backup.json" : filename)
                    .replaceAll("[^a-zA-Z0-9._-]", "_");
                if (!safeName.endsWith(".json")) {
                    safeName = safeName + ".json";
                }

                File outFile = new File(getCacheDir(), safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write((jsonContent == null ? "{}" : jsonContent).getBytes(StandardCharsets.UTF_8));
                }

                Uri uri = FileProvider.getUriForFile(
                    MainActivity.this,
                    getPackageName() + ".fileprovider",
                    outFile
                );

                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType("application/json");
                shareIntent.putExtra(Intent.EXTRA_STREAM, uri);
                shareIntent.putExtra(Intent.EXTRA_SUBJECT, safeName);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                runOnUiThread(() ->
                    startActivity(Intent.createChooser(shareIntent, "Salvar ou compartilhar Backup JSON"))
                );
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }
}
