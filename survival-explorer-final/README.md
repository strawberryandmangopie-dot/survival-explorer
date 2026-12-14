# Survival Explorer: Lost Before Dark

A browser-based learning simulation inspired by Yosemite. Start with [index.html](index.html).

## Launch locally

Open `index.html` in a current desktop or mobile browser. Keep the `assets` folder and the JavaScript and CSS files beside it. You can also serve the project from its directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in the browser. No build, package install, account, or API credentials are needed. Sound is optional and starts muted.

## Static deployment

1. Upload `index.html`, the root `.js` and `.css` files, `assets/`, and `ASSET-LICENSES.json` together to your approved static HTTPS host. Preserve file names and folder structure.
2. Set `index.html` as the entry point. The project uses relative asset paths and needs no build step or backend.
3. Optionally set the HTTPS PeerSurvey URL in the `learning-feedback-survey` meta tag. Leave it empty to hide the link.
4. Open the hosted URL and exercise both download buttons before inviting learners. Keep Git metadata, backups, and participant exports outside the published directory.

## Evaluation

Use **Start Assessment Session** for the standardized Practice workflow. See [EVALUATION.md](EVALUATION.md) for the peer procedure, configurable survey, and proposed reading comparison. The game keeps session data in memory and exports JSON and a per-chapter summary CSV on request. An uncompleted assessment or transfer is recorded with a status and a null score where applicable. CSV leaves those score cells blank. A completed zero is exported as zero. Session duration stops when the Coastal Trail challenge is submitted or explicitly skipped. A new journey creates a new anonymous session ID.

The fictional map and action-based resource model support an educational simulation. Nine locations are playable across three sequential chapters. Trail maps and movement only connect locations in the active chapter. The paper sketch shows the fictional route network without tracking the player. Riverbank is reserved for later work. The camera pans across bounded still photographs.
