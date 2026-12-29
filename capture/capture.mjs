// Runs every sample on a clean Redactor and writes docs/data/clean.js and docs/shots/.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { release } from 'node:os';
import { edit, load } from '../docs/data/cases.js';
import { bugs } from '../docs/data/bugs.js';
import { actions, clickText, menuState } from './editing.mjs';
import { openHarness } from './harness.mjs';

const RUNS = 5;
const h = await openHarness();
rmSync('docs/shots', { recursive: true, force: true });
mkdirSync('docs/shots', { recursive: true });
const shot = (page, name) => page.locator('body').screenshot({ path: `docs/shots/${name}.png`, caret: 'initial' });
const wanted = new Set(bugs.flatMap((b) => b.shots ?? []));

const loaded = {};
for (const [id, input] of Object.entries(load)) {
  const saves = [];
  let next = input;
  for (let i = 0; i < 3; i++) {
    const page = await h.start(next);
    next = await h.output(page);
    saves.push(next);
    if (i === 0 && wanted.has(id)) await shot(page, id);
    await page.close();
  }
  loaded[id] = { saves };
}

const edited = {};
const driverFor = (page) => ({ page, content: page.locator('.rx-content'), root: page.locator('body'), read: () => h.output(page), canUndo: true });

// Repeat each editing case and keep the most common result, with how often it happened.
async function repeat(id, sample, act, options, plugins) {
  const seen = new Map();
  for (let run = 0; run < RUNS; run++) {
    const page = await h.start(edit[sample], options, plugins);
    const errorsBefore = h.errors.length;
    const before = wanted.has(id) ? await page.locator('body').screenshot({ caret: 'initial' }) : null;
    let result;
    let taken = null;
    const snapshot = async () => { if (wanted.has(id)) taken = await page.locator('body').screenshot({ caret: 'initial' }); };
    try {
      result = await act({ ...driverFor(page), snapshot });
    } catch (e) {
      result = { failed: e.message.split('\n')[0] };
    }
    if (h.errors.length > errorsBefore) result.pageErrors = [...new Set(h.errors.slice(errorsBefore))];
    const key = JSON.stringify(result);
    const entry = seen.get(key) ?? { result, count: 0 };
    if (!entry.count && wanted.has(id)) Object.assign(entry, { before, after: taken ?? await page.locator('body').screenshot({ caret: 'initial' }) });
    entry.count++;
    seen.set(key, entry);
    await page.close();
  }
  const [top, ...others] = [...seen.values()].sort((a, b) => b.count - a.count);
  if (wanted.has(id)) {
    writeFileSync(`docs/shots/${id}-before.png`, top.before);
    writeFileSync(`docs/shots/${id}-after.png`, top.after);
  }
  edited[id] = { sample, ...top.result, times: top.count, runs: RUNS, ...(others.length ? { otherResults: others.map((o) => ({ ...o.result, times: o.count })) } : {}) };
}

for (const [id, [sample, act]] of Object.entries(actions)) await repeat(id, sample, act);

await repeat('resize', 'resize', async ({ page, content, read }) => {
  await content.locator('img').click({ delay: 90 });
  await page.waitForTimeout(700);
  return { output: await read(), textarea: await page.locator('#entry').inputValue() };
}, { plugins: ['imageResize'] }, ['image-resize']);

await repeat('html-button', 'textarea-keeps-original', async ({ read }) => ({ output: await read() }));
delete edited['html-button'];

await repeat('textarea-keeps-original', 'textarea-keeps-original', async ({ page, content }) => {
  const onLoad = await page.locator('#entry').inputValue();
  await clickText(page, content, 'Intro');
  await page.keyboard.press('Meta+ArrowRight');
  await page.keyboard.type('!', { delay: 100 });
  await page.waitForTimeout(800);
  return { onLoad, afterEdit: await page.locator('#entry').inputValue() };
});

for (const [id, sample] of [['toggle-comment', 'comment'], ['toggle-inline', null]]) {
  const input = sample ? load[sample] : '<p>one <b>two</b> three</p>';
  const page = await h.start(input);
  const onLoad = await h.output(page);
  if (wanted.has(id)) await shot(page, `${id}-before`);
  for (let i = 0; i < 2; i++) {
    await page.locator('.rx-button[data-name=source]').click({ delay: 90 });
    await page.waitForTimeout(500);
  }
  edited[id] = { input, onLoad, output: await h.output(page) };
  if (wanted.has(id)) await shot(page, `${id}-after`);
  await page.close();
}

// How long must the button be held for the image menu to stay away? One page at a time: parallel runs are less steady.
const holdTimes = { sample: 'image-menu-after-text', runs: 8, results: [] };
for (const holdMs of [0, 5, 20, 90]) {
  let menuShown = 0;
  for (let run = 0; run < holdTimes.runs; run++) {
    const page = await h.start(edit[holdTimes.sample]);
    await page.locator('.rx-content img').click({ delay: holdMs });
    await page.waitForTimeout(700);
    if ((await menuState(page)).menuShown) menuShown++;
    await page.close();
  }
  holdTimes.results.push({ holdMs, menuShown });
}
console.log('hold times', JSON.stringify(holdTimes.results));

const meta = { redactor: h.version, browser: `Chrome ${h.browser.version()}`, os: `macOS (Darwin ${release()})`, date: new Date().toLocaleDateString('en-CA') };
writeFileSync('docs/data/clean.js', `// Written by npm run capture. Do not edit.\nexport default ${JSON.stringify({ meta, load: loaded, edit: edited, holdTimes }, null, 2)};\n`);
await h.browser.close();
console.log(meta);
for (const [id, r] of Object.entries(edited)) console.log(id, JSON.stringify(r));
