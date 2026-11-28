# Highlight Test - HTML

```html
<!DOCTYPE html>
<!-- comment -->
<!--
    multi-line
    comment
-->
<html lang="en" dir="ltr">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Highlight Test &mdash; HTML</title>
    <base href="/">
    <link rel="stylesheet" href="./style.css" crossorigin="anonymous" integrity="sha384-abc123">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="preload" as="font" href="/font.woff2" type="font/woff2" crossorigin>

    <style>
        /* embedded CSS */
        :root {
            --accent: #8caaee;
        }
        body > main .card:hover::after {
            content: "\201C";
            color: var(--accent, rgb(140 170 238 / 50%));
            margin: 0 auto !important;
        }
        @media (max-width: 600px) {
            .card { display: none; }
        }
    </style>

    <script type="importmap">
        { "imports": { "react": "https://esm.sh/react@19" } }
    </script>
    <script>
        // embedded JavaScript
        "use strict";
        const greet = (name) => `Hello, ${name}!`;
        document.addEventListener("DOMContentLoaded", () => {
            if (1 < 2 && 3 > 2) {
                console.log(greet("world"));
            }
        });
    </script>
    <script type="module" src="./main.js" defer async></script>
    <noscript><p>JavaScript is disabled</p></noscript>
</head>
<body class="dark theme--frappe" id="top" data-page-id="42" hidden>
    <header role="banner">
        <nav aria-label="Main navigation">
            <ul>
                <li><a href="#top" title='single quoted'>Home</a></li>
                <li><a href="https://example.com/?q=a&amp;b=c" target="_blank" rel="noopener noreferrer">External</a></li>
                <li><a href=unquoted-value>Unquoted</a></li>
                <li><a href="mailto:someone@example.com">Mail</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <h1>Heading 1</h1>
        <h2>Heading 2</h2>
        <h3>Heading 3</h3>
        <h4>Heading 4</h4>
        <h5>Heading 5</h5>
        <h6>Heading 6</h6>

        <p>
            Text with <strong>strong</strong>, <b>bold</b>, <em>emphasis</em>, <i>italic</i>,
            <u>underline</u>, <s>strike</s>, <del>deleted</del>, <ins>inserted</ins>,
            <mark>marked</mark>, <small>small</small>, <sub>sub</sub>, <sup>sup</sup>,
            <code>code</code>, <kbd>Ctrl</kbd>+<kbd>C</kbd>, <var>x</var>, <samp>output</samp>,
            <abbr title="HyperText Markup Language">HTML</abbr>, <q>quote</q>,
            <cite>citation</cite>, <dfn>definition</dfn>, <time datetime="2026-11-26">today</time>.
            <br>
            Entities: &lt; &gt; &amp; &quot; &apos; &nbsp; &copy; &#169; &#x1F600;
        </p>

        <blockquote cite="https://example.com">
            <p>Block quote</p>
        </blockquote>
        <pre>  preformatted
    text  </pre>
        <hr>

        <ol start="3" reversed>
            <li>Ordered</li>
        </ol>
        <dl>
            <dt>Term</dt>
            <dd>Description</dd>
        </dl>

        <figure>
            <picture>
                <source srcset="image.avif" type="image/avif">
                <img src="image.png" alt="An image" width="320" height="240" loading="lazy" decoding="async">
            </picture>
            <figcaption>Caption</figcaption>
        </figure>

        <video controls muted autoplay loop playsinline poster="poster.jpg">
            <source src="movie.webm" type="video/webm">
            <track kind="captions" src="captions.vtt" srclang="en" label="English" default>
            Your browser does not support video.
        </video>
        <audio controls src="audio.ogg"></audio>
        <iframe src="https://example.com" sandbox="allow-scripts" allow="fullscreen"></iframe>
        <canvas id="canvas" width="100" height="100"></canvas>

        <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none" />
            <use xlink:href="#icon" />
        </svg>
        <math>
            <mi>x</mi><mo>=</mo><mn>2</mn>
        </math>

        <table>
            <caption>Table</caption>
            <colgroup><col span="2"></colgroup>
            <thead>
                <tr><th scope="col">A</th><th scope="col">B</th></tr>
            </thead>
            <tbody>
                <tr><td colspan="2">Cell</td></tr>
            </tbody>
            <tfoot>
                <tr><td>Foot</td><td>Foot</td></tr>
            </tfoot>
        </table>

        <form action="/submit" method="post" enctype="multipart/form-data" novalidate>
            <fieldset>
                <legend>Form</legend>
                <label for="name">Name</label>
                <input id="name" name="name" type="text" placeholder="Name" required autofocus>
                <input type="email" name="email" autocomplete="email">
                <input type="number" min="0" max="10" step="0.5" value="1">
                <input type="checkbox" checked disabled>
                <input type="radio" name="r" value="a">
                <input type="range">
                <input type="file" accept="image/*" multiple>
                <select name="choice">
                    <optgroup label="Group">
                        <option value="1" selected>One</option>
                        <option value="2">Two</option>
                    </optgroup>
                </select>
                <textarea name="text" rows="4" cols="40"><b>not a tag</b> in textarea</textarea>
                <datalist id="list"><option value="x"></datalist>
                <output name="out">0</output>
                <progress value="70" max="100"></progress>
                <meter value="0.6"></meter>
                <button type="submit" onclick="console.log('inline handler'); return false;">Submit</button>
                <button type="reset" style="color: red; font-weight: bold;">Reset</button>
            </fieldset>
        </form>

        <details open>
            <summary>Details</summary>
            <p>Hidden content</p>
        </details>
        <dialog id="dialog">
            <form method="dialog"><button>Close</button></form>
        </dialog>

        <template id="row-template">
            <slot name="content">Fallback</slot>
        </template>
        <my-custom-element some-attr="value" contenteditable="true" tabindex="-1"></my-custom-element>

        <article>
            <section>
                <aside>Aside</aside>
                <address>Address</address>
            </section>
        </article>
    </main>

    <footer>
        <p>&copy; 2026 <span class="name">Name</span></p>
    </footer>
</body>
</html>
```
