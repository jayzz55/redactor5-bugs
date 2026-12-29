# redactor5-bugs

Things we found while loading, editing and saving HTML with [Redactor](https://imperavi.com/redactor/) 5, written up so
they are quick to check.

**Report:** https://jayzz55.github.io/redactor5-bugs/

<!-- bugs:start -->
| # | Bug | Group |
|---|---|---|
| 01 | [Table cell text disappears when the cell has a line break](https://jayzz55.github.io/redactor5-bugs/#bug-01) | Content is lost |
| 02 | [Words run together in a table cell](https://jayzz55.github.io/redactor5-bugs/#bug-02) | Content is lost |
| 03 | [A video inside a &lt;div&gt; takes everything else with it](https://jayzz55.github.io/redactor5-bugs/#bug-03) | Content is lost |
| 04 | [Iframes in list items, definitions and addresses are deleted](https://jayzz55.github.io/redactor5-bugs/#bug-04) | Content is lost |
| 05 | [&lt;picture&gt; elements are deleted or flattened](https://jayzz55.github.io/redactor5-bugs/#bug-05) | Content is lost |
| 06 | [Quotation marks break alt text and titles](https://jayzz55.github.io/redactor5-bugs/#bug-06) | Content is lost |
| 07 | [Text in &lt;font&gt; or &lt;marquee&gt; vanishes inside a &lt;figure&gt;](https://jayzz55.github.io/redactor5-bugs/#bug-07) | Content is lost |
| 08 | [Backspace at the start of a list deletes the first item](https://jayzz55.github.io/redactor5-bugs/#bug-08) | Content is lost |
| 09 | [Typing next to an image can replace the whole paragraph](https://jayzz55.github.io/redactor5-bugs/#bug-09) | Content is lost |
| 10 | [Combined emoji and Persian half-spaces are split](https://jayzz55.github.io/redactor5-bugs/#bug-10) | Content is changed |
| 11 | [Written-out codes turn into symbols](https://jayzz55.github.io/redactor5-bugs/#bug-11) | Content is changed |
| 12 | [Written-out tags become real tags](https://jayzz55.github.io/redactor5-bugs/#bug-12) | Content is changed |
| 13 | [Formatting inside &lt;pre&gt; and &lt;code&gt; turns into visible tags](https://jayzz55.github.io/redactor5-bugs/#bug-13) | Content is changed |
| 14 | [Opening and closing the HTML view adds spaces around a comment](https://jayzz55.github.io/redactor5-bugs/#bug-14) | Content is changed |
| 15 | [Empty paragraphs pile up around &lt;main&gt;, &lt;header&gt; and &lt;center&gt;](https://jayzz55.github.io/redactor5-bugs/#bug-15) | Extra markup is saved |
| 16 | [Editor-only markup ends up in the saved HTML](https://jayzz55.github.io/redactor5-bugs/#bug-16) | Extra markup is saved |
| 17 | [An image with text above it has no image menu](https://jayzz55.github.io/redactor5-bugs/#bug-17) | Editing |
| 18 | [The image resize handle is saved into the article](https://jayzz55.github.io/redactor5-bugs/#bug-18) | Editing |
<!-- bugs:end -->

## Reproduce one in 30 seconds

1. Open [Imperavi's demo](https://imperavi.com/redactor/) and press the HTML button `</>` on the first editor.
2. Replace everything with `<p><a href="/a" title="say &quot;hi&quot;">go</a></p>`
3. Press the button again, then once more. The title has turned into stray attributes.

## Run the checks on your own copy

Open [Run it on your own copy](https://jayzz55.github.io/redactor5-bugs/run.html) and pick your `redactor.min.js`. The
file is read and run in your browser only. It is never uploaded. A fixed build should pass.

## How it was tested

- Clean: an untouched, licensed Redactor 5.1.3, `Redactor('#entry')` on a `<textarea>`, no options or plugins (one
  entry needs the stock `imageResize` plugin).
- Demo: the public 5.1.2 build on imperavi.com, which has its own set of plugins.
- Chrome on macOS, with scripted clicks and key presses. Other browsers have not been tested.
- All samples are made up. Every recorded output was captured by script.

## Working on this repo

```sh
npm install
npm start                                  # serves the site at http://localhost:4173/
REDACTOR_PATH=/path/to/redactor.min.js npm run capture   # needs your own copy
npm run capture:demo                       # loads Imperavi's demo once
npm run readme                             # rebuilds the table above
REDACTOR_PATH=/path/to/redactor.min.js npm test          # the path is optional
```

## Note

This is an independent report, not affiliated with Imperavi. Redactor is their product and is not included here.
