import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const PREVIEW_HTML_PATH = path.join(__dirname, 'preview.html');

function buildPreviewHtml(config) {
  const projects = (config.projects || []).slice(0, 4);
  const links = (config.links || []).slice(0, 4);

  const stackMarkup = (mode) => `
    <div class="gh-readme gh-${mode}">
      <div class="gh-bar"><span>${config.username} / README.md</span><span class="badge">${mode.toUpperCase()}</span></div>
      <div class="row"><img src="/profile/cards/header-${mode}.svg" width="100%" alt="Header"></div>
      <div class="row"><img src="/profile/cards/highlights-${mode}.svg" width="100%" alt="Highlights"></div>
      <div class="row"><img src="/profile/cards/about-${mode}.svg" width="100%" alt="About"></div>
      <div class="row"><img src="/profile/cards/architecture-${mode}.svg" width="100%" alt="Architecture"></div>
      <div class="row"><img src="/profile/cards/stack-${mode}.svg" width="100%" alt="Stack"></div>
      <div class="row"><img src="/profile/cards/projects-header-${mode}.svg" width="100%" alt="Projects"></div>
      <div class="row pair">
        ${projects
          .slice(0, 2)
          .map((p, i) => `<a href="${p.url}" target="_blank" rel="noreferrer"><img src="/profile/cards/project-${i + 1}-${mode}.svg" alt="${p.name}"></a>`)
          .join('')}
      </div>
      <div class="row pair">
        ${projects
          .slice(2, 4)
          .map((p, i) => `<a href="${p.url}" target="_blank" rel="noreferrer"><img src="/profile/cards/project-${i + 3}-${mode}.svg" alt="${p.name}"></a>`)
          .join('')}
      </div>
      <div class="row pair">
        <img src="/profile/cards/stats-${mode}.svg" width="49%" alt="Stats">
        <img src="/profile/cards/languages-${mode}.svg" width="49%" alt="Languages">
      </div>
      <div class="row"><img src="/profile/cards/streak-${mode}.svg" width="100%" alt="Streak"></div>
      <div class="row links">
        ${links
          .map((l, i) => `<a href="${l.url}" target="_blank" rel="noreferrer"><img src="/profile/cards/link-${i + 1}-${mode}.svg" alt="${l.label}"></a>`)
          .join('')}
      </div>
      <div class="row"><img src="/profile/cards/footer-${mode}.svg" width="100%" alt="Footer"></div>
    </div>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${config.username} — GitHub Profile Preview</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0d1117; color: #e6edf3; padding: 24px; }
    body.light { background: #ffffff; color: #1f2328; }
    .toolbar { max-width: 896px; margin: 0 auto 20px; display: flex; gap: 10px; align-items: center; justify-content: space-between; }
    .btns { display: flex; gap: 8px; }
    button { border: 1px solid #30363d; background: #161b22; color: #e6edf3; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
    body.light button { background: #f6f8fa; color: #1f2328; border-color: #d0d7de; }
    button.active { border-color: #2563EB; color: #7DD3FC; }
    body.light button.active { border-color: #2563EB; color: #2563EB; }
    .wrap { display: flex; flex-direction: column; gap: 32px; align-items: center; }
    .gh-readme { width: 100%; max-width: 896px; border-radius: 8px; padding: 24px; border: 1px solid #30363d; }
    .gh-dark { background: #0d1117; border-color: #30363d; }
    .gh-light { background: #ffffff; border-color: #d0d7de; }
    .gh-bar { display: flex; justify-content: space-between; align-items: center; font: 600 12px/1 monospace; margin-bottom: 16px; opacity: 0.7; }
    .gh-light .gh-bar { color: #1f2328; }
    .badge { padding: 3px 8px; border-radius: 999px; border: 1px solid currentColor; }
    .row { margin-bottom: 12px; display: flex; justify-content: center; }
    .row:last-child { margin-bottom: 0; }
    .row.pair { justify-content: space-between; gap: 1.5%; }
    .row.pair > a { width: 49%; display: block; }
    .row.pair > a img { width: 100%; display: block; }
    .row.links { justify-content: space-between; gap: 1.5%; }
    .row.links > a { width: 23.5%; display: block; }
    .row.links > a img { width: 100%; display: block; }
    img { display: block; height: auto; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="toolbar">
    <strong>GitHub README Width Preview (896px)</strong>
    <div class="btns">
      <button id="btn-both" class="active" onclick="setMode('both')">Dark + Light</button>
      <button id="btn-dark" onclick="setMode('dark')">Dark</button>
      <button id="btn-light" onclick="setMode('light')">Light</button>
    </div>
  </div>
  <div class="wrap">
    <div id="pane-dark" style="width:100%;display:flex;justify-content:center">${stackMarkup('dark')}</div>
    <div id="pane-light" style="width:100%;display:flex;justify-content:center">${stackMarkup('light')}</div>
  </div>
  <script>
    function setMode(m) {
      document.getElementById('pane-dark').classList.toggle('hidden', m === 'light');
      document.getElementById('pane-light').classList.toggle('hidden', m === 'dark');
      document.body.classList.toggle('light', m === 'light');
      ['both','dark','light'].forEach(k => document.getElementById('btn-' + k).classList.toggle('active', k === m));
    }
  </script>
</body>
</html>`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const html = buildPreviewHtml(config);
  await fs.writeFile(PREVIEW_HTML_PATH, html, 'utf8');

  if (process.argv.includes('--static')) {
    console.log(`Wrote static preview to ${PREVIEW_HTML_PATH}`);
    return;
  }

  const port = Number(process.env.PORT || 4173);
  const server = http.createServer(async (req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/' || reqPath === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    const safePath = path.normalize(path.join(ROOT_DIR, reqPath));
    if (!safePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    try {
      const data = await fs.readFile(safePath);
      const ext = path.extname(safePath).toLowerCase();
      const mime =
        ext === '.svg'
          ? 'image/svg+xml'
          : ext === '.html'
            ? 'text/html; charset=utf-8'
            : ext === '.jpg' || ext === '.jpeg'
              ? 'image/jpeg'
              : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Preview server running at http://127.0.0.1:${port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
