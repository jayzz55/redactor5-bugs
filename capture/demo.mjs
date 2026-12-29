// The same samples on Imperavi's public demo: one page load, one case at a time.
// After the page has loaded, nothing more is requested from the server.
import { writeFileSync } from 'node:fs';
import { release } from 'node:os';
import { chromium } from 'playwright-core';
import { edit, load } from '../docs/data/cases.js';
import { actions } from './editing.mjs';
import { IMAGE } from './harness.mjs';

const DEMO = 'https://imperavi.com/redactor/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
let version;
let errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', async (r) => {
  if (r.url().includes('redactor-demo.js')) version = /Version\s+([\d.]+)/.exec((await r.text()).slice(0, 400))?.[1];
});
await page.goto(DEMO, { waitUntil: 'load' });
await page.waitForTimeout(3000);
await page.route('**/*', (route) => route.request().url().endsWith('.png') ? route.fulfill({ contentType: 'image/svg+xml', body: IMAGE }) : route.abort());
page.setDefaultTimeout(8000);

const root = page.locator('.rx-main-container').first();
const content = root.locator('.rx-content').first();
const toggle = async () => {
  await root.locator('.rx-toolbar [data-name=source]').first().click({ delay: 90 });
  await page.waitForTimeout(500);
};
const setHtml = async (html) => {
  await toggle();
  const mirror = page.locator('.CodeMirror').filter({ visible: true }).first();
  if (await mirror.count()) await mirror.click();
  else await page.locator('textarea.rx-source-textarea').filter({ visible: true }).first().click();
  await page.keyboard.press('Meta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText(html);
  await toggle();
};
const read = async () => {
  await toggle();
  const value = await page.evaluate(() => {
    const mirror = [...document.querySelectorAll('.CodeMirror')].find((e) => e.offsetParent);
    return mirror?.CodeMirror ? mirror.CodeMirror.getValue() : [...document.querySelectorAll('textarea.rx-source-textarea')].find((e) => e.offsetParent)?.value;
  });
  await toggle();
  return value;
};

const loaded = {};
for (const [id, input] of Object.entries(load)) {
  if (id === 'comment') continue; // the HTML view reformats, so the demo cannot show this one
  await setHtml(input);
  loaded[id] = { output: await read() };
}
const edited = {};
for (const [id, [sample, act]] of Object.entries(actions)) {
  errors = [];
  try {
    await setHtml(edit[sample]);
    edited[id] = { sample, ...(await act({ page, content, root, read })) };
  } catch (e) {
    edited[id] = { sample, failed: e.message.split('\n')[0] };
  }
  if (errors.length) edited[id].pageErrors = [...new Set(errors)];
}

const meta = { url: DEMO, redactor: version, browser: `Chrome ${browser.version()}`, os: `macOS (Darwin ${release()})`, date: new Date().toLocaleDateString('en-CA'), toolbar: await root.locator('.rx-toolbar [data-name]').evaluateAll((els) => els.map((e) => e.dataset.name)) };
writeFileSync('docs/data/demo.js', `// Written by npm run capture:demo. Do not edit.\nexport default ${JSON.stringify({ meta, load: loaded, edit: edited }, null, 2)};\n`);
await browser.close();
console.log(meta);
for (const [id, r] of Object.entries(edited)) console.log(id, JSON.stringify(r));
