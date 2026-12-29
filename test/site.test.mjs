import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { chromium } from 'playwright-core';
import { bugs, questions, number } from '../docs/data/bugs.js';
import { load, edit } from '../docs/data/cases.js';
import clean from '../docs/data/clean.js';
import demo from '../docs/data/demo.js';
import { serve } from '../scripts/serve.mjs';
import { updated } from '../scripts/readme.mjs';

let server;
let browser;
let base;
before(async () => {
  server = await serve();
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({ channel: 'chrome' });
});
after(async () => {
  await browser.close();
  server.close();
});

async function open(path, options = {}) {
  const page = await browser.newPage(options);
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && page.problems.push(m.text()));
  // A request stopped by the Content Security Policy never leaves the machine; anything else would have.
  const outside = (r) => !r.url().startsWith(base) && !r.url().startsWith('data:') && r.failure()?.errorText !== 'csp' && page.problems.push(`outside request: ${r.url()}`);
  page.on('requestfinished', outside);
  page.on('requestfailed', outside);
  await page.goto(base + path);
  return page;
}

test('every entry has input, output, steps and versions', () => {
  assert.equal(bugs.length, 18);
  assert.equal(questions.length, 6);
  assert.equal(new Set(bugs.map((b) => b.id)).size, bugs.length);
  assert.ok(clean.meta.redactor && clean.meta.browser && clean.meta.os && clean.meta.date);
  assert.ok(demo.meta.redactor && demo.meta.date);
  for (const b of bugs) {
    assert.ok(b.title && b.loses && b.dev.cause && b.dev.where.length, b.id);
    assert.ok(['found', 'guess'].includes(b.dev.certainty), b.id);
    assert.ok(b.check || b.manual, b.id);
    for (const id of [...(b.check ?? []), ...(b.controls ?? [])]) assert.ok(load[id] && clean.load[id]?.saves.length === 3, `${b.id} ${id}`);
    for (const id of b.manual ?? []) {
      assert.ok(b.steps?.length, `${b.id} needs steps`);
      const r = clean.edit[id];
      assert.ok(r && edit[r.sample] && typeof r.output === 'string', `${b.id} ${id}`);
      assert.ok(r.times >= 4 && r.runs === 5, `${id} happened ${r.times} of ${r.runs}`);
    }
  }
});

test('the click-length claim matches the recording', () => {
  const { runs, results } = clean.holdTimes;
  assert.deepEqual(results.map((r) => [r.holdMs, r.menuShown]), [[0, runs], [5, runs], [20, 0], [90, 0]]);
});

test('clean 5.1.3 results fail every automated check, and the comparisons pass', async () => {
  const page = await open('run.html');
  const results = await page.evaluate(async () => {
    const [{ bugs }, { load }, { default: clean }, { problems }] = await Promise.all([import('./data/bugs.js'), import('./data/cases.js'), import('./data/clean.js'), import('./checks.js')]);
    const count = (id) => problems(load[id], id === 'comment' ? clean.edit['toggle-comment'].output : clean.load[id].saves[0]).length;
    return bugs.filter((b) => b.check).map((b) => ({ id: b.id, fails: b.check.map((c) => [c, count(c)]), controls: (b.controls ?? []).map((c) => [c, count(c)]) }));
  });
  for (const r of results) {
    for (const [c, n] of r.fails) assert.ok(n > 0, `${r.id} ${c} should fail`);
    for (const [c, n] of r.controls) assert.equal(n, 0, `${r.id} ${c} should pass`);
  }
  await page.close();
});

test('the README table matches the data', () => {
  const readme = readFileSync('README.md', 'utf8');
  assert.equal(readme, updated(readme), 'run npm run readme');
});

test('the report page renders, its links and Copy buttons work, and every screenshot is used', async () => {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('request', (r) => !r.url().startsWith(base) && !r.url().startsWith('data:') && problems.push(r.url()));
  await page.goto(base);
  await page.waitForSelector('body[data-ready]');
  assert.equal(await page.locator('#bugs article').count(), 18);
  assert.equal(await page.locator('#questions article').count(), 6);
  for (const b of bugs) {
    const article = page.locator(`#bug-${number(b)}`);
    for (const heading of ['Steps (clean 5.1.3)', 'What happens', 'Try it on Imperavi’s demo', 'For developers']) assert.equal(await article.getByRole('heading', { name: heading }).count(), 1, `${b.id}: ${heading}`);
  }
  const hrefs = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  for (const href of hrefs) assert.equal(await page.locator(href).count(), 1, href);
  for (const href of await page.locator('a:not([href^="#"]):not([href^="http"])').evaluateAll((as) => as.map((a) => a.href))) assert.equal((await page.request.get(href)).status(), 200, href);

  const sources = await page.locator('img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
  for (const src of sources) assert.ok(existsSync(join('docs', src)), `missing ${src}`);
  for (const file of readdirSync('docs/shots')) assert.ok(sources.includes(`shots/${file}`), `unused screenshot ${file}`);

  const first = page.locator('#bug-01 .copy').first();
  await first.click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), load['cell-br']);
  const buttons = page.locator('.copy:visible');
  for (let i = 0; i < await buttons.count(); i++) {
    await buttons.nth(i).click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).length > 0);
  }
  assert.deepEqual(problems, []);
  await context.close();
});

test('no sideways scrolling at phone width', async () => {
  for (const path of ['', 'run.html']) {
    const page = await open(path, { viewport: { width: 360, height: 800 } });
    if (!path) await page.waitForSelector('body[data-ready]');
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path || 'index.html');
    await page.close();
  }
});

async function runChecks(file) {
  const page = await open('run.html');
  await page.setInputFiles('#js', file);
  await page.click('#run');
  await page.locator('#status').filter({ hasText: /passed|Could not/ }).waitFor({ timeout: 90000 });
  const rows = await page.locator('tr[data-bug]').evaluateAll((trs) => trs.map((r) => [r.dataset.bug, r.dataset.result, r.cells[2].textContent]));
  assert.deepEqual(page.problems.filter((p) => !/Content Security Policy|getImageEl/.test(p)), []);
  await page.close();
  return rows;
}

for (const fake of ['fake-perfect-editor.js', 'fake-reformatting-editor.js']) {
  test(`own-copy runner: every check passes with ${fake}`, async () => {
    const rows = await runChecks(join('test', fake));
    assert.equal(rows.length, bugs.filter((b) => b.check).length);
    for (const [id, result, details] of rows) assert.equal(result, 'pass', `${id} ${details}`);
  });
}

const real = process.env.REDACTOR_PATH;
test('own-copy runner: every check fails with the real 5.1.3', { skip: !real && 'set REDACTOR_PATH' }, async () => {
  const rows = await runChecks(real);
  assert.equal(rows.length, bugs.filter((b) => b.check).length);
  for (const [id, result] of rows) assert.equal(result, 'fail', id);
});

const walk = (dir) => readdirSync(dir).filter((n) => n !== 'node_modules' && n !== '.git').flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

test('no vendor file, local path or email address in the repo or its history', () => {
  const vendorName = /(^|\/)redactor[^/]*\.(js|css)$|\.zip$|(^|\/)\.env$/;
  // Built from parts so that this file does not match itself.
  const banned = [new RegExp(['Imperavi', 'Ltd'].join(' ')), new RegExp(['', 'Users', ''].join('/')), /[\w.+-]+@[\w-]+\.(com|net|org)/];
  for (const file of walk('.')) {
    assert.doesNotMatch(relative('.', file), vendorName);
    if (file.endsWith('.png') || file === 'package-lock.json') continue;
    const text = readFileSync(file, 'utf8');
    for (const pattern of banned) assert.doesNotMatch(text, pattern, file);
  }
  const history = execFileSync('git', ['log', '--all', '--name-only', '--pretty=format:']).toString().split('\n').filter(Boolean);
  for (const name of history) assert.doesNotMatch(name, vendorName);
});
