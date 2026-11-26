// Готує папку www: копіює бібліотеки Leaflet/MGRS і твої KML-файли з папки kml/.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const www = path.join(root, 'www');
const lib = path.join(www, 'lib');

fs.mkdirSync(path.join(lib, 'images'), { recursive: true });

// Leaflet
const lf = path.join(root, 'node_modules', 'leaflet', 'dist');
fs.copyFileSync(path.join(lf, 'leaflet.js'), path.join(lib, 'leaflet.js'));
fs.copyFileSync(path.join(lf, 'leaflet.css'), path.join(lib, 'leaflet.css'));
for (const f of fs.readdirSync(path.join(lf, 'images'))) {
  fs.copyFileSync(path.join(lf, 'images', f), path.join(lib, 'images', f));
}

// MGRS (якщо пакет не знайдено — застосунок використає власний розрахунок)
const mgCandidates = [
  path.join(root, 'node_modules', 'mgrs', 'dist', 'mgrs.min.js'),
  path.join(root, 'node_modules', 'mgrs', 'dist', 'mgrs.js'),
  path.join(root, 'node_modules', 'mgrs', 'mgrs.js'),
];
const mg = mgCandidates.find((p) => fs.existsSync(p));
if (mg) fs.copyFileSync(mg, path.join(lib, 'mgrs.min.js'));
else fs.writeFileSync(path.join(lib, 'mgrs.min.js'), '/* mgrs не знайдено — використовується вбудований розрахунок */\n');
console.log('MGRS:', mg ? path.relative(root, mg) : 'вбудований розрахунок');

// KML-файли, які вшиваються в застосунок
const kmlSrc = path.join(root, 'kml');
const kmlDst = path.join(www, 'kml');
fs.rmSync(kmlDst, { recursive: true, force: true });
fs.mkdirSync(kmlDst, { recursive: true });
const names = fs.existsSync(kmlSrc) ? fs.readdirSync(kmlSrc).filter((n) => /\.kml$/i.test(n)) : [];
for (const n of names) fs.copyFileSync(path.join(kmlSrc, n), path.join(kmlDst, n));
fs.writeFileSync(path.join(kmlDst, 'index.json'), JSON.stringify(names));
console.log('KML у застосунку:', names.length ? names.join(', ') : '(немає — файли відкриватимуться вручну)');
