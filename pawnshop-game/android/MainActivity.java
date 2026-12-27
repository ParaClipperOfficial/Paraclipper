package com.paraclipper.lommerd;

import android.app.Activity;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialException;

import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import org.json.JSONObject;

/** Toont de meegeleverde game. Internet is alleen nodig om in te loggen en online te bewaren. */
public final class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1C1230);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100);
        // De webview laadt alleen de eigen bestanden van de app, dus alleen het spel zelf kan hierbij.
        web.addJavascriptInterface(new Toestel(), "Toestel");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** Wat het spel aan de telefoon kan vragen. */
    final class Toestel {
        /** Opent het inlogvenster van Google. Het antwoord komt terug in googleKlaar(token, fout). */
        @JavascriptInterface
        public void google(String client) {
            runOnUiThread(() -> googleVenster(client));
        }
    }

    private void googleVenster(String client) {
        try {
            GetCredentialRequest vraag = new GetCredentialRequest.Builder()
                    .addCredentialOption(new GetSignInWithGoogleOption.Builder(client).build()).build();
            CredentialManager.create(this).getCredentialAsync(this, vraag, new CancellationSignal(), this::runOnUiThread,
                    new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                        @Override
                        public void onResult(GetCredentialResponse antwoord) {
                            try {
                                Credential c = antwoord.getCredential();
                                googleKlaar(GoogleIdTokenCredential.createFrom(c.getData()).getIdToken(), "");
                            } catch (RuntimeException e) {
                                googleKlaar("", e.toString());
                            }
                        }

                        @Override
                        public void onError(GetCredentialException e) {
                            googleKlaar("", e.getType() + " " + e.getMessage());
                        }
                    });
        } catch (RuntimeException e) {
            googleKlaar("", e.toString());
        }
    }

    private void googleKlaar(String token, String fout) {
        if (!isDestroyed()) {
            web.evaluateJavascript("googleKlaar(" + JSONObject.quote(token) + "," + JSONObject.quote(fout) + ")", null);
        }
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("stilte(true)", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.stilte && stilte(false)", null);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
