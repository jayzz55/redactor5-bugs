// The one list of bugs and questions. The page, the own-copy runner and the README table read it.
// `check`: load-and-save samples that must all survive. `controls`: similar samples that already work.
// `manual`: editing results from the capture. Line numbers are in redactor.js 5.1.3.
export const groups = {
  lost: 'Content is lost',
  changed: 'Content is changed',
  extra: 'Extra markup is saved',
  editing: 'Editing',
};

const found = (cause, where, fix) => ({ certainty: 'found', cause, where, fix });
const guess = (cause, where, fix) => ({ certainty: 'guess', cause, where, fix });

export const bugs = [
  {
    id: 'cell-text', group: 'lost',
    title: 'Table cell text disappears when the cell has a line break',
    loses: 'All the text in a table cell that also contains a <br>.',
    check: ['cell-br', 'cell-br-two-lines'], shots: ['cell-br'],
    dev: found('The table block rebuilds a cell from its child elements only, so text nodes are skipped whenever the cell has any element child.', ['_extractCellContent, line 18522'], 'Walk childNodes instead of children, keeping text nodes.'),
  },
  {
    id: 'cell-spaces', group: 'lost',
    title: 'Words run together in a table cell',
    loses: 'The space between two formatted words in a table cell.',
    check: ['cell-spaces'], shots: ['cell-spaces'],
    dev: found('Same method as bug 1: the space is a text node between two elements.', ['_extractCellContent, line 18522'], 'Walk childNodes instead of children.'),
  },
  {
    id: 'div-media', group: 'lost',
    title: 'A video inside a <div> takes everything else with it',
    loses: 'The text around a video, iframe, audio or embed inside a <div>, and any second video.',
    check: ['div-video', 'div-two-videos', 'div-video-tag', 'div-audio', 'div-embed'], shots: ['div-video'],
    dev: found('The embed block claims any DIV that contains media at any depth, then keeps only the first media element.', ['embed block static match, line 16178'], 'Claim a DIV only when the media is its sole meaningful content.'),
  },
  {
    id: 'list-iframe', group: 'lost',
    title: 'Iframes in list items, definitions and addresses are deleted',
    loses: 'An embedded video or map inside <li>, <dt>, <dd> or <address>.',
    check: ['li-iframe', 'dd-iframe', 'address-iframe'], shots: ['li-iframe'],
    dev: found('Block tags inside these elements are unwrapped. iframe counts as a block tag, and unwrapping an iframe removes it.', ['removeBlockTagsInside, line 13888'], 'Leave iframe and figure out of the tags that get unwrapped.'),
  },
  {
    id: 'picture', group: 'lost',
    title: '<picture> elements are deleted or flattened',
    loses: 'The whole image when its URLs are relative; the responsive sources and fallback when they are absolute.',
    check: ['picture-relative', 'picture-absolute'], shots: ['picture-relative'],
    dev: found('A conversion written for pasted content also runs on loaded content. It removes a picture whose first source is not absolute, and otherwise replaces it with one img.', ['convertPicturesToImages, line 14298', 'applied by _restoreProtectedMedia, line 4879'], 'Run the conversion on paste only.'),
  },
  {
    id: 'attr-quotes', group: 'lost',
    title: 'Quotation marks break alt text and titles',
    loses: 'Alt text and titles that contain quotes; the words turn into stray attributes.',
    check: ['alt-quote', 'title-quote'], shots: ['alt-quote'],
    dev: found('&quot; is turned back into a bare quote inside a quoted attribute. It happens in more than one place: loading from a textarea and writing the output each do it.', ['encoder.encodeCode, line 5038 (textarea input)', 'decodeSpecialCharsInAttributes, line 5110', 'decodeOutputEntities, line 5093'], 'Keep &quot; encoded in all three.'),
  },
  {
    id: 'figure-denied', group: 'lost',
    title: 'Text in <font> or <marquee> vanishes inside a <figure>',
    loses: 'The words and images inside an old-style tag, but only when it sits in a <figure>.',
    check: ['figure-font', 'figure-marquee', 'figure-noscript'], controls: ['paragraph-font'], shots: ['figure-font'],
    dev: found('Figures are set aside before the step that unwraps denied tags, so their denied tags are still there when the sanitizer runs, and the sanitizer removes a denied element together with its children.', ['figure storage, line 6019', '_stripDoctypeScriptsDenied, line 4887', '_sanitizeSubtree, line 10066'], 'Have the sanitizer unwrap denied elements (scripts are already removed earlier).'),
  },
  {
    id: 'backspace-list', group: 'lost',
    title: 'Backspace at the start of a list deletes the first item',
    loses: 'The first list item, when the writer only meant to remove the list formatting.',
    manual: ['backspace-list'], shots: ['backspace-list'],
    steps: ['Load the list below.', 'Click just before “Apples”.', 'Press Backspace.'],
    expected: '“Apples” becomes a paragraph above the list.',
    dev: found('The new text block is created with the key “text”, but the text block reads “content”.', ['_handleDeleteListItemAtListStart, line 24479 (the call is on line 24491)'], 'Pass the HTML as content.'),
  },
  {
    id: 'image-text', group: 'lost',
    title: 'Typing next to an image can replace the whole paragraph',
    loses: 'The paragraph and its image, when it is the only block. Otherwise the typing lands in the paragraph above.',
    manual: ['image-text-only', 'image-text-br', 'image-text-div', 'image-text-after-paragraph'], shots: ['image-text-only', 'image-text-after-paragraph'],
    steps: ['Load a sample below.', 'Click inside the text next to the image.', 'Type XY.'],
    expected: 'XY appears where you clicked and the image stays.',
    note: 'Also confirmed by hand on the public demo (5.1.2). Undo (Ctrl+Z or Cmd+Z) brings the paragraph back: one press in our scripted runs, sometimes a few.',
    related: 'image-menu',
    dev: found('The image block claims any P, FIGURE or DIV that contains an img, which makes the whole paragraph, text included, non-editable.', ['image block static match, line 16747'], 'Claim a P or DIV only when it has no text of its own.'),
  },
  {
    id: 'joiners', group: 'changed',
    title: 'Combined emoji and Persian half-spaces are split',
    loses: 'Emoji such as 👩‍💻 fall apart, and Persian words lose their half-space (ZWNJ).',
    check: ['emoji-zwj', 'persian-zwnj'], shots: ['emoji-zwj'],
    dev: found('The pattern for invisible characters includes U+200C, U+200D and U+2060, which carry meaning.', ['INVISIBLE_CHARS_RE, line 14769', 'used by _cleanInvisibleText, line 15510'], 'Drop those three characters from the pattern.'),
  },
  {
    id: 'amp-entity', group: 'changed',
    title: 'Written-out codes turn into symbols',
    loses: 'Text that shows a code such as &copy; turns into the symbol itself.',
    check: ['amp-entity'], shots: ['amp-entity'],
    dev: found('Every &amp; is replaced with &, once when loading from a textarea and again when writing the output.', ['encoder.encodeCode, line 5057 (textarea input)', 'decodeOutputEntities, line 5093'], 'Remove both blanket replacements.'),
  },
  {
    id: 'escaped-tag', group: 'changed',
    title: 'Written-out tags become real tags',
    loses: 'Text such as <b> that the writer meant readers to see; it becomes formatting.',
    check: ['li-lt', 'center-lt', 'figure-lt'], controls: ['p-lt'], shots: ['li-lt'],
    dev: found('The serializer writes text nodes without escaping them.', ['serializeNode, line 2016'], 'Escape &, < and > in text, and quotes in attribute values.'),
  },
  {
    id: 'pre-code', group: 'changed',
    title: 'Formatting inside <pre> and <code> turns into visible tags',
    loses: 'Links and bold text in code samples; readers see the raw tags.',
    check: ['pre-markup', 'pre-code-markup', 'inline-code-markup'], shots: ['pre-markup'],
    note: 'The clean result comes from loading a textarea. The demo result comes from its HTML view.',
    dev: found('When the source is a textarea, the content of pre and code is encoded as text.', ['encoder.encodeCode, line 5038', 'called from cleanForInput, line 4664'], 'Encode only text, keeping child elements.'),
  },
  {
    id: 'html-button', group: 'changed',
    title: 'Opening and closing the HTML view adds spaces around a comment',
    loses: 'Nothing is removed, but visible spaces appear in a word that the writer never touched.',
    check: ['comment'], toggle: true, shots: ['toggle-comment'],
    steps: ['Load the sample below (loading alone leaves it unchanged).', 'Press the HTML button.', 'Press it again without editing.', "Read app.getContent('html', { tidy: false })."],
    expected: 'The content is unchanged.',
    noDemo: 'The demo’s HTML view reformats its content, so this cannot be told apart there.',
    dev: found('The HTML view shows indented HTML, and closing it parses that text again, indentation included.', ['source view show, line 38654', 'source view hide, line 38705'], 'Parse the textarea only if it was edited.'),
  },
  {
    id: 'wrapper-grows', group: 'extra',
    title: 'Empty paragraphs pile up around <main>, <header> and <center>',
    loses: 'The page gains more blank space every time the article is saved.',
    check: ['main', 'header', 'center', 'center-linked-image'], shots: ['main'],
    dev: found('The paragraph builder’s list of block tags lacks main, header and center, so it wraps them in paragraphs.', ['Paragraphizer, line 6127'], 'Add the three tags to the list.'),
  },
  {
    id: 'internal-markup', group: 'extra',
    title: 'Editor-only markup ends up in the saved HTML',
    loses: 'Clean HTML: data-block attributes, extra wrappers and empty paragraphs are published.',
    check: ['quote-table', 'heading-table', 'p-iframe-p'], shots: ['quote-table'],
    note: 'Also seen in a linked image inside <center> (see the growing paragraphs bug). With <p>text iframe text</p>, the trailing text is left outside any paragraph until the second save.',
    dev: guess('Blocks nested inside another block appear to be written from their live editor elements without the usual cleanup.', ['serializeNode, line 2016'], ''),
  },
  {
    id: 'image-menu', group: 'editing',
    title: 'An image with text above it has no image menu',
    loses: 'The way to edit, wrap or delete that image from its menu.',
    manual: ['image-menu-after-text', 'image-menu-after-three', 'image-menu-alone', 'image-menu-tap-outset', 'image-menu-tap-wrap'], shots: ['image-menu-after-text', 'image-menu-alone'],
    steps: ['Load the sample below.', 'Click the image.'],
    expected: 'The image menu appears, as it does when nothing is above the image.',
    note: 'The image is outlined, but its menu stays invisible and the text cursor is in the text above.',
    demoNote: 'On the demo, clicking three times still shows no menu when there is text above (3 of 3 tries). With nothing above, the demo needed a second click (3 of 3 tries); clean 5.1.3 shows the menu on the first.',
    related: 'image-text',
    holdTimes: true,
    dev: guess('Clicking a non-editable image does not move the text cursor, so the editor keeps treating the text block as current. This may share its cause with the typing bug.', ['the image menu acts on app.block.get(), in _applyImageClass, line 29667'], ''),
  },
  {
    id: 'resize-handle', group: 'editing',
    title: 'The image resize handle is saved into the article',
    loses: 'Clean HTML: a blue handle is published with the image.',
    manual: ['resize'], shots: ['resize'],
    needs: 'the stock imageResize plugin',
    steps: ['Turn on the imageResize plugin and load the sample below.', 'Click the image.', 'Read the HTML.'],
    expected: 'No handle in the output.',
    noDemo: 'The demo does not load the imageResize plugin.',
    dev: found('The cleanup pattern needs whitespace before the handle, and there is none when it runs.', ['plugins/image-resize/image-resize.js, line 37'], 'Make the leading whitespace optional.'),
  },
];

export const questions = [
  { id: 'q-nbsp', title: 'Should a deliberate blank line survive?', text: '<p>&nbsp;</p> is saved as <p></p>, which takes no height on a published page.', cases: ['nbsp'] },
  { id: 'q-iframe-allow', title: 'Should a stored iframe keep its own allow list?', text: 'Loading replaces allow, so autoplay is lost, and adds other attributes.', cases: ['iframe-allow'], where: '_applyDefaultMediaAttributes, line 16379' },
  { id: 'q-video', title: 'Should stored video and audio be restyled?', text: 'Loading adds a full-width style, controls and other attributes.', cases: ['video', 'audio'], where: '_applyDefaultMediaAttributes, line 16379' },
  { id: 'q-br', title: 'Should three line breaks become two paragraphs?', text: 'Loose text with <br><br><br> is split into paragraphs.', cases: ['three-br'] },
  { id: 'q-quote', title: 'Should a bare quote gain a paragraph?', text: '<blockquote>text</blockquote> is saved with a <p> inside.', cases: ['bare-quote'] },
  { id: 'q-embed', title: 'Should the embed dialog keep width and height?', text: 'The dialog asks for a URL. If you paste iframe code, its width and height are dropped.', manual: ['embed-size'], where: '_parseEmbedHtml, line 28919' },
];

export const number = (bug) => String(bugs.indexOf(bug) + 1).padStart(2, '0');
