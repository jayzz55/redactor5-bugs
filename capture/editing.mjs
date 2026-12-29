// Editing steps with real clicks and key presses. Used on a clean Redactor and on the public demo.
// A `driver` provides the page, the editor root and how to read the HTML back.
import { embedCode } from '../docs/data/cases.js';

const HELD = { delay: 90 }; // how long a person holds a mouse button
const KEY = { delay: 100 };

export async function clickText(page, content, text, options = HELD) {
  await content.scrollIntoViewIfNeeded();
  const at = await content.evaluate((el, text) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      const i = node.textContent.indexOf(text);
      if (i < 0) continue;
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      return { x: box.x + 1, y: box.y + box.height / 2 };
    }
  }, text);
  if (!at) throw new Error(`"${text}" is not in the editor`);
  await page.mouse.click(at.x, at.y, options);
  await page.waitForTimeout(300);
}

// Is the image menu actually shown? It can exist while fully transparent and ignoring the mouse.
export const menuState = (page) => page.evaluate(() => {
  const button = [...document.querySelectorAll('.rx-button-context[data-name=outset]')].at(-1);
  const selection = getSelection();
  const caret = selection.anchorNode;
  const state = { caretIn: caret?.textContent?.trim().slice(0, 20) ?? null };
  if (!button) return { ...state, menuShown: false, opacity: null, pointerEvents: null };
  let opacity = 1;
  for (let el = button; el; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
  const pointerEvents = getComputedStyle(button).pointerEvents;
  return { ...state, menuShown: opacity > 0.9 && pointerEvents !== 'none', opacity, pointerEvents };
});

async function typeBeside(word, { page, content, read, canUndo, snapshot }) {
  const original = await read();
  await clickText(page, content, word);
  await page.keyboard.type('XY', KEY);
  await page.waitForTimeout(400);
  const output = await read();
  await snapshot?.(); // the picture of the result, before any undo
  if (!canUndo) return { output };
  // Undo until the HTML is exactly what it was, recording each step.
  const undo = [];
  while (undo.length < 8 && undo.at(-1) !== original) {
    await page.keyboard.press('Meta+z', KEY);
    await page.waitForTimeout(300);
    undo.push(await read());
  }
  return { output, undoPresses: undo.at(-1) === original ? undo.length : null, undo };
}

const imageMenu = (hold, choice) => async ({ page, content, read }) => {
  await content.locator('img').click({ delay: hold });
  await page.waitForTimeout(700);
  const menu = await menuState(page);
  if (!menu.menuShown || !choice) return { holdMs: hold, ...menu, output: await read() };
  await page.locator(`.rx-button-context[data-name=${choice}]`).last().click({ delay: hold });
  await page.waitForTimeout(300);
  await page.getByText(choice === 'wrap' ? 'Wrap left' : 'Outset left', { exact: true }).filter({ visible: true }).click({ delay: hold });
  await page.waitForTimeout(400);
  return { holdMs: hold, chose: choice, ...menu, output: await read() };
};

// id → sample name, what to do
export const actions = {
  'backspace-list': ['backspace-list', async ({ page, content, read }) => {
    await clickText(page, content, 'Apples');
    await page.keyboard.press('Meta+ArrowLeft');
    await page.keyboard.press('Backspace', KEY);
    await page.waitForTimeout(400);
    return { output: await read() };
  }],
  'image-text-only': ['image-text-only', (d) => typeBeside('ne ', d)],
  'image-text-br': ['image-text-br', (d) => typeBeside('hree', d)],
  'image-text-div': ['image-text-div', (d) => typeBeside('our', d)],
  'image-text-after-paragraph': ['image-text-after-paragraph', (d) => typeBeside('ne ', d)],
  'image-menu-alone': ['image-menu-alone', imageMenu(90, 'outset')],
  'image-menu-after-text': ['image-menu-after-text', imageMenu(90, 'outset')],
  'image-menu-after-three': ['image-menu-after-three', imageMenu(90, 'outset')],
  'image-menu-tap-outset': ['image-menu-after-text', imageMenu(0, 'outset')],
  'image-menu-tap-wrap': ['image-menu-after-text', imageMenu(0, 'wrap')],
  'embed-size': ['embed-size', async ({ page, content, root, read }) => {
    await clickText(page, content, 'Text');
    await page.keyboard.press('Meta+ArrowRight');
    await root.locator('.rx-toolbar [data-name=add]').first().click(HELD);
    await page.getByText('Embed', { exact: true }).filter({ visible: true }).click(HELD);
    await page.getByPlaceholder(/Paste a service/).fill(embedCode);
    await page.getByText('Insert', { exact: true }).filter({ visible: true }).click(HELD);
    await page.waitForTimeout(600);
    return { output: await read() };
  }],
};
