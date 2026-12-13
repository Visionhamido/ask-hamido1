# Ask Hamido – lazy-loaded tools

## Files
- `index.html`: main website shell.
- `tools/`: individual tool HTML fragments, CSS and JavaScript.
- Keep your existing `knowledge.json` next to `index.html`.
- Keep your existing `firestore.rules` in Firebase; it is not part of this website package.

## GitHub repository layout
```text
(repository root)/
  index.html
  knowledge.json
  tools/
    library.html
    scale.html
    terms.html
    terms.css
    terms.js
    calc.html
    calc.css
    calc.js
    admin.html
    admin.js
    bubble.html
    bubble.css
    bubble.js
    aeroflow.html
    aeroflow.css
    aeroflow.js
    map.html
    map.css
    map.js
    designlab.html
    designlab.css
    designlab.js
```

## Important
Upload the entire `tools` folder without renaming files. Tools are fetched only on first open, then kept loaded during the current page session. Home, login, shared Firebase bootstrap and main navigation stay in `index.html`.

Test after deployment: open the home page and inspect Network → the tool HTML/CSS/JS should not be requested until that tool is opened.
