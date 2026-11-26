// Налаштовує Android-проєкт після `cap add android`:
// дозволи на GPS, постійний ключ підпису (щоб оновлення встановлювались поверх старих), номер версії.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = path.join(root, 'android', 'app');

// 1) Дозволи на місцезнаходження
const mfPath = path.join(app, 'src', 'main', 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION']) {
  if (!mf.includes(p)) {
    mf = mf.replace('<application', `<uses-permission android:name="android.permission.${p}" />\n    <application`);
  }
}
fs.writeFileSync(mfPath, mf);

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
