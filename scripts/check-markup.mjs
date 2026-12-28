#!/usr/bin/env node
// Indexability and the mobile render rules — Handbook §26 (Static Conversion Sites). Node stdlib only.
//
//   node scripts/check-markup.mjs [--root .]
//
// WHY THESE ARE ONE CHECK
//
// They share a property: every one of them passes on a development machine and fails on a phone or
// in a crawler. None of them produces an error anybody sees. A page whose hero is measured in `vh`
// renders perfectly in a desktop browser; a conversion control that resolves to its own page looks
// like a working button.

import { reporter, read, walk } from "./lib.mjs";
import { relative, join } from "node:path";

const arg = (n, d) => {
  const i = process.argv.indexOf(n);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const ROOT = arg("--root", ".");
const r = reporter("check-markup");

const files = await walk(ROOT);
const html = files.filter((f) => f.endsWith(".html"));
const css = files.filter((f) => f.endsWith(".css"));

// ---------------------------------------------------------------- indexability
for (const file of html) {
  const rel = relative(ROOT, file).replace(/\\/g, "/");
  const text = await read(file);
  const indexable = !/<meta\s+name="robots"[^>]*content="[^"]*noindex/i.test(text);

  // One h1, and the outline never skips a level. It is what a screen reader announces and what an
  // extractor reads; a jump from h1 to h3 loses the relationship both depend on.
  const headings = [...text.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  const h1s = headings.filter((h) => h === 1).length;
  if (h1s !== 1) {
    r.fail(
      `${rel} — ${h1s} top-level headings`,
      "exactly one h1 per document; it is the page's subject and both a screen reader and an extractor treat it as such",
    );
  }
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] - headings[i - 1] > 1) {
      r.fail(
        `${rel} — heading order skips h${headings[i - 1]} → h${headings[i]}`,
        "never skip a level; style with CSS rather than by choosing a smaller tag",
      );
      break;
    }
  }

  if (indexable) {
    // A canonical is required on every indexable page. The social set is required only once the
    // page declares ANY of it: a privacy page with no card is a choice, and a page with a title
    // and no image is a broken card. Demanding the full set everywhere would be a check firing on
    // correct input, which teaches people to route around it (§20 — Toolchain, Code Quality and Dependency Management).
    const declaresSocial = /<meta\s+property="og:/i.test(text);
    const required = [["canonical", /<link\s+rel="canonical"\s+href="([^"]+)"/i]];
    if (declaresSocial) {
      required.push(
        ["og:image", /<meta\s+property="og:image"\s+content="([^"]+)"/i],
        ["og:url", /<meta\s+property="og:url"\s+content="([^"]+)"/i],
      );
    }

    for (const [what, re] of required) {
      const m = re.exec(text);
      if (!m) {
        r.fail(
          `${rel} — declares social metadata but has no ${what}`,
          `add ${what} as an absolute URL; a partial card is a broken card, and a scraper shows whatever is missing as nothing`,
        );
      } else if (!/^https?:\/\//i.test(m[1])) {
        r.fail(
          `${rel} — ${what} is relative: ${m[1]}`,
          "use the absolute URL built on config.canonicalOrigin; scrapers do not resolve relative values",
        );
      } else if (/\s/.test(m[1])) {
        r.fail(`${rel} — ${what} contains an unencoded space`, "percent-encode the URL, or rename the asset");
      }
    }

    // The text a visitor needs in order to convert must be SERVED. Generated in the browser it
    // costs deferred rendering for search and everything for generative retrieval, whose crawlers
    // largely do not execute script.
    // LOCAL DIVERGENCE FROM THE TEMPLATE - ADB, 2026-08-11, carried forward to v4.0.0 on
    // 2026-08-13. Reported upstream as friction; still not upstream at v4.0.0, so it is re-applied
    // rather than dropped. Note that v4's own change to this file is elsewhere - it taught the four
    // render rules below to read inline <style>, which is a different measurement from this one.
    //
    // Two corrections, both found by running this against a real page rather than by reading it.
    //
    // 1. `<body>` IS AN OPTIONAL TAG in HTML, and a document may omit it - which is valid, and
    //    which every browser and crawler handles by inserting the element itself. Upstream slices
    //    from `indexOf("<body")` without checking for -1, so on a document with no literal tag the
    //    slice becomes `text.slice(-1)`: one character, which strips to zero. The check then
    //    reported "only 0 characters of served text" about a page serving roughly forty thousand,
    //    and told the author to move copy into markup that already holds all of it. A check that
    //    fires on correct input teaches people to route around the gate (§20), and this one fires
    //    on the single most confident possible input.
    //
    // 2. `<style>` CONTENT IS NOT PROSE. Once the fallback measures the whole document, an inline
    //    stylesheet would be counted as served text and would pass the floor on its own - turning
    //    a real check into one that cannot fail. Scripts were already stripped for exactly this
    //    reason; styles were not, because the template keeps its CSS in a separate file.
    //
    // Neither changes the threshold or what the rule requires. Both make the number mean what the
    // message says it means.
    //
    // THE TRIGGER TO DROP THIS: an upstream release that handles the optional tag and strips
    // <style> here. At that point delete this block and take the template's file byte-for-byte.
    const bodyAt = text.indexOf("<body");
    const body = bodyAt === -1 ? text : text.slice(bodyAt);
    const withoutScripts = body
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "");
    const visible = withoutScripts
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (visible.length < 400) {
      r.fail(
        `${rel} — only ${visible.length} characters of served text outside script`,
        "move the conversion and discovery copy into the markup; with scripting off this page says almost nothing",
      );
    }
  }

  // A conversion control that resolves to the page it sits on. This is the shape a dead external
  // destination takes after somebody "fixes" it by pointing at the home page.
  const selfRefs = [...text.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi)].filter((m) => {
    const href = m[1];
    if (!/^https?:\/\//i.test(href)) return false;
    const canonical = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(text)?.[1];
    if (!canonical) return false;
    const norm = (u) => u.replace(/\/+$/, "").toLowerCase();
    return norm(href) === norm(canonical) && /data-analytics-event|class="[^"]*btn/.test(m[0]);
  });
  for (const m of selfRefs) {
    r.fail(
      `${rel} — a conversion control links to this page's own canonical URL`,
      "a destination that does not exist is not fixed by pointing at the home page: build the destination or remove the control",
    );
  }

  // Accessibility floors the automated pass would also catch, checked here because they are cheap
  // and because the message can name the section (§6c — Visual Consistency Rules).
  // The skip link specifically — matched on an anchor carrying the class, not on any link to
  // #main. A page whose logo links to #main has no skip link, and the looser test passed it.
  if (!/<a\b[^>]*class="[^"]*\bskip-link\b[^"]*"[^>]*href="#/.test(text)) {
    r.fail(
      `${rel} — no skip link`,
      "add an anchor with class=\"skip-link\" targeting the main landmark, as the first focusable element; without it a keyboard user tabs the whole navigation on every page",
      "§6c (Visual Consistency Rules)",
    );
  }
  for (const m of text.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)) {
    r.fail(`${rel} — an <img> has no alt attribute`, "add alt text, or alt=\"\" if the image is decorative", "§6c (Visual Consistency Rules)");
    break;
  }
  for (const m of text.matchAll(/<img\b(?![^>]*\bwidth=)[^>]*>/gi)) {
    r.fail(
      `${rel} — an <img> declares no intrinsic width/height`,
      "declare width and height so the image reserves its space and the page does not shift as it loads",
    );
    break;
  }
  for (const m of text.matchAll(/<button\b[^>]*aria-controls=[^>]*>/gi)) {
    if (!/aria-expanded=/.test(m[0])) {
      r.fail(`${rel} — a disclosure button has aria-controls but no aria-expanded`, "add aria-expanded and keep it in sync", "§6c (Visual Consistency Rules)");
    }
  }
}

// ---------------------------------------------------------------- the four render rules
// The four rules below are string matches over CSS, and they do not care where the CSS came from —
// so they have to read INLINE styles as well as stylesheets. A site whose CSS lives entirely in a
// <style> block is not an exotic case: it is close to the DEFAULT shape of the thing §26 (Static Conversion Sites) governs,
// because it is what one person building one page quickly produces. Reading only `.css` files there
// means three of the four rules run against an empty string and report nothing, and a check that
// silently covers nothing reads exactly like a check that passed — the §20 (Toolchain, Code Quality and Dependency Management) failure mode arriving
// from the quiet side. Found on the first real adoption: 660 lines of inline CSS, a
// `min-height: 100vh` on `body` that rule 1 exists to catch, and a green result.
const sources = [];
for (const file of css) {
  sources.push({ name: relative(ROOT, file).replace(/\\/g, "/"), css: await read(file) });
}
for (const file of html) {
  const rel = relative(ROOT, file).replace(/\\/g, "/");
  for (const m of (await read(file)).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    // Named as inline, so a finding points at the file somebody has to open rather than at a
    // stylesheet that does not exist.
    sources.push({ name: `${rel} (inline <style>)`, css: m[1] });
  }
}

const styles = sources.map((s) => s.css).join("\n");
const styleNames = sources.map((s) => s.name).join(", ") || "(no stylesheet)";

// 1 — viewport units that survive retracting browser chrome.
const badVh = [...styles.matchAll(/(?:min-height|height)\s*:\s*\d+vh\b/g)];
if (badVh.length) {
  r.fail(
    `${styleNames} — ${badVh.length} full-height rule(s) use vh`,
    "use dvh: with vh the browser chrome on a phone makes the section taller than the visible viewport, so the call to action is below the fold on first render",
  );
}

// 2 — the safe area, on anything fixed to the bottom edge.
const fixedBottom = [...styles.matchAll(/\{[^}]*position\s*:\s*fixed[^}]*\}/g)].filter((m) =>
  /bottom\s*:\s*0/.test(m[0]),
);
for (const block of fixedBottom) {
  if (!/safe-area-inset-bottom/.test(block[0])) {
    r.fail(
      `${styleNames} — an element fixed to the bottom edge does not respect the safe area`,
      "add env(safe-area-inset-bottom) to its bottom padding; this is where the conversion control lives and it otherwise sits under the device's gesture bar",
    );
    break;
  }
}

// 3 — form controls at 16px or larger.
const controlBlocks = [...styles.matchAll(/\{[^}]*font-size\s*:\s*([\d.]+)(px|rem)[^}]*\}/g)];
const inputRule = /(^|[,\s>])(input|textarea|select)\b/;
for (const m of controlBlocks) {
  const start = styles.lastIndexOf("}", m.index) + 1;
  const selector = styles.slice(start, m.index);
  if (!inputRule.test(selector)) continue;
  const px = m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
  if (px < 16) {
    r.fail(
      `${styleNames} — form controls are set to ${m[1]}${m[2]} (${px}px)`,
      "16px or larger: below it iOS zooms the page on focus and throws the visitor out of position in the middle of the form",
    );
  }
}

// 4 — interactive targets at 44px with spacing.
if (!/--tap-min|min-height:\s*44px/.test(styles)) {
  r.fail(
    `${styleNames} — no minimum interactive target size is declared`,
    "declare a 44px minimum for interactive elements and space adjacent targets apart",
  );
}

r.finish(`${html.length} documents, ${css.length} stylesheets`);
