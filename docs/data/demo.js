// Written by npm run capture:demo. Do not edit.
export default {
  "meta": {
    "url": "https://imperavi.com/redactor/",
    "redactor": "5.1.2",
    "browser": "Chrome 159.0.8154.113",
    "os": "macOS (Darwin 24.5.0)",
    "date": "2026-12-30",
    "toolbar": [
      "add",
      "source",
      "format",
      "alignment",
      "bold",
      "italic",
      "deleted",
      "moreinline",
      "list",
      "link",
      "image",
      "table",
      "emoji"
    ]
  },
  "load": {
    "cell-br": {
      "output": "<table>\n    <tbody>\n        <tr>\n            <td>\n                <br>\n            </td>\n        </tr>\n    </tbody>\n</table>"
    },
    "cell-br-two-lines": {
      "output": "<table>\n    <tbody>\n        <tr>\n            <td>\n                <br>\n            </td>\n        </tr>\n    </tbody>\n</table>"
    },
    "cell-spaces": {
      "output": "<table>\n    <tbody>\n        <tr>\n            <td>\n                <b>One</b><b>Two</b>\n            </td>\n        </tr>\n    </tbody>\n</table>"
    },
    "div-video": {
      "output": "<iframe src=\"https://www.youtube.com/embed/aqz-KE-bpKQ?v=1\" width=\"200\" height=\"100\" class=\"embed-content\" loading=\"lazy\" frameborder=\"0\" scrolling=\"no\" allowfullscreen=\"true\" allow=\"clipboard-write; encrypted-media; picture-in-picture; web-share\"></iframe>"
    },
    "div-two-videos": {
      "output": "<iframe src=\"https://www.youtube.com/embed/aqz-KE-bpKQ?v=1\" width=\"200\" height=\"100\" class=\"embed-content\" loading=\"lazy\" frameborder=\"0\" scrolling=\"no\" allowfullscreen=\"true\" allow=\"clipboard-write; encrypted-media; picture-in-picture; web-share\"></iframe>"
    },
    "div-video-tag": {
      "output": "<video src=\"/v.mp4\" class=\"embed-content\" controls=\"\" preload=\"metadata\" playsinline=\"\" style=\"width:100%;height:auto;display:block\"></video>"
    },
    "div-audio": {
      "output": "<audio src=\"/a.mp3\" class=\"embed-content\" controls=\"\" preload=\"metadata\" style=\"width:100%;display:block\"></audio>"
    },
    "div-embed": {
      "output": "<embed src=\"/e.swf\" class=\"embed-content\">"
    },
    "li-iframe": {
      "output": "<ul>\n    <li>Watch <br><br></li>\n</ul>"
    },
    "dd-iframe": {
      "output": "<dl>\n    <dt>\n        Term <br>\n    </dt>\n    <dd>\n        Watch <br>\n    </dd>\n</dl>"
    },
    "address-iframe": {
      "output": "<address>\n    Find us <br>\n</address>"
    },
    "picture-relative": {
      "output": "<p>\n    Hi\n</p>"
    },
    "picture-absolute": {
      "output": "<p>\n    Hi <img src=\"https://example.com/w.webp\" alt=\"p\">\n</p>"
    },
    "alt-quote": {
      "output": "<p>\n    Our office\n</p>\n<p>\n    <img src=\"/i.png\" alt=\"the\" new\"=\"\" office\"=\"\">\n</p>"
    },
    "title-quote": {
      "output": "<p>\n    <a href=\"/a\" title=\"say\" hi\"\"=\"\">go</a>\n</p>"
    },
    "figure-font": {
      "output": "<figure>\n     plain\n</figure>"
    },
    "figure-marquee": {
      "output": "<figure>\n     plain\n</figure>"
    },
    "figure-noscript": {
      "output": "<figure>\n    a\n</figure>"
    },
    "paragraph-font": {
      "output": "<p>\n    Red words plain\n</p>"
    },
    "emoji-zwj": {
      "output": "<p>\n    Team 👩💻 👨👩👧\n</p>"
    },
    "persian-zwnj": {
      "output": "<p>\n    میشود\n</p>"
    },
    "amp-entity": {
      "output": "<p>\n    Write © or &lt;b&gt;\n</p>"
    },
    "li-lt": {
      "output": "<ul>\n    <li>Use <b> here</b></li>\n</ul>"
    },
    "center-lt": {
      "output": "<p></p>\n<center>Use <b> here</b></center>\n<p></p>"
    },
    "figure-lt": {
      "output": "<figure>\n    Use <b> here</b>\n</figure>"
    },
    "p-lt": {
      "output": "<p>\n    Use &lt;b&gt; here\n</p>"
    },
    "pre-markup": {
      "output": "<pre>&lt;a href=\"/x\"&gt;link&lt;/a&gt;</pre>"
    },
    "pre-code-markup": {
      "output": "<pre><code>&lt;b&gt;bold&lt;/b&gt; x</code></pre>"
    },
    "inline-code-markup": {
      "output": "<p>\n    <code>&lt;b&gt;bold&lt;/b&gt; x</code>\n</p>"
    },
    "main": {
      "output": "<p></p>\n<main>\n<p></p>\n<p>\n    Text\n</p>\n<p></p>\n</main>\n<p></p>"
    },
    "header": {
      "output": "<p></p>\n<header>\n<p></p>\n<p>\n    Text\n</p>\n<p></p>\n</header>\n<p></p>"
    },
    "center": {
      "output": "<p></p>\n<center>Text</center>\n<p></p>"
    },
    "center-linked-image": {
      "output": "<p></p>\n<center><a href=\"/a\">\n<figure>\n    <img src=\"/i.png\" data-block=\"image\">\n</figure>\n</a></center>\n<p></p>"
    },
    "quote-table": {
      "output": "<blockquote>\n    <p></p>\n    <table data-block=\"table\">\n        <tbody>\n            <tr>\n                <td data-block=\"cell\">\n                    <div data-block=\"text\">\n                        a\n                    </div>\n                </td>\n            </tr>\n        </tbody>\n    </table>\n    <p></p>\n</blockquote>"
    },
    "heading-table": {
      "output": "<h2>\n    <table data-block=\"table\">\n        <tbody>\n            <tr>\n                <td data-block=\"cell\">\n                    <div data-block=\"text\">\n                        a\n                    </div>\n                </td>\n            </tr>\n        </tbody>\n    </table>\n</h2>"
    },
    "p-iframe-p": {
      "output": "<p>\n    Before\n</p>\n<figure data-block=\"embed\">\n    <iframe src=\"https://www.youtube.com/embed/aqz-KE-bpKQ?v=1\" width=\"200\" height=\"100\" class=\"embed-content\" loading=\"lazy\" frameborder=\"0\" scrolling=\"no\" allowfullscreen=\"true\" allow=\"clipboard-write; encrypted-media; picture-in-picture; web-share\"></iframe>\n</figure>\n after\n<p></p>"
    },
    "nbsp": {
      "output": "<p>\n    a\n</p>\n<p></p>\n<p>\n    b\n</p>"
    },
    "iframe-allow": {
      "output": "<iframe src=\"https://example.com/embed\" allow=\"clipboard-write; encrypted-media; picture-in-picture; web-share\" width=\"300\" class=\"embed-content\" loading=\"lazy\" frameborder=\"0\" scrolling=\"no\" allowfullscreen=\"true\"></iframe>"
    },
    "video": {
      "output": "<video src=\"/v.mp4\" class=\"embed-content\" controls=\"\" preload=\"metadata\" playsinline=\"\" style=\"width:100%;height:auto;display:block\"></video>"
    },
    "audio": {
      "output": "<audio src=\"/a.mp3\" class=\"embed-content\" controls=\"\" preload=\"metadata\" style=\"width:100%;display:block\"></audio>"
    },
    "three-br": {
      "output": "<p>\n    a\n</p>\n<p>\n    <br>b\n</p>"
    },
    "bare-quote": {
      "output": "<blockquote>\n    <p>\n        Bare text\n    </p>\n</blockquote>"
    }
  },
  "edit": {
    "backspace-list": {
      "sample": "backspace-list",
      "output": "<p></p>\n<ul>\n    <li>Pears</li>\n</ul>"
    },
    "image-text-only": {
      "sample": "image-text-only",
      "output": "<p>\n    XY\n</p>"
    },
    "image-text-br": {
      "sample": "image-text-br",
      "output": "<p>\n    XY\n</p>"
    },
    "image-text-div": {
      "sample": "image-text-div",
      "output": "<p>\n    XY\n</p>"
    },
    "image-text-after-paragraph": {
      "sample": "image-text-after-paragraph",
      "output": "<p>\n    XYIntro\n</p>\n<p>\n    One <img src=\"/a.png\" width=\"240\" height=\"160\"> two\n</p>"
    },
    "image-menu-alone": {
      "sample": "image-menu-alone",
      "holdMs": 90,
      "caretIn": null,
      "menuShown": false,
      "opacity": 0,
      "pointerEvents": "none",
      "output": "<figure>\n    <img src=\"/a.png\" width=\"240\" height=\"160\">\n</figure>"
    },
    "image-menu-after-text": {
      "sample": "image-menu-after-text",
      "holdMs": 90,
      "caretIn": "Text",
      "menuShown": false,
      "opacity": 0,
      "pointerEvents": "none",
      "output": "<p>\n    Text\n</p>\n<figure>\n    <img src=\"/a.png\" width=\"240\" height=\"160\">\n</figure>"
    },
    "image-menu-after-three": {
      "sample": "image-menu-after-three",
      "holdMs": 90,
      "caretIn": "One",
      "menuShown": false,
      "opacity": 0,
      "pointerEvents": "none",
      "output": "<p>\n    One\n</p>\n<p>\n    Two\n</p>\n<p>\n    Text\n</p>\n<figure>\n    <img src=\"/a.png\" width=\"240\" height=\"160\">\n</figure>"
    },
    "image-menu-tap-outset": {
      "sample": "image-menu-after-text",
      "holdMs": 0,
      "chose": "outset",
      "caretIn": null,
      "menuShown": true,
      "opacity": 1,
      "pointerEvents": "auto",
      "output": "<p class=\"outset-left\">\n    Text\n</p>\n<figure>\n    <img src=\"/a.png\" width=\"240\" height=\"160\">\n</figure>"
    },
    "image-menu-tap-wrap": {
      "sample": "image-menu-after-text",
      "holdMs": 0,
      "chose": "wrap",
      "caretIn": null,
      "menuShown": true,
      "opacity": 1,
      "pointerEvents": "auto",
      "output": "<p>\n    Text\n</p>\n<figure>\n    <img src=\"/a.png\" width=\"240\" height=\"160\">\n</figure>",
      "pageErrors": [
        "_0x1c5eb4[_0x12f224(...)] is not a function"
      ]
    },
    "embed-size": {
      "sample": "embed-size",
      "output": "<p>\n    Text\n</p>\n<figure>\n    <iframe loading=\"lazy\" frameborder=\"0\" scrolling=\"no\" allowtransparency=\"true\" allowfullscreen=\"true\" allow=\"clipboard-write; encrypted-media; picture-in-picture; web-share\" src=\"https://www.youtube.com/embed/aqz-KE-bpKQ\" class=\"embed-content\"></iframe>\n</figure>"
    }
  }
};
