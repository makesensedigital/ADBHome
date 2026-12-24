# ADB | Broker de Seguros

The public website of **ADB | Broker de Seguros**, an insurance broker registered with the
Superintendencia de Seguros de la Nación under licence no. 1877. User-facing copy is Spanish
(Argentina); code, comments, commits and documentation are English.

## What the site does

It sends a visitor to one of two places:

- **The online quoter** (`config.quoter.url`) for car and motorcycle insurance. It is another
  application, in another repository; this site only links to it.
- **Messaging** for every other branch, and for anyone who prefers to talk to a person.

## Structure

No build and no server: the repository is the web root.

| File | What it is |
|---|---|
| [`index.html`](index.html) | The home page. Styles, the presence map and the theme switch are inline. |
| [`privacy.html`](privacy.html) · [`404.html`](404.html) | The privacy statement and the not-found page. |
| [`config.js`](config.js) | Every external identifier: messaging number and templates, quoter address, tag container, mailbox. |
| [`site.js`](site.js) | Builds each control's destination from `config.js`. The markup carries a key, never a number. |
| [`analytics.js`](analytics.js) | Loads the tag container from `config.js` and exposes the event API. |
| [`llms.txt`](llms.txt) · [`sitemap.xml`](sitemap.xml) · [`robots.txt`](robots.txt) | What crawlers and assistants read. |

The three scripts are loaded with `?v=<assetVersion>`. Bump `assetVersion` in `config.js` and
every `?v=` together whenever one of them changes.

## Rules and record

The rules are in [`AGENTS.md`](AGENTS.md). Three files hold what the code cannot tell you:
[`docs/adoption.md`](docs/adoption.md), [`docs/technical-debt.md`](docs/technical-debt.md) and
[`docs/open-definitions.md`](docs/open-definitions.md).

```sh
node scripts/check-config.mjs
node scripts/check-markup.mjs
node scripts/check-assets.mjs
node scripts/ratchet.mjs
```

The gate is red by design: it fails only on a finding that is new since adoption. See
[`CLAUDE.md`](CLAUDE.md).

## Publication

GitHub Pages serves the `main` branch from its root. **A push to `main` is the deploy** — there is
no staging and nothing can refuse it (open definition 5).
