// Every sample used anywhere (captures, page, own-copy runner). All made up.
const video = (n = 1) => `<iframe src="https://www.youtube.com/embed/aqz-KE-bpKQ?v=${n}" width="200" height="100"></iframe>`;
const cell = (x) => `<table><tbody><tr><td>${x}</td></tr></tbody></table>`;
const image = '<img src="/a.png" width="240" height="160">';

/** Load-and-save samples: put in the textarea, start the editor, read the HTML back. */
export const load = {
  'cell-br': cell('Salary<br>'),
  'cell-br-two-lines': cell('One<br>Two'),
  'cell-spaces': cell('<b>One</b> <b>Two</b>'),
  'div-video': `<div><p>Before</p>${video()}<p>After</p></div>`,
  'div-two-videos': `<div>${video(1)}${video(2)}</div>`,
  'div-video-tag': '<div><video src="/v.mp4"></video>Caption</div>',
  'div-audio': '<div><p>Before</p><audio src="/a.mp3"></audio></div>',
  'div-embed': '<div><p>Before</p><embed src="/e.swf"></div>',
  'li-iframe': `<ul><li>Watch ${video()}</li></ul>`,
  'dd-iframe': `<dl><dt>Term ${video(1)}</dt><dd>Watch ${video(2)}</dd></dl>`,
  'address-iframe': `<address>Find us ${video()}</address>`,
  'picture-relative': '<p>Hi <picture><source srcset="/w.webp"><img src="/p.png" alt="p"></picture></p>',
  'picture-absolute': '<p>Hi <picture><source srcset="https://example.com/w.webp"><img src="https://example.com/p.png" alt="p"></picture></p>',
  'alt-quote': '<p>Our office</p><p><img src="/i.png" alt="the &quot;new&quot; office"></p>',
  'title-quote': '<p><a href="/a" title="say &quot;hi&quot;">go</a></p>',
  'figure-font': '<figure><font color="red">Red words</font> plain</figure>',
  'figure-marquee': '<figure><marquee>Moving words</marquee> plain</figure>',
  'figure-noscript': '<figure>a<noscript><img src="/n.png"></noscript></figure>',
  'paragraph-font': '<p><font color="red">Red words</font> plain</p>',
  'emoji-zwj': '<p>Team 👩‍💻 👨‍👩‍👧</p>',
  'persian-zwnj': '<p>می‌شود</p>',
  'amp-entity': '<p>Write &amp;copy; or &amp;lt;b&amp;gt;</p>',
  'li-lt': '<ul><li>Use &lt;b&gt; here</li></ul>',
  'center-lt': '<center>Use &lt;b&gt; here</center>',
  'figure-lt': '<figure>Use &lt;b&gt; here</figure>',
  'p-lt': '<p>Use &lt;b&gt; here</p>',
  'pre-markup': '<pre><a href="/x">link</a></pre>',
  'pre-code-markup': '<pre><code><b>bold</b> x</code></pre>',
  'inline-code-markup': '<p><code><b>bold</b> x</code></p>',
  'comment': '<p>one<!-- c -->two</p>',
  'main': '<main><p>Text</p></main>',
  'header': '<header><p>Text</p></header>',
  'center': '<center>Text</center>',
  'center-linked-image': '<center><a href="/a"><img src="/i.png"></a></center>',
  'quote-table': '<blockquote><table><tbody><tr><td>a</td></tr></tbody></table></blockquote>',
  'heading-table': '<h2><table><tbody><tr><td>a</td></tr></tbody></table></h2>',
  'p-iframe-p': `<p>Before ${video()} after</p>`,
  'nbsp': '<p>a</p><p>&nbsp;</p><p>b</p>',
  'iframe-allow': '<iframe src="https://example.com/embed" allow="autoplay" width="300"></iframe>',
  'video': '<video src="/v.mp4"></video>',
  'audio': '<audio src="/a.mp3"></audio>',
  'three-br': 'a<br><br><br>b',
  'bare-quote': '<blockquote>Bare text</blockquote>',
};

/** Samples for the editing steps. */
export const edit = {
  'backspace-list': '<ul><li>Apples</li><li>Pears</li></ul>',
  'image-text-only': `<p>One ${image} two</p>`,
  'image-text-br': `<p>Three<br>${image}</p>`,
  'image-text-div': `<div>Four ${image}</div>`,
  'image-text-after-paragraph': `<p>Intro</p><p>One ${image} two</p>`,
  'image-menu-alone': `<figure>${image}</figure>`,
  'image-menu-after-text': `<p>Text</p><figure>${image}</figure>`,
  'image-menu-after-three': `<p>One</p><p>Two</p><p>Text</p><figure>${image}</figure>`,
  'resize': `<figure>${image}</figure>`,
  'embed-size': '<p>Text</p>',
  'textarea-keeps-original': `<p>Intro</p>${cell('Salary<br>')}`,
};

/** Pasted into the embed dialog. */
export const embedCode = '<iframe src="https://www.youtube.com/embed/aqz-KE-bpKQ" width="560" height="315"></iframe>';
