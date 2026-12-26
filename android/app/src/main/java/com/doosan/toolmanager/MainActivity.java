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

        // [LÓGICA]: Ponte nativa leve para exportar Backups (.json) e Relatórios (.csv)
        // direto pelo Android (Drive, WhatsApp ou Arquivos) sem exigir permissões extras.
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new BackupBridge(), "AndroidBackupBridge");
        }
    }

    private final class BackupBridge {
        @JavascriptInterface
        public boolean shareJson(String filename, String jsonContent) {
            return shareFile(filename, jsonContent, "application/json");
        }

        @JavascriptInterface
        public boolean shareFile(String filename, String content, String mimeType) {
            try {
                String safeMime = "text/csv".equalsIgnoreCase(mimeType) ? "text/csv" : "application/json";
                String expectedExt = "text/csv".equals(safeMime) ? ".csv" : ".json";
                String fallbackName = "text/csv".equals(safeMime) ? "perto-doosan-auditoria.csv" : "perto-doosan-backup.json";

                String safeName = (filename == null || filename.trim().isEmpty() ? fallbackName : filename)
                    .replaceAll("[^a-zA-Z0-9._-]", "_");
                if (!safeName.toLowerCase().endsWith(expectedExt)) {
                    safeName = safeName + expectedExt;
                }

                File outFile = new File(getCacheDir(), safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write((content == null ? "" : content).getBytes(StandardCharsets.UTF_8));
                }

                Uri uri = FileProvider.getUriForFile(
                    MainActivity.this,
                    getPackageName() + ".fileprovider",
                    outFile
                );

                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType(safeMime);
                shareIntent.putExtra(Intent.EXTRA_STREAM, uri);
                shareIntent.putExtra(Intent.EXTRA_SUBJECT, safeName);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                String chooserTitle = "text/csv".equals(safeMime)
                    ? "Exportar Relatório de Auditoria (.csv)"
                    : "Salvar ou compartilhar Backup (.json)";

                runOnUiThread(() -> startActivity(Intent.createChooser(shareIntent, chooserTitle)));
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }
}
