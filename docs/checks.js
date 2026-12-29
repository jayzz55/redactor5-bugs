// Did content survive? Compares meaning, not text: formatting differences and extra harmless
// attributes pass; lost words, media or attributes, new empty paragraphs and editor markup fail.
const BLOCKS = new Set('p div li ul ol dl dt dd table tbody thead tr td th br figure figcaption blockquote pre address center main header h1 h2 h3 h4 h5 h6'.split(' '));
const MAY_UNWRAP = new Set(['font', 'marquee', 'noscript']); // removing the tag is fine, removing its contents is not
const WRAPPERS = new Set(['p', 'div', 'figure', 'br', 'tbody']); // an editor may add these
const SAME = { strong: 'b', em: 'i' };

const parse = (html) => new DOMParser().parseFromString(`<body>${html}`, 'text/html').body;
const tag = (el) => SAME[el.localName] ?? el.localName;
const elements = (body) => [...body.querySelectorAll('*')];

function words(node) {
  let text = '';
  (function walk(n) {
    if (n.nodeType === 3) text += n.data;
    if (n.nodeType !== 1) return;
    const block = BLOCKS.has(n.localName);
    if (block) text += ' ';
    n.childNodes.forEach(walk);
    if (block) text += ' ';
  })(node);
  return text.split(/\s+/).filter(Boolean).join(' ');
}

const emptyParagraphs = (body) => elements(body).filter((e) => e.localName === 'p' && !e.children.length && !e.textContent.trim()).length;
const looseText = (body) => [...body.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).length;
const editorMarkup = (body) => elements(body).filter((e) => e.matches('[data-block], [contenteditable], [id^="rx-"]')).length;
const comments = (html) => (html.match(/<!--[\s\S]*?-->/g) ?? []).length;

/** Returns a list of problems; an empty list means the content survived. */
export function problems(input, output) {
  const a = parse(input);
  const b = parse(output);
  const found = [];
  if (words(a) !== words(b)) found.push(`text changed from “${words(a)}” to “${words(b)}”`);

  const spare = elements(b);
  for (const el of elements(a)) {
    if (MAY_UNWRAP.has(el.localName) || el.localName === 'br' || el.localName === 'tbody') continue;
    const attrs = [...el.attributes];
    const i = spare.findIndex((o) => tag(o) === tag(el) && attrs.every((x) => o.getAttribute(x.name) === x.value));
    if (i >= 0) spare.splice(i, 1);
    else if (spare.some((o) => tag(o) === tag(el))) found.push(`an attribute of <${el.localName}> changed`);
    else found.push(`<${el.localName}> was removed`);
  }
  for (const el of spare) if (!WRAPPERS.has(el.localName) && !MAY_UNWRAP.has(el.localName)) found.push(`<${el.localName}> was added`);
  if (emptyParagraphs(b) > emptyParagraphs(a)) found.push('empty paragraphs were added');
  if (looseText(b) > looseText(a)) found.push('text was left outside any paragraph');
  if (editorMarkup(b) > editorMarkup(a)) found.push('editor-only markup was saved');
  if (comments(output) < comments(input)) found.push('a comment was removed');
  return [...new Set(found)];
}
