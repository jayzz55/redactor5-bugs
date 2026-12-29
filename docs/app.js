import { bugs, questions, groups, number } from './data/bugs.js';
import { load, edit, embedCode } from './data/cases.js';
import clean from './data/clean.js';
import demo from './data/demo.js';
import { problems } from './checks.js';

const DEMO = 'https://imperavi.com/redactor/';
const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return node;
};

const labels = {
  'backspace-list': 'Backspace at the start of the list',
  'image-text-only': 'The image paragraph is the only block',
  'image-text-br': 'Text, line break, image',
  'image-text-div': 'A div with text and an image',
  'image-text-after-paragraph': 'There is a paragraph above',
  'image-menu-after-text': 'Normal click, one paragraph above',
  'image-menu-after-three': 'Normal click, three paragraphs above',
  'image-menu-alone': 'For comparison: nothing above the image',
  'image-menu-tap-outset': 'Scripted click of under about 5 ms, then “Outset left”: the paragraph above is styled',
  'image-menu-tap-wrap': 'Scripted click of under about 5 ms, then “Wrap left”',
  'resize': 'With the imageResize plugin',
  'embed-size': 'Pasting iframe code into the embed dialog',
};

// ---------- showing HTML as text, with differences marked ----------
const INVISIBLE = { '\u200C': '⟨ZWNJ⟩', '\u200D': '⟨ZWJ⟩', '\u2060': '⟨WJ⟩' };
const visible = (s) => s.replace(/[\u200C\u200D\u2060]/g, (c) => INVISIBLE[c]);
const tokens = (s) => s.match(/<\/?[\w-]+|\/?>|[\w-]+="[^"]*"|\s+|[\p{L}\p{N}]+|./gsu) ?? [];

function diff(a, b) {
  const x = tokens(a);
  const y = tokens(b);
  const t = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) t[i][j] = x[i] === y[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const before = [];
  const after = [];
  const push = (list, mark, text) => {
    const last = list.at(-1);
    if (last && last[0] === mark) last[1] += text;
    else list.push([mark, text]);
  };
  let i = 0;
  let j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { push(before, '', x[i]); push(after, '', y[j]); i++; j++; }
    else if (j >= y.length || (i < x.length && t[i + 1][j] >= t[i][j + 1])) push(before, 'del', x[i++]);
    else push(after, 'ins', y[j++]);
  }
  return [before, after];
}
const render = (parts) => el('pre', { tabindex: '0' }, el('code', {}, ...parts.map(([mark, text]) => (mark ? el(mark, {}, visible(text)) : visible(text)))));

function copyButton(text, label = 'Copy HTML') {
  const button = el('button', { type: 'button', class: 'copy' }, label);
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Press Ctrl+C / Cmd+C';
    }
    setTimeout(() => (button.textContent = label), 2000);
  });
  return button;
}

function comparison(input, output, outputLabel = 'Actual') {
  const [before, after] = diff(input, output);
  return el('div', { class: 'compare' },
    el('div', {}, el('h4', {}, 'Input ', copyButton(input)), render(before)),
    el('div', {}, el('h4', {}, outputLabel), render(after)));
}

const figure = (src, caption) => el('figure', {}, el('img', { src: `shots/${src}.png`, alt: caption }), el('figcaption', {}, caption));

function loadCase(id, control, withShot) {
  const { saves } = clean.load[id];
  const block = el('div', { class: 'case', 'data-case': id });
  if (control) block.append(el('p', {}, 'For comparison, this one works:'));
  block.append(comparison(load[id], saves[0]));
  saves.slice(1).forEach((save, i) => {
    if (save !== saves[i]) block.append(el('h4', {}, `After save ${i + 2}`), render([['', save]]));
  });
  if (withShot) block.append(figure(id, 'The editor after loading. It may look fine; the saved HTML above is what changes.'));
  return block;
}

function editCase(id, bug) {
  const r = clean.edit[id];
  const block = el('div', { class: 'case', 'data-case': id }, el('h4', { class: 'label' }, labels[id] ?? id));
  block.append(comparison(edit[r.sample], r.output));
  const facts = [`Same result in ${r.times} of ${r.runs} runs.`];
  if (r.undoPresses) facts.push(`Undo presses needed to get the original back: ${r.undoPresses}.`);
  if (r.opacity === 0) facts.push(`The menu has opacity 0 and pointer-events ${r.pointerEvents}; the text cursor is in “${r.caretIn}”.`);
  if (r.pageErrors) facts.push(`Error thrown: ${r.pageErrors.join('; ')}`);
  block.append(el('p', { class: 'meta' }, facts.join(' ')));
  if (bug.shots?.includes(id)) block.append(el('div', { class: 'shots' }, figure(`${id}-before`, 'Before'), figure(`${id}-after`, 'After')));
  return block;
}

// ---------- demo status ----------
const flat = (s) => s.replace(/\s*\n\s*/g, '');
function demoStatus(bug) {
  if (bug.noDemo) return 'cannot';
  if (bug.check) {
    const run = bug.check.filter((id) => demo.load[id]);
    if (!run.length) return 'notrun';
    const failing = run.filter((id) => problems(load[id], demo.load[id].output).length);
    return failing.length === run.length ? 'reproduced' : failing.length ? 'partly' : 'not';
  }
  const id = bug.manual[0];
  const there = demo.edit[id];
  if (!there?.output) return 'notrun';
  return flat(there.output) === clean.edit[id].output ? 'reproduced' : 'not';
}
const STATUS = { reproduced: 'reproduced', partly: 'partly reproduced', not: 'not reproduced', cannot: 'can’t be tested there', notrun: 'not run' };

function demoSection(bug) {
  const status = demoStatus(bug);
  const section = el('div', {}, el('h3', {}, 'Try it on Imperavi’s demo'));
  if (status === 'cannot') {
    section.append(el('p', {}, bug.noDemo));
    return section;
  }
  const samples = bug.check ? bug.check.map((id) => [id, load[id]]) : [[bug.manual[0], edit[clean.edit[bug.manual[0]].sample]]];
  const notRun = (bug.check ?? []).filter((id) => !demo.load[id]);
  section.append(el('ol', {},
    el('li', {}, 'Open ', el('a', { href: DEMO }, 'the demo'), ' and press the HTML button ', el('code', {}, '</>'), ' on the first editor.'),
    el('li', {}, 'Replace everything with the copied HTML, then press the button again. ', copyButton(samples[0][1])),
    ...(bug.check
      ? [el('li', {}, 'Press it once more to read the saved HTML.')]
      : bug.steps.slice(1).map((s) => el('li', {}, s)))));
  if (bug.demoNote) section.append(el('p', {}, bug.demoNote));
  if (notRun.length) section.append(el('p', { class: 'meta' }, `Not run on the demo: ${notRun.join(', ')}.`));
  return section;
}

// Built from the recording, so the numbers cannot drift from what was measured.
function holdSentence() {
  const { runs, results } = clean.holdTimes;
  const list = (rows) => rows.map((r) => r.holdMs).join(' or ');
  const shown = results.filter((r) => r.menuShown === runs);
  const hidden = results.filter((r) => r.menuShown === 0);
  return `How long the mouse button is held matters: held ${list(shown)} ms, the menu appeared in ${runs} of ${runs} tries; held ${list(hidden)} ms, in 0 of ${runs}. A real mouse click is normally held longer than that.`;
}

function testedOn(bug) {
  return el('p', { class: 'tested' },
    el('span', { class: 'badge' }, `${clean.meta.redactor} clean: reproduced`), ' ',
    el('span', { class: 'badge' }, `${demo.meta.redactor} demo: ${STATUS[demoStatus(bug)]}`),
    bug.needs ? el('span', { class: 'badge' }, `needs ${bug.needs}`) : null);
}

function entry(bug) {
  const id = `bug-${number(bug)}`;
  const article = el('article', { id, 'data-bug': bug.id },
    el('h2', {}, el('a', { href: `#${id}`, class: 'anchor' }, `${number(bug)}.`), ` ${bug.title}`),
    el('p', { class: 'loses' }, el('strong', {}, 'What the writer loses: '), bug.loses),
    testedOn(bug));

  article.append(el('h3', {}, 'Steps (clean 5.1.3)'));
  article.append(el('ol', {}, ...(bug.steps ?? [
    'Put the input in a <textarea id="entry">.',
    'Start Redactor(\'#entry\') with no options or plugins.',
    'Read app.getContent(\'html\', { tidy: false }).',
  ]).map((s) => el('li', {}, s))));
  article.append(el('p', {}, el('strong', {}, 'Expected: '), bug.expected ?? 'The content is the same as the input.'));
  if (bug.note) article.append(el('p', {}, bug.note));
  if (bug.holdTimes) article.append(el('p', {}, holdSentence()));
  if (bug.related) {
    const other = bugs.find((b) => b.id === bug.related);
    article.append(el('p', {}, 'Related (our guess is a shared cause: the current block ends up on something other than the image): ', el('a', { href: `#bug-${number(other)}` }, `${number(other)}. ${other.title}`)));
  }

  article.append(el('h3', {}, 'What happens'));
  if (bug.toggle) {
    const r = clean.edit['toggle-comment'];
    article.append(el('div', { class: 'case' }, comparison(r.input, r.output), el('div', { class: 'shots' }, figure('toggle-comment-before', 'Before'), figure('toggle-comment-after', 'After'))));
  } else if (bug.check) {
    const ids = [...bug.check, ...(bug.controls ?? [])];
    const main = bug.shots[0];
    article.append(loadCase(main, false, true));
    const rest = ids.filter((c) => c !== main);
    if (rest.length) article.append(el('details', {}, el('summary', {}, `${rest.length} more sample${rest.length > 1 ? 's' : ''}`), ...rest.map((c) => loadCase(c, bug.controls?.includes(c), false))));
  } else {
    article.append(...bug.manual.map((c) => editCase(c, bug)));
  }

  article.append(demoSection(bug));

  const { dev } = bug;
  article.append(el('h3', {}, 'For developers'),
    el('p', {}, el('span', { class: 'badge' }, dev.certainty === 'found' ? 'Found in the code' : 'Our best guess'), ` ${dev.cause}`),
    el('ul', {}, ...dev.where.map((w) => el('li', {}, el('code', {}, w)))));
  if (dev.fix) article.append(el('p', {}, el('strong', {}, 'Suggested fix: '), dev.fix));
  return article;
}

function question(q, i) {
  const block = el('article', { id: q.id }, el('h3', {}, `Q${i + 1}. ${q.title}`), el('p', {}, q.text));
  for (const c of q.cases ?? []) block.append(comparison(load[c], clean.load[c].saves[0], 'Saved'));
  for (const c of q.manual ?? []) block.append(comparison(c === 'embed-size' ? embedCode : edit[clean.edit[c].sample], clean.edit[c].output, 'Saved'));
  if (q.where) block.append(el('p', { class: 'meta' }, 'Where: ', el('code', {}, q.where)));
  return block;
}

document.getElementById('tested').textContent = `Tested ${clean.meta.date}: Redactor ${clean.meta.redactor} (licensed copy, untouched) and ${demo.meta.redactor} (public demo), ${clean.meta.browser.replace(/\.[\d.]+$/, '')}, macOS. Clicks and key presses were scripted.`;

const proof = clean.edit['textarea-keeps-original'];
document.getElementById('proof').append(el('details', {}, el('summary', {}, 'See the recording'),
  el('h4', {}, 'Textarea after loading'), render(diff(proof.onLoad, proof.afterEdit)[0]),
  el('h4', {}, 'Textarea after typing “!” in the first paragraph'), render(diff(proof.onLoad, proof.afterEdit)[1])));

const nav = document.getElementById('list');
for (const [key, title] of Object.entries(groups)) {
  nav.append(el('h2', {}, title), el('ul', {}, ...bugs.filter((b) => b.group === key).map((b) => el('li', {}, el('a', { href: `#bug-${number(b)}` }, `${number(b)}. ${b.title}`)))));
}
nav.append(el('h2', {}, 'Questions'), el('ul', {}, ...questions.map((q, i) => el('li', {}, el('a', { href: `#${q.id}` }, `Q${i + 1}. ${q.title}`)))));
document.getElementById('bugs').append(...bugs.map(entry));
document.getElementById('questions').append(el('h2', {}, 'Questions: possibly deliberate'), ...questions.map(question));
document.body.dataset.ready = 'true';
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
