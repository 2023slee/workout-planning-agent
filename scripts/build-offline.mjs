import { readFile, writeFile } from 'node:fs/promises';

const read = name => readFile(new URL(`../dist/${name}`, import.meta.url), 'utf8');
const [html, css, ...modules] = await Promise.all([
  read('index.html'), read('style.css'), ...['data', 'planner', 'workouts', 'app'].map(name => read(`${name}.mjs`))
]);
const js = modules.map(module => module.replace(/^import .+\n/gm, '').replace(/^export /gm, '')).join('\n');
const offline = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  .replace('  <script type="module" src="app.mjs"></script>\n', '')
  .replace('</body>', () => `<script>\n${js}</script>\n</body>`);
await writeFile(new URL('../workout-planning-agent-demo.html', import.meta.url), offline);
