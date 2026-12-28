// The configuration module — Handbook §26.
//
// EVERY external identifier this site uses belongs here and nowhere else: the messaging number,
// the canonical domain, container ids, form ids, scheduling URLs, the contact mailbox, the asset
// version. `scripts/check-config.mjs` fails the gate on a literal for any of them found elsewhere.
//
// NOTHING HERE IS A SECRET. Everything in this file is delivered to the visitor's browser and is
// readable there. These are PUBLIC IDENTIFIERS, protected at the provider — restricted by origin
// or domain in each provider's own console. An identifier that cannot be restricted that way does
// not belong in a static site at all (§26; §4 is sharpened here, not relaxed).
//
// ---------------------------------------------------------------------------------------------
// STATUS: WIRED, 2026-12-24. THIS FILE NOW DRIVES THE PAGE.
//
// From adoption (2026-08-11) until this date the module only DECLARED what the page did: the
// markup did not load it and carried every identifier as a literal, fourteen of them the same
// messaging number. Debt D1 said to wire all of them the next time a conversion control changed,
// and moving the primary conversion for auto and moto to the quoter was that change.
//
// What reads this file now:
//   analytics.js — loads the tag container from `tagContainerId` and exposes the event API.
//   site.js      — builds every messaging destination from `messagingNumber` + `messages`,
//                  every quoter destination from `quoter`, and the mailbox link.
//
// WHAT IS STILL A LITERAL, named so it is not mistaken for an oversight:
//   · the quoter URL, as the served `href` of each quoter control (debt D12 — it has to be in
//     the markup a crawler reads, and site.js overwrites it from here when scripting runs);
//   · the container id in each document's noscript fallback (allowed by check-config, by name);
//   · the business facts in the JSON-LD graph, the map list and llms.txt (debt D3, untouched).
// ---------------------------------------------------------------------------------------------

(function (root) {
  const CONFIG = {
    // -------------------------------------------------------------------- identity
    // The canonical origin, with protocol and no trailing slash.
    canonicalOrigin: "https://adbseguros.com.ar",

    // -------------------------------------------------------------------- contact
    // Messaging number in international format, digits only. One number serves the whole network;
    // the per-office links compose the office name into the message rather than dialling a
    // different number.
    messagingNumber: "5491128800820",

    // The canonical public mailbox. DECIDED 2026-08-12 by Juan Torresel, closing open definition
    // #3 — and note which domain it is on: the site is adbseguros.com.ar and this matches it. The
    // three per-office addresses in the presence map are on adbseguros.com, a different domain,
    // and that split is now a known discrepancy rather than an open question.
    //
    // This is the address a data-rights request goes to, so it is load-bearing rather than
    // decorative: privacy.html names it, and a statement nobody can act on is not a statement.
    contactMailbox: "info@adbseguros.com.ar",

    // The registered entity behind the brand. Named here because privacy.html has to identify the
    // data controller, and an identifier that appears on a published page belongs in the module.
    legalName: "ADB Broker Sociedad de Productores Asesores de Seguros S.A.",
    taxId: "30-71906098-2",

    // One template per conversion control. The key is the control's label, so the visible control,
    // the event it emits and the text it composes cannot drift apart. The composed text is the
    // ENTIRE context the business receives (§26).
    //
    // READ THE THREE MARKED `personal_data: true` TEMPLATES BEFORE EDITING ANY OF THEM. They ask a
    // stranger for a national identity number, a date of birth and payroll figures. They asked
    // for a smoking status too, until 2026-08-12 — see `vida`.
    // §26: the obligation to disclose what is collected does not change because the collection
    // moved into a chat. That obligation is met as of 2026-08-12 — privacy.html lists these
    // templates field by field and is linked from the footer (fix-now F1, closed). Adding a
    // field here without adding it there re-opens it.
    //
    // THERE IS NO `auto` TEMPLATE ANY MORE, removed 2026-12-24. It asked for a national identity
    // number and a vehicle registration over chat. Auto and moto are now quoted in the quoter,
    // which collects those fields in a system the business controls and under its own privacy
    // notice, so the site stopped soliciting them through messaging. A visitor who would rather
    // talk to a person about a car gets `generic`, which asks for nothing.
    //
    // THE KEY IS WHAT THE MARKUP CARRIES: `data-messaging="hogar"`. site.js reads the template
    // registered against it and builds the destination; the page holds no number and no text.
    messages: {
      generic: "Hola ADB, quiero cotizar un seguro. ¿Me asesoran?",
      // personal_data: true
      hogar:
        "Hola ADB, quiero cotizar mi Hogar. Te paso mis datos:\n- Nombre y apellido:\n- DNI:\n" +
        "- Direccion y codigo postal del inmueble:\n- Superficie aproximada:\n" +
        "- Tipo de vivienda (casa o departamento):\n- Uso (vivienda permanente o alquiler):",
      // personal_data: true. NO LONGER HEALTH-RELATED. This template asked "Sos fumador?"
      // until 2026-08-12; it was removed as the first half of fix-now F1. Preformatting a
      // health question is what made it OUR collection rather than something the producer
      // asks in the conversation, and it dragged the whole site into the strictest regime
      // for one field. Minimisation: a field exists only when the value cannot be inferred
      // from context and has a planned use.
      vida:
        "Hola ADB, quiero cotizar un Seguro de Vida. Te paso mis datos:\n- Nombre y apellido:\n" +
        "- CUIL:\n- Fecha de nacimiento:\n- Actividad laboral:\n- Email:",
      salud: "Hola ADB, quiero cotizar un seguro de Salud. ¿Me asesoran?",
      comercio: "Hola ADB, quiero cotizar un seguro de Comercio. ¿Me asesoran?",
      empresa: "Hola ADB, quiero cotizar seguros para mi Empresa o Pyme. ¿Me asesoran?",
      agro: "Hola ADB, quiero cotizar un seguro Agro. ¿Me asesoran?",
      // personal_data: true
      art:
        "Hola ADB, quiero cotizar ART para mi empresa. Te paso mis datos:\n- Razon social:\n" +
        "- CUIT:\n- Actividad principal:\n- Cantidad de empleados:\n" +
        "- Masa salarial aproximada mensual:\n- Direccion del establecimiento:",
      // Composed at runtime with the office name appended.
      oficina: "Hola ADB, quiero comunicarme con la oficina de {office}. ¿Me asesoran?",
    },

    // -------------------------------------------------------------------- the quoter
    // DECIDED 2026-12-23 by Juan Torresel ("D1 - A"): the primary conversion for auto and moto is
    // the online quoter; messaging stays for the other seven lines and for anyone who prefers a
    // person. This closed open definition #7 by its first remedy — the destination was built.
    //
    // THE QUOTER IS NOT THIS REPOSITORY. It is a separate application on a subdomain of the same
    // registrable domain, maintained by another team, with its own terms and its own privacy
    // notice. This site links to it; it does not embed it, copy its form, or receive anything
    // back from it. That is also why the scope test still holds: no backend here, no session.
    //
    // `url` HAS NO TRAILING SLASH, deliberately: the slashed form answers with a redirect.
    //
    // `campaign` IS WHAT THE QUOTER TEAM ASKED FOR (issue #4 of this repository). Their own
    // server-side funnel board reads these three tags, so a quote request can be attributed to
    // this site without any third-party tag inside the quoter. site.js adds `utm_content` with
    // the control's key, which says WHICH control; it carries nothing about the visitor.
    quoter: {
      url: "https://clientes.adbseguros.com.ar/cotizar",
      campaign: { utm_source: "home", utm_medium: "web", utm_campaign: "cotizador" },
      privacyUrl: "https://clientes.adbseguros.com.ar/cotizar/privacidad",
      termsUrl: "https://clientes.adbseguros.com.ar/cotizar/terminos",
      // Where a person asks for the data they left IN THE QUOTER to be deleted (issue #15). It does
      // not reach WhatsApp, the offices or a policy, so no link to it may promise more than that.
      deletionUrl: "https://clientes.adbseguros.com.ar/cotizar/mis-datos",
    },

    // -------------------------------------------------------------------- measurement
    // DECIDED 2026-08-13 by Juan Torresel. From 2026-07-20 until that date this site was published
    // with no measurement of any kind, and those three and a half weeks have no data and never
    // will — measurement is the one artifact in this standard that cannot be reconstructed
    // backwards. What this closes is that the gap stops growing, not the gap.
    //
    // A CONTAINER, WHICH IS WHAT THIS FIELD WAS ALWAYS FOR. Everything is dispatched from it:
    // Google Analytics 4 and Microsoft Clarity have no snippet of their own in the markup.
    //
    // THE COST, STATED RATHER THAN DISCOVERED LATER: a container is a surface this repository's
    // gate cannot see. A tag added in the Tag Manager UI reaches every visitor with no commit, no
    // diff, no review and no gate run — the one thing on this domain that executes without passing
    // through a pull request. Whoever holds container access holds publish rights here. That is
    // debt D10, and it is the price of the convenience rather than an argument against it.
    tagContainerId: "GTM-M67M4S9B",

    // A CONTAINER IS NOT A MEASUREMENT. The container delivers events; something else has to
    // receive them, and nothing in this repository can see whether anything does. A container
    // wired to no destination passes every check here and records nothing — the exact failure the
    // launch condition exists to prevent, arriving by the one path a check cannot watch.
    //
    // So name the destination, and set `eventsObserved` only once an event has been SEEN arriving
    // there in that tool's live view. It is the same kind of attestation as
    // `receiver.originRestricted` below: a fact somebody checked, recorded where the gate can read
    // it (§26).
    //
    // RECORDED 2026-12-28. The published container (version 3) names this property, and the two
    // events in `analytics.events` were watched LEAVING the live site with their label and office,
    // and not leaving from localhost. Read from the public container and a browser, not mirrored
    // from a brief. Property 549788043.
    //
    // `eventsObserved` STAYS FALSE, and that is not an oversight: leaving is not arriving. Nobody
    // has looked at the property's live view, and the owner closed the matter without doing so
    // ("cierra esto sin confirmar", 2026-12-28). Set it once somebody has seen one arrive.
    measurementDestination: "G-BCLCT06GR7",
    eventsObserved: false,

    // -------------------------------------------------------------------- discoverability
    // INDEXABLE IS NOT INDEXED. Everything the gate checks is here — one h1, ordered headings,
    // conversion text in the served markup — and none of it says the site was ever found. That
    // evidence lives in a verified search property, which is also the only place a page that was
    // published and then deleted can be requested out of the index.
    //
    // `indexed: true` requires the property to exist BEFORE publication. Coverage history starts at
    // verification and, like measurement, cannot be reconstructed backwards.
    //
    // `indexed: false` is a legitimate answer — a page reached only from a paid link or a printed
    // code. It is a DECISION with an owner and a reason, and `build-derived.mjs` writes it into
    // robots.txt rather than leaving it here as a comment: an unregistered site and a deliberately
    // unlisted one are indistinguishable from inside this repository, which is the whole reason
    // this block exists (§26).
    //
    // WHY `indexed` IS true. It is not a guess: the served robots.txt invites crawling, sitemap.xml
    // is generated and published, and the commit history carries deliberate SEO and AI-discovery
    // work. The intent to be found is already declared in the files a crawler reads.
    //
    // The other fields are a different kind of claim — they assert that a verified property EXISTS
    // and that a sitemap was SUBMITTED in it, which are facts about a Google account this
    // repository cannot see. Reported by the owner on 2026-12-28. Note what `indexed: false` would cost
    // if it were used as a placeholder: `build-derived.mjs` writes `Disallow: /` into robots.txt,
    // which would de-index a site that has been in production since 2026-07-20. A guess in this
    // field is not a smaller error than a guess anywhere else on this page.
    discoverability: {
      indexed: true,
      reason:
        "Organic search and AI-assisted discovery are the intended channels — the site publishes a " +
        "sitemap, invites crawling in robots.txt and ships a machine-readable summary in llms.txt. " +
        "This states the intent that those files already declare; it does not assert that the site " +
        "is in fact indexed, which is what the verified property below is for.",
      searchProperty: "https://adbseguros.com.ar/ (URL prefix)",
      verifiedBy: "DNS record at the domain name provider; held by the owner's Google account",
      owner: "Juan Torresel",
      // True once the sitemap has been submitted in that property — the submission, not the file
      // being generated. Verifying the property is a domain operation, so it is a human's to do
      // (§22); what belongs here is the record that it was done.
      sitemapSubmitted: true,
    },

    // -------------------------------------------------------------------- analytics
    // THE OWNERSHIP BOUNDARY, which is the load-bearing part of this block.
    //
    // THIS REPOSITORY OWNS two things: the container snippet in the three documents, and the
    // privacy statement that tells visitors what the container does. ANOTHER TEAM OWNS the
    // container configuration — which tags exist, what they fire on, and every downstream
    // identifier.
    //
    // SO THE DOWNSTREAM IDENTIFIERS ARE DELIBERATELY NOT RECORDED HERE. A value copied out of a
    // system this repository cannot read is a value that goes stale in silence and then gets
    // believed, and no check on either side would catch the drift. An earlier version of this
    // block carried the GA4 and Clarity ids; they were removed on purpose, and their absence is
    // the statement.
    //
    // WHAT THIS BLOCK HOLDS INSTEAD — and the inversion is the point. It does not describe the
    // container. It records WHAT THE PUBLISHED PRIVACY STATEMENT COMMITS TO, which is a
    // CONSTRAINT the container must stay inside. Read in that direction the block cannot go
    // stale when the container changes: it becomes the thing the change has to be checked
    // against.
    //
    // THE COUPLING THAT CANNOT BE REMOVED, stated rather than wished away. This repository can be
    // independent of the container's configuration. It CANNOT be independent of what the
    // container collects, because privacy.html is published from here and describes exactly that.
    // The day a tag lands that exceeds the commitments below, this site's legal document is false
    // and nothing here will report it. That is debt D10 and open definition #13.
    analytics: {
      vendor: "Google Tag Manager",
      configuredBy: "another team — not this repository",

      // What privacy.html §2 and §5 tell visitors, as of 2026-08-13. Changing any line here means
      // changing that document in the same commit, and the reverse: a container change that
      // breaks one of these is not a configuration change, it is a change to a published legal
      // statement.
      publishedCommitments: {
        productAnalytics: true,       // §2 — GA4
        sessionRecording: true,       // §2 — Clarity replays the screen and builds heatmaps
        firstPartyCookies: true,      // §2 — named there: _ga, _clck, _clsk
        thirdPartyCookies: true,      // §2 — set by Clarity on clarity.ms and bing.com, named there
        vendorOwnUse: ["Microsoft"],  // §2 and §5 — an independent controller under the Clarity
                                      // terms §4.4(c): it may profile users for advertising.
        advertisingOrRemarketing: false, // §2 — BY ADB. What Microsoft does is the line above.
                                         // GOOGLE SIGNALS COUNTS. Enabling it makes §2 false.
        crossSiteAudienceSharing: false,
        collectsFormInput: false,     // §2 leans on this: the site presents no form at all, so a
                                      // recording cannot capture anything a visitor typed.
      },

      // WHAT THIS SITE CANNOT MEASURE, stated rather than left implied: every conversion ends off
      // this document — in the quoter, or in WhatsApp. The site observes THE DEPARTURE and
      // nothing after it. Both are INTENTS and neither is a primary conversion: nobody can tell
      // from here whether a quote was requested or an enquiry answered.
      //
      // WHAT CHANGED 2026-12-24, and it is the half that matters: the outcome is now observable
      // SOMEWHERE. A quote request is recorded by the quoter's own server-side funnel board,
      // attributed through `quoter.campaign`. That is where the primary conversion is read — not
      // in this site's analytics, which still sees a click and nothing else.
      conversionsAreObservable: false,

      // THE MEASUREMENT CONTRACT — written before the code that emits it (§26), and deliberately
      // two rows long. Every property is here because the stated question depends on it.
      //
      // Until this date the site emitted no event of its own: closed definition #1 said an
      // explicit taxonomy would start to earn its keep "when the WhatsApp handoff is replaced by
      // anything completing on this domain". The quoter is that.
      //
      // DELIVERED IS NOT RECORDED. analytics.js pushes these to the data layer. Whether anything
      // receives them is decided in the tag container, which another team configures — until a
      // trigger exists there, they are pushed and recorded nowhere. Open definition #14.
      events: {
        quote_start_intent: {
          type: "intent",
          properties: ["event_label"],
          answers: "Which control sends people to the quoter?",
        },
        messaging_intent: {
          type: "intent",
          properties: ["event_label", "office"],
          answers: "Which control, and which office, sends people to messaging?",
        },
      },
    },

    // -------------------------------------------------------------------- consent
    // §26 requires the jurisdiction, the owner, the date and — the load-bearing half — THE
    // CONDITION THAT WOULD CHANGE THE ANSWER, because whoever revisits this will not have the
    // context.
    //
    // `mode: "notice-only"` describes what the page implements today: no banner, no choice
    // offered. It is a description, not yet a decision — nobody has taken one, which is why the
    // owner and the date are open. Open definition #2.
    //
    // ARCHITECTURAL LIMITATION, stated rather than mitigated: a static site CANNOT produce
    // auditable proof of consent. The record would live in the visitor's browser, and that is
    // state, not evidence. Where proof is required, an external receiver is needed (§26).
    consent: {
      mode: "notice-only",
      jurisdiction: "Argentina",
      decidedBy: "Juan Torresel",
      decidedOn: "2026-08-13",
      // WHAT WAS DECIDED, precisely: Google Analytics 4 and Microsoft Clarity through a tag
      // container, WITH session recording and heatmaps, WITH first-party cookies, and WITHOUT a
      // banner. The policy states what is collected and who receives it; no prior choice is offered.
      //
      // THIS REVERSES A DECISION TAKEN THE SAME DAY, and the reversal is the record rather than an
      // embarrassment. The earlier decision was analytics without session recording, on the reasoning
      // that privacy.html could not carry a recorded session. The answer was not to keep the tag out
      // but to make the document true first: §2 was rewritten to declare the recording, the heatmaps
      // and the cookies BEFORE the container was allowed to load. That ordering is the whole of it.
      //
      // WHAT CHANGED MATERIALLY, and it is more than the earlier decision contemplated: this site
      // now sets FIRST-PARTY COOKIES, which it never did before, and a third party REPLAYS THE
      // SCREEN of a visitor to a licensed insurance broker. Both are larger than product analytics.
      //
      // WHAT THIS LINE IS NOT: a legal opinion. Whether notice-without-consent is adequate for
      // cookies and session recording under Ley 25.326 belongs to the person named above, not to
      // the gate and not to whoever wrote the code. It is RECORDED, not validated, and the case for
      // confirming it with counsel is stronger than it was this morning: the controller is
      // SSN-licensed, the policy names the AAIP as supervisory body, and session recording is the
      // processing most likely to be read as requiring a choice rather than a notice.
      //
      // ARCHITECTURAL LIMITATION, unchanged and now expensive: this site CANNOT produce auditable
      // proof of consent. The day a choice is offered, it needs an external receiver.
      // REAFFIRMED 2026-12-26 by Juan Torresel ("d9 - A"), knowing what the first decision did not:
      // Clarity also sets third-party cookies, Microsoft is an independent controller that may
      // profile users for advertising, and the Clarity terms bar its use "in connection with content
      // which may contain sensitive user materials, such as [...] financial services". privacy.html
      // now states the first two. The third, and whether notice is enough under Ley 25.326, went to
      // counsel, who approved, as reported by the owner on 2026-12-26. No written opinion is held here.
      revisitWhen:
        "the Clarity terms change, the Google Analytics data-sharing setting \"Google products & " +
        "services\" is switched on (off as of 2026-12-26, as reported by the owner; on, it makes " +
        "Google a controller and §5 false), any advertising, remarketing or audience-sharing tag is added to the container — " +
        "Google Signals counts — a conversion control begins collecting health or other " +
        "special-category data through a form rather than through messaging, Clarity masking is " +
        "loosened below its default, or ADB advertises into a jurisdiction requiring prior consent",
      // Shipped 2026-08-12, closing fix-now F1. §26 requires a privacy statement in every case,
      // regardless of what was decided about tracking, and it was required here twice over
      // because the messaging templates above solicit personal data. It is linked from the
      // footer of index.html, which is the half of the rule that says REACHABLE.
      privacyUrl: "/privacy.html",
    },

    // -------------------------------------------------------------------- conversion receiver
    // `endpoint: null` is the correct answer here and not a gap: the site presents NO form, which
    // is exactly what §26 prescribes when nothing persists what a control collects. Every
    // conversion path is a handoff: to the quoter for auto and moto — a system the business
    // controls, which writes its own record — and to messaging for everything else.
    //
    // What is missing is the other half of the same rule — a named person who answers one. Open
    // definition #4.
    receiver: {
      endpoint: null,
      owner: "TBD — the person who answers an enquiry, by name",
      originRestricted: false,
    },

    // -------------------------------------------------------------------- third parties
    // Every origin this page is ALLOWED to contact on first render, before any interaction.
    //
    // ONE ENTRY, AND THE ABSENCE OF THE OTHER TWO IS DELIBERATE.
    //
    // googletagmanager.com is here because on 2026-08-13 somebody decided it should be: it serves
    // the container, the decision has a name and a date, and the privacy statement declares it.
    // That is what check-assets asks for — "add it to the allowlist if that is a deliberate
    // decision".
    //
    // unpkg.com and wms.ign.gob.ar are NOT here, and that is not an oversight. Nobody ever
    // decided the map library should come from a third-party CDN; it just ended up that way. The
    // TILE origin was decided (2026-12-25, Juan Torresel, "D7 - B"), but it is contacted from
    // script after load, where check-assets cannot see it, so listing it here would measure nothing.
    // Adding them so the gate reads clean would turn a finding into a silence, which is the move
    // that starts a gate lying. They stay visible and in the baseline until the owner chooses
    // between self-hosting the library and a click-to-load placeholder. Debt D4 — the measurement
    // decision does NOT close it.
    //
    // WHAT THIS LIST CANNOT SEE, and it is now most of the surface: google-analytics.com and
    // clarity.ms. The container injects them with createElement at runtime, and check-assets only
    // reads markup attributes. Only the noscript iframe below is visible to it. So this allowlist
    // covers ONE of the three Google/Microsoft origins this page actually contacts, and
    // privacy.html §5 is the only artifact that records all of them. Reported upstream as issue
    // #65 — filed the same day, about exactly this hole.
    allowedOriginsOnFirstRender: ["https://www.googletagmanager.com"],

    // -------------------------------------------------------------------- assets
    // No build means no content-addressed filenames, so cache invalidation is manual. This value
    // became load-bearing on 2026-12-24, when config.js, analytics.js and site.js started being
    // loaded by the three documents with `?v=`. BUMP IT, AND EVERY `?v=` WITH IT, ON ANY CHANGE
    // TO ONE OF THOSE THREE FILES — check-config fails when they disagree, and it is the only
    // thing between a returning visitor and a cached script running against new markup.
    // styles.css carries the same ?v= since 2026-12-26: bump on a change to it too.
    assetVersion: 8,

    // -------------------------------------------------------------------- where each control lives
    //
    // §26 requires that every control be placed at the edge, placed at the gate, or DECLARED
    // ABSENT, and says a control is never left implied. It gives the table and it gives the
    // reason — "a row left unread is a control that silently does not exist" — and then leaves
    // the declaration itself as prose, with no artifact and no check. That is the one Mandatory
    // rule in the section whose carrier is a chapter rather than a file, which is the thing §26
    // argues against everywhere else.
    //
    // So this is the table, answered. It is the only place on this site where "absent" is a
    // statement rather than a silence, and it is the reason open definition #6 could be closed
    // by deciding rather than by not noticing: §26 permits a host that puts controls out of
    // reach — "choose against capability, record the choice, and record what the choice puts out
    // of reach" — and this is that record.
    //
    // NOTHING CHECKS THIS BLOCK. Adding a check would trigger §26's rule that a check which has
    // never failed on purpose is not known to work, and the harness for that is recorded as
    // inapplicable here (docs/adoption.md, N4). Proposed upstream instead, where the check and
    // its fixtures belong.
    //
    // Each row: where the control lives, and — when it is absent — why, in terms of capability
    // rather than of intent. "We did not get to it" is not an answer this table accepts.
    // TWO ROWS THIS SITE ANSWERED THAT §26'S TABLE DOES NOT HAVE, kept verbatim below.
    //
    // Until v4.0.0 nothing read this block, so it could carry any row worth recording. v4 makes it
    // machine-readable and the table is CLOSED: `check-config.mjs` fails on a key that is not one
    // of its ten, on the reasoning that a misspelled key declares nothing while looking exactly
    // like a declaration. That is the right rule and it has a cost here — these two are not
    // misspellings, they are decisions this site took and verified, and one of them records a
    // DEFECT THAT IS STILL OPEN.
    //
    // They are therefore demoted to prose rather than deleted or folded into a neighbouring row.
    // Folding was considered and rejected: `transportSecurity` is "edge" and `securityHeaders` is
    // "absent", and merging a live control into an absent one is precisely the error this file
    // recorded correcting on 2026-08-12 — "lumping them together was hiding a live defect behind a
    // true statement". Nothing machine-readable is lost, because nothing read this block before.
    //
    // Reported upstream as friction. THE TRIGGER TO PROMOTE THEM BACK: a release whose table has
    // rows for transport security and canonical hostname.
    //
    // transportSecurity: {
    //   // Split out from securityHeaders on 2026-08-12, because lumping them together was hiding
    //   // a live defect behind a true statement. "The host serves no custom headers" is correct
    //   // and it made transport look equally out of reach. It was not: this host offers exactly
    //   // one transport control, it is a toggle, and it was off. It was turned on the same day.
    //   where: "edge",
    //   why:
    //     "HTTPS is enforced as of 2026-08-12 (fix-now F2, closed). Verified rather than assumed: " +
    //     "http answers 301 to https, on the root and on deep paths, preserving the path. " +
    //     "WHAT REMAINS ABSENT AND CANNOT BE FIXED HERE: no HSTS header, because this host sends " +
    //     "none and a static document cannot. So the FIRST request of a session can still be made " +
    //     "in plaintext and intercepted before the redirect answers. That residual belongs to the " +
    //     "hosting decision (closed open definition #6), not to a task list.",
    // },
    // canonicalHostname: {
    //   where: "absent",
    //   why:
    //     "www.adbseguros.com.ar is a CNAME to the apex, so it reaches this host with a name " +
    //     "the certificate does not cover and answers with a TLS error. Diagnosed 2026-08-12: the " +
    //     "host only provisions a certificate for www when that record is a CNAME to the pages " +
    //     "host itself, not to the apex. Note http://www DOES redirect correctly to the apex, so " +
    //     "this only bites over https — which is the direction browsers increasingly try FIRST, " +
    //     "so it gets worse rather than better. Fix-now F3, open. It is a DNS action and §26 puts " +
    //     "that on the ask-before-acting list: prepared and handed over, never done here.",
    // },

    controls: {
      retiredUrlRedirects: {
        where: "absent",
        why:
          "The host issues no redirect this repository can author. It issues exactly one of its " +
          "own — http to https, when enforced — and nothing else, so a retired URL cannot be " +
          "honoured. No predecessor URL is known to be retired, so nothing is broken by this " +
          "today; the capability is missing rather than unused. Closed open definition #6.",
      },
      formSubmissionReceiver: {
        where: "absent",
        why: "The site presents no form. §26 prescribes exactly this where nothing persists a submission.",
      },
      serverSideValidation: {
        where: "absent",
        why: "Nothing is submitted to us. There is no input to validate.",
      },
      rateLimiting: {
        where: "provider",
        why: "The messaging platform's. A static page cannot limit anything.",
      },
      runtimeSecrets: {
        where: "absent",
        why: "None exist. Every identifier here is public by construction and restricted at its provider.",
      },
      requestLogs: {
        where: "absent",
        why:
          "The host still exposes no access logs to us, and that has not changed. WHAT CHANGED " +
          "ON 2026-08-13: it is no longer true that there is no traffic record of any kind. " +
          "There is client-side telemetry — a tag container, open definition #1, closed — so the " +
          "record exists, lives at a third party rather than in a log we can read, and contains " +
          "only what the browser managed to send. A visitor with a blocker never appears. The " +
          "row stays 'absent' because it describes SERVER LOGS, which genuinely do not exist; " +
          "what was lost is the stronger sentence that used to accompany it.",
      },
      notFoundHandling: {
        where: "document",
        why: "404.html, shipped 2026-08-12. Declares noindex and stays out of the sitemap.",
      },
      securityHeaders: {
        where: "absent",
        why:
          "The host serves no custom response headers. No content security policy, no permissions " +
          "policy, and — the one with no in-document equivalent — no framing protection at all: " +
          "frame-ancestors is ignored in a meta element and X-Frame-Options is header-only. " +
          "Open definition #6, accepted with the consequence named.",
      },
      environmentSeparation: {
        where: "absent",
        why:
          "No per-change previews. The default branch is production, and the push is the deploy. " +
          "Open definition #5.",
      },
      credentialRotation: {
        where: "provider",
        why: "The messaging number is public from the moment it ships; rotation is a business decision, not a technical one.",
      },
    },
  };

  root.SITE_CONFIG = CONFIG;
})(typeof globalThis !== "undefined" ? globalThis : this);
