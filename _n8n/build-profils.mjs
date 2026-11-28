// Pages de partage des 5 profils du diagnostic, générées depuis le bloc DIAG de diagnostic/index.html :
// le quiz, l'email et ces pages disent exactement la même chose.
//   node _n8n/build-profils.mjs           → diagnostic/profil/<slug>/index.html + _print/profils-diagnostic.html
//   node _n8n/build-profils.mjs --render  → rend aussi assets/profils/<slug>.png (Chrome headless, 2400×1254)
// Après un nouveau rendu, incrémente OG_V puis repasse les URL dans le Post Inspector LinkedIn.
// Ne jamais éditer les pages générées à la main : modifie le bloc DIAG ou ce fichier, puis relance.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const OG_V = 1;
const ORDER = ['saisie', 'flux', 'auto', 'adoption', 'solide'];
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'diagnostic', 'index.html'), 'utf8');
const block = source.match(/\/\* DIAG:start[\s\S]*?\/\* DIAG:end \*\//);
if (!block) throw new Error('bloc DIAG:start / DIAG:end introuvable dans diagnostic/index.html');
const DIAG = new Function(block[0] + '\nreturn DIAG;')();

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const profiles = ORDER.map(key => {
  const p = DIAG.profiles[key];
  if (!p || !p.slug) throw new Error(`profil ${key} sans slug dans le bloc DIAG`);
  return { key, ...p, recette: p.recette || null };
});

function pageHtml(p) {
  const url = `https://florianmarin.me/diagnostic/profil/${p.slug}/`;
  const others = profiles.filter(o => o.key !== p.key)
    .map(o => `<a href="../${o.slug}/">${esc(o.name)}</a>`).join('\n      ');
  const prios = p.prios.map((x, i) =>
    `<div class="prio"><div class="n">${i + 1}</div><div><div class="t">${esc(x.t)}</div><div class="d">${esc(x.d)}</div></div></div>`).join('\n      ');
  const agent = p.recette ? `
    <div class="card agent">
      <div class="eyebrow">Le premier agent de ce profil</div>
      <div class="a-name">${esc(p.recette.name)}</div>
      <p class="a-trigger"><b>Il se déclenche quand :</b> ${esc(p.recette.trigger)}</p>
      <p class="a-trigger"><b>Ce qu'il supprime :</b> ${esc(p.recette.removes)}</p>
    </div>` : '';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Page générée par _n8n/build-profils.mjs depuis le bloc DIAG de diagnostic/index.html : ne pas éditer à la main. -->
<title>${esc(p.name)} · le diagnostic ressaisie · Florian Marin</title>
<meta name="robots" content="noindex">
<meta name="description" content="${esc(p.ceil)} Un des 5 profils du diagnostic ressaisie. Et toi ? 10 questions, 3 minutes.">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="Mon profil : ${esc(p.name)}">
<meta property="og:description" content="${esc(p.ceil)} Et toi ? Le diagnostic en 10 questions, 3 minutes.">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://florianmarin.me/assets/profils/${p.slug}.png?v=${OG_V}">
<meta property="og:image:width" content="2400">
<meta property="og:image:height" content="1254">
<meta property="og:image:alt" content="Profil du diagnostic ressaisie : ${esc(p.name)}. ${esc(p.ceil)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../../assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script defer src="https://cloud.umami.is/script.js" data-website-id="5e14483e-d3dc-4855-90ee-d3461fc6dcc2" data-domains="florianmarin.me"></script>
<style>
  :root{--bg:#1C1C1C;--panel:#252525;--panel-2:#2E2E2E;--line:#3A3A3A;--text:#FFFFFF;--muted:#B8B8B8;--accent:#FF7A00;--accent-2:#FFD84D;--radius:14px;--maxw:720px}
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font-family:'Montserrat',-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;line-height:1.5}
  .wrap{max-width:var(--maxw);margin:0 auto;padding:40px 24px 80px}
  .home{display:block;width:fit-content;color:var(--muted);text-decoration:none;font-size:14px;margin-bottom:20px}
  .home:hover{color:var(--text)}
  .badge{display:inline-block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);border:1px solid var(--line);background:var(--panel);padding:6px 12px;border-radius:999px;font-weight:600}
  h1{font-size:40px;line-height:1.1;margin:18px 0 10px;font-weight:800;letter-spacing:-.02em}
  .ceil{font-size:19px;font-weight:700;color:var(--accent-2);margin:0 0 14px}
  .lede{color:var(--muted);font-size:16px;margin:0 0 28px}
  .cta-btn{display:block;text-align:center;background:linear-gradient(90deg,var(--accent),var(--accent-2));color:var(--bg);font-weight:700;font-size:16px;padding:16px;border-radius:12px;text-decoration:none}
  .cta-btn:hover{filter:brightness(1.08)}
  .micro{color:var(--muted);font-size:13px;margin:10px 0 0;text-align:center}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:24px;margin:16px 0}
  .eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;margin:0 0 10px}
  .card p{color:var(--muted);font-size:15px;margin:0 0 10px}
  .card p:last-child{margin-bottom:0}
  .agent{border-color:#5A2F0A;background:linear-gradient(135deg,#2A1A0F,var(--panel) 70%)}
  .agent .eyebrow{color:var(--accent)}
  .a-name{font-size:22px;font-weight:800;line-height:1.25;margin:0 0 12px}
  .a-trigger b{color:var(--text)}
  .prio{display:flex;gap:14px;padding:14px 0;border-top:1px solid var(--line)}
  .prio:first-of-type{border-top:none;padding-top:4px}
  .prio .n{flex:0 0 28px;height:28px;border-radius:8px;background:var(--panel-2);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;color:var(--accent)}
  .prio .t{font-weight:700;font-size:15px;margin-bottom:2px}
  .prio .d{color:var(--muted);font-size:14px}
  .others{display:flex;flex-wrap:wrap;gap:8px}
  .others a{border:1px solid var(--line);background:var(--panel-2);color:var(--text);border-radius:999px;padding:8px 14px;font-size:14px;text-decoration:none;font-weight:500}
  .others a:hover{border-color:var(--accent)}
  .final{text-align:center;border-color:var(--accent)}
  .final h2{font-size:22px;margin:0 0 8px;font-weight:800}
  footer{border-top:1px solid var(--line);margin-top:48px;padding-top:18px;font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;gap:8px 18px}
  footer a{color:var(--muted)}
  @media(max-width:520px){.wrap{padding:28px 16px 64px}h1{font-size:31px}.card{padding:20px}}
</style>
</head>
<body>
<main class="wrap">
  <a class="home" href="../../../">← florianmarin.me</a>
  <span class="badge">Diagnostic ressaisie · un des 5 profils</span>
  <h1>${esc(p.name)}</h1>
  <p class="ceil">${esc(p.ceil)}</p>
  <p class="lede">${esc(p.ceilText)}</p>
  <a class="cta-btn" href="../../?from=profil-${p.slug}">Et toi, quel est ton profil ? Fais le diagnostic →</a>
  <p class="micro">10 questions, 3 minutes. Ton profil s'affiche tout de suite.</p>

  <div class="card">
    <div class="eyebrow">Ce que ça coûte de rester comme ça</div>
    <p>${esc(p.cost)}</p>
  </div>${agent}
  <div class="card">
    <div class="eyebrow">Les 3 priorités de ce profil</div>
      ${prios}
  </div>
  <div class="card">
    <div class="eyebrow">Les autres profils</div>
    <div class="others">
      ${others}
    </div>
  </div>
  <div class="card final">
    <h2>Le diagnostic complet, avec tes chiffres</h2>
    <p>Ton profil, ce que la ressaisie te coûte, tes 3 priorités et la fiche de poste de ton premier agent.</p>
    <a class="cta-btn" href="../../?from=profil-${p.slug}">Je fais mon diagnostic →</a>
  </div>

  <footer>
    <a href="../../../">Accueil</a>
    <a href="../../">Diagnostic</a>
    <a href="../../../recruter-un-revops/">Faut-il recruter un RevOps ?</a>
    <a href="../../../mentions-legales/">Mentions légales</a>
    <span>© 2026 Studio Florian Marin</span>
  </footer>
</main>
</body>
</html>
`;
}

// Image de partage : 1200×627 rendue en 2× (LinkedIn recompresse, en 1× elle est floue).
// Barres sans pourcentage : l'image illustre le profil, pas le score de la personne qui partage.
function printHtml() {
  const axisOrder = DIAG.axes.map(a => a);
  const frames = profiles.map(p => {
    const bars = axisOrder.map((a, i) => {
      const weak = p.key !== 'solide' && a.key === p.key;
      const width = p.key === 'solide' ? [88, 92, 86, 90][i] : weak ? 18 : [62, 70, 56, 76][i];
      const tone = p.key === 'solide' ? 'green' : weak ? 'red' : 'amber';
      return `<div><div class="bh"><b>${esc(a.label)}</b>${weak ? '<span class="pl">Le plafond</span>' : ''}</div><div class="tr"><i class="${tone}" style="width:${width}%"></i></div></div>`;
    }).join('');
    return `<div class="frame p-${p.slug}">
    <div class="in">
      <div class="left">
        <span class="pill">Mon profil · diagnostic ressaisie</span>
        <h1>${esc(p.name)}</h1>
        <p class="pc">${esc(p.ceil)}</p>
        <div class="who"><img src="../assets/portrait.jpg" alt=""><div><b>Et toi ? 10 questions, 3 minutes.</b><span class="url">florianmarin.me/diagnostic</span></div></div>
      </div>
      <div class="stage"><div class="card"><div class="eb">Les 4 axes</div><div class="bars">${bars}</div></div></div>
    </div>
  </div>`;
  }).join('\n  ');
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Images de partage des profils du diagnostic</title>
<!--
  Généré par _n8n/build-profils.mjs : ne pas éditer à la main. Un cadre par profil, choisi par ?p=<slug>.
  Rendu : node _n8n/build-profils.mjs --render (Chrome headless, --window-size=1200,627 --force-device-scale-factor=2).
-->
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  :root{--ink:#1C1C1C;--accent:#FF7A00;--accent-2:#FFD84D;--gradient:linear-gradient(90deg,#FF7A00 0%,#FFD84D 100%)}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:var(--ink)}
  body{font-family:'Montserrat',system-ui,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
  .frame{width:1200px;height:627px;position:relative;overflow:hidden;display:none;background:radial-gradient(620px 420px at 82% 40%,rgba(255,122,0,.24),transparent 65%),var(--ink)}
  .in{height:100%;padding:60px 0 52px 72px;display:flex}
  .left{width:620px;display:flex;flex-direction:column}
  .pill{align-self:flex-start;font-size:15px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);border:1.5px solid #3a3a3a;border-radius:999px;padding:8px 16px}
  h1{font-size:68px;line-height:1.04;letter-spacing:-.03em;font-weight:800;margin-top:28px}
  .pc{font-size:26px;line-height:1.3;font-weight:600;color:var(--accent-2);margin-top:20px;max-width:560px}
  .who{margin-top:auto;display:flex;align-items:center;gap:16px}
  .who img{width:60px;height:60px;border-radius:50%;object-fit:cover;border:2px solid var(--accent)}
  .who b{display:block;font-size:20px;font-weight:700}
  .who .url{font-size:18px;color:var(--accent);font-weight:700}
  .stage{flex:1;position:relative}
  .card{position:absolute;right:64px;top:70px;width:400px;border-radius:20px;background:linear-gradient(160deg,#2c2c2c,#222);border:1px solid #3a3a3a;box-shadow:0 30px 80px rgba(0,0,0,.55);padding:28px 30px;transform:rotate(-3deg)}
  .eb{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#8f8f8f;font-weight:700}
  .bars{margin-top:18px;display:grid;gap:16px}
  .bh{display:flex;justify-content:space-between;font-size:16px;font-weight:700;margin-bottom:7px}
  .pl{color:#EF5D6F}
  .tr{height:10px;border-radius:99px;background:#3a3a3a;overflow:hidden}
  .tr i{display:block;height:100%;border-radius:99px}
  .red{background:#EF5D6F}.amber{background:#F1B24A}.green{background:#3CC79A}
</style>
</head>
<body>
  ${frames}
<script>
  var m = /[?&]p=([a-z-]+)/.exec(location.search);
  var f = m && document.querySelector('.p-' + m[1]);
  if (f) f.style.display = 'block';
</script>
</body>
</html>
`;
}

for (const p of profiles) {
  const out = join(root, 'diagnostic', 'profil', p.slug);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'index.html'), pageHtml(p));
}
const printFile = join(root, '_print', 'profils-diagnostic.html');
writeFileSync(printFile, printHtml());
console.log(`profils du diagnostic : ${profiles.length} pages écrites`);

if (process.argv.includes('--render')) {
  mkdirSync(join(root, 'assets', 'profils'), { recursive: true });
  for (const p of profiles) {
    const png = join(root, 'assets', 'profils', `${p.slug}.png`);
    execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files',
      '--window-size=1200,627', '--force-device-scale-factor=2', '--virtual-time-budget=5000',
      `--screenshot=${png}`, `${pathToFileURL(printFile).href}?p=${p.slug}`], { stdio: 'ignore' });
    console.log(`rendu : assets/profils/${p.slug}.png`);
  }
}
