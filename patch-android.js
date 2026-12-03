// Налаштовує Android-проєкт після `cap add android`:
// дозволи на GPS, постійний ключ підпису (щоб оновлення встановлювались поверх старих), номер версії.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = path.join(root, 'android', 'app');

// 1) Дозволи на місцезнаходження
const mfPath = path.join(app, 'src', 'main', 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'VIBRATE', 'WAKE_LOCK']) {
  if (!mf.includes(p)) {
    mf = mf.replace('<application', `<uses-permission android:name="android.permission.${p}" />\n    <application`);
  }
}
fs.writeFileSync(mfPath, mf);

// 1б) Екран не гасне під час запису треку: невеликий міст JS → Android (KartaNative.keepOn)
const javaDir = path.join(app, 'src', 'main', 'java', 'ua', 'karta', 'kml');
const maPath = path.join(javaDir, 'MainActivity.java');
if (fs.existsSync(javaDir)) {
  fs.writeFileSync(maPath, `package ua.karta.kml;

import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            getBridge().getWebView().addJavascriptInterface(new KeepAwake(), "KartaNative");
        } catch (Exception e) {
            // без мосту застосунок працює, лише екран гасне за налаштуванням телефона
        }
    }

    public class KeepAwake {
        @JavascriptInterface
        public void keepOn(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) {
                        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    } else {
                        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    }
                }
            });
        }
    }
}
`);
  console.log('MainActivity.java оновлено (екран не гасне під час запису).');
}

// 2) Постійний ключ підпису + номер версії
const gPath = path.join(app, 'build.gradle');
let g = fs.readFileSync(gPath, 'utf8');
const run = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10) || 1;
g = g.replace(/versionCode\s+\d+/, `versionCode ${run}`).replace(/versionName\s+"[^"]*"/, `versionName "1.${run}"`);
if (!g.includes('karta-signing') && fs.existsSync(path.join(root, 'debug.keystore'))) {
  g += `
// karta-signing
android {
    signingConfigs {
        debug {
            storeFile file('../../debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
}
`;
}
fs.writeFileSync(gPath, g);
console.log('Android-проєкт налаштовано. versionCode =', run);
