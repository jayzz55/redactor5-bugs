// A blank page running an untouched Redactor from REDACTOR_PATH. Nothing leaves the machine.
import { chromium } from 'playwright-core';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ORIGIN = 'http://harness.test';
export const IMAGE = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="#8aa"/></svg>';

export async function openHarness() {
  const js = process.env.REDACTOR_PATH;
  if (!js || !existsSync(js)) throw new Error('Set REDACTOR_PATH to your own redactor.min.js');
  const css = join(dirname(js), 'redactor.min.css');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 800, height: 900 } });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url === `${ORIGIN}/`) return route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body></body>' });
    if (url.startsWith(ORIGIN) && url.endsWith('.png')) return route.fulfill({ contentType: 'image/svg+xml', body: IMAGE });
    return route.abort();
  });
  const errors = [];
  async function start(input, options, plugins = []) {
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${ORIGIN}/`);
    if (existsSync(css)) await page.addStyleTag({ content: readFileSync(css, 'utf8') });
    await page.addScriptTag({ path: js });
    for (const name of plugins) await page.addScriptTag({ path: join(dirname(js), 'plugins', name, `${name}.min.js`) });
    await page.evaluate(([input, options]) => {
      const area = document.createElement('textarea');
      area.id = 'entry';
      area.value = input;
      document.body.append(area);
      window.app = options ? Redactor('#entry', options) : Redactor('#entry');
    }, [input, options]);
    await page.waitForTimeout(250);
    return page;
  }
  const output = (page) => page.evaluate(() => window.app.getContent('html', { tidy: false }));
  const version = /Version\s+([\d.]+)/.exec(readFileSync(js, 'utf8').slice(0, 300))?.[1];
  return { browser, start, output, version, errors };
}
