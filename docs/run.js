import { bugs, questions, number } from './data/bugs.js';
import { load } from './data/cases.js';
import { problems } from './checks.js';

const $ = (id) => document.getElementById(id);
const el = (tag, text = '', attrs = {}) => {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

const automated = bugs.filter((b) => b.check);
const jobs = [
  ...automated.flatMap((b) => [...b.check, ...(b.controls ?? [])].map((id) => ({ id, input: load[id], toggle: !!b.toggle }))),
  ...questions.flatMap((q) => (q.cases ?? []).map((id) => ({ id, input: load[id] }))),
];

$('js').addEventListener('change', () => ($('run').disabled = !$('js').files.length));
$('run').addEventListener('click', async () => {
  $('run').disabled = true;
  $('results').replaceChildren();
  $('status').textContent = 'Running…';
  const js = await $('js').files[0].text();
  const css = $('css').files[0] ? await $('css').files[0].text() : '';
  const version = /Version\s+([\d.]+)/.exec(js.slice(0, 400))?.[1];

  // A fresh frame for every run, so one file cannot affect the next.
  document.querySelector('iframe')?.remove();
  const frame = el('iframe', '', { sandbox: 'allow-scripts', title: 'Sandbox running your file', src: 'sandbox.html' });
  frame.style.cssText = 'position:absolute;left:-10000px;width:900px;height:700px';
  frame.setAttribute('tabindex', '-1');
  const answer = new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ fatal: 'No answer after 60 seconds.' }), 60000);
    addEventListener('message', function listen({ data, source }) {
      if (source !== frame.contentWindow) return;
      if (data.ready) return frame.contentWindow.postMessage({ js, css, jobs }, '*');
      removeEventListener('message', listen);
      clearTimeout(timer);
      resolve(data);
    });
  });
  document.body.append(frame);
  const { outputs, fatal } = await answer;
  frame.remove();
  $('run').disabled = false;
  if (fatal) {
    $('status').textContent = `Could not run: ${fatal}`;
    return;
  }
  show(outputs, version);
});

function show(outputs, version) {
  let passed = 0;
  const table = el('table');
  table.append(el('caption', 'Automated checks'));
  const head = table.insertRow();
  head.append(el('th', 'Bug'), el('th', 'Result'), el('th', 'Details'));
  for (const bug of automated) {
    const failures = bug.check.flatMap((id) => {
      const { output, error } = outputs[id];
      return (error ? [error] : problems(load[id], output)).map((p) => `${id}: ${p}`);
    });
    if (!failures.length) passed++;
    const row = table.insertRow();
    row.dataset.bug = bug.id;
    row.dataset.result = failures.length ? 'fail' : 'pass';
    row.insertCell().append(el('a', `${number(bug)}. ${bug.title}`, { href: `index.html#bug-${number(bug)}` }));
    row.insertCell().append(el('span', failures.length ? 'Fail' : 'Pass', { class: `badge ${failures.length ? 'fail' : 'pass'}` }));
    const details = row.insertCell();
    for (const failure of failures) details.append(el('div', failure));
  }
  $('status').textContent = `${version ? `Version ${version}: ` : ''}${passed} of ${automated.length} checks passed.`;
  $('results').append(table, el('h2', 'Questions (no pass or fail)'));
  for (const q of questions) {
    for (const id of q.cases ?? []) $('results').append(el('h3', q.title), el('pre', `in:  ${load[id]}\nout: ${outputs[id].output ?? outputs[id].error}`));
  }
  $('results').append(el('h2', 'Check these by hand'));
  const list = el('ul');
  for (const bug of bugs.filter((b) => !b.check)) {
    const item = el('li');
    item.append(el('a', `${number(bug)}. ${bug.title}`, { href: `index.html#bug-${number(bug)}` }));
    list.append(item);
  }
  $('results').append(list);
}
