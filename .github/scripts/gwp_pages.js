#!/usr/bin/env node
/*
  Glad We Prepared: build the search-friendly pages from the guide data.

  Reads GUIDES, SITS and HISTORY from prepared/app.js (the single place where
  guide words live) and writes plain HTML that search engines and AI tools can
  read without running JavaScript:

    prepared/guides/<slug>.html   one page per how-to guide
    prepared/guides/index.html    a list of every guide, by situation
    prepared/sitemap.xml          every page, for Google and Bing
    prepared/llms.txt             a plain-text map of the site for AI tools
    prepared/robots.txt           lets search and AI crawlers in

  Run it after changing any guide:  node .github/scripts/gwp_pages.js
  (A GitHub Action also runs it on every change to prepared/app.js.)

  INDEXABLE is true here on gladweprepared.com, so pages invite search engines in.
*/
'use strict';
const fs = require('fs');
const path = require('path');

const SITE = 'https://gladweprepared.com';
const INDEXABLE = true;
const CHECKED = 'December 2026';
const CHECKED_ISO = '2026-12-20';

// The site folder: prepared/ inside AssistantReady, or the repository root on gladweprepared.com.
const REPO = path.resolve(__dirname, '..', '..');
const ROOT = fs.existsSync(path.join(REPO, 'prepared', 'app.js')) ? path.join(REPO, 'prepared') : REPO;

// Short, readable web addresses for each guide. New guides without an entry
// get one made from their id.
const SLUGS = {
  car: 'charge-phone-laptop-from-car',
  generator: 'generator-well-pump-propane',
  freezer: 'fridge-freezer-food-safety-power-outage',
  water: 'make-water-safe-to-drink',
  heat: 'stay-warm-without-power',
  medical: 'medical-needs-power-outage',
  cook: 'cook-without-power',
  flood: 'flooded-basement-safety',
  evacuate: 'evacuate-with-family-and-pets',
  tornado: 'tornado-warning-where-to-shelter',
  quake: 'earthquake-what-to-do',
  cash: 'cards-and-atms-not-working',
  bankhack: 'protect-bank-accounts-from-hackers',
  contact: 'stay-in-touch-when-phones-are-down',
  cool: 'stay-cool-without-air-conditioning',
  smoke: 'wildfire-smoke-protect-your-lungs',
  freeze: 'freeze-your-credit-all-3-bureaus',
  idtheft: 'identity-stolen-what-to-do',
  scammed: 'money-stolen-online-what-to-do',
  locked: 'locked-out-of-email-or-social-media',
  travel: 'disaster-while-traveling',
  wikipedia: 'keep-wikipedia-offline',
  cell: 'cell-phone-service-down',
  pharmacy: 'cyberattack-pharmacy-doctor-hospital',
  appsdown: 'apps-websites-cloud-services-down',
  backup: 'back-up-files-ransomware'
};

function loadData() {
  const src = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const start = src.indexOf('const SITS');
  const end = src.indexOf('class Component');
  if (start < 0 || end < 0) throw new Error('Could not find the guide data in app.js');
  const code = src.slice(start, end) + '\n;return { SITS, HISTORY, GUIDES };';
  const data = new Function(code)();
  // Common questions per guide live in faqs.js (GUIDE_FAQS), shared with the planner.
  const fp = path.join(ROOT, 'faqs.js');
  data.FAQS = fs.existsSync(fp) ? new Function(fs.readFileSync(fp, 'utf8') + '\n;return GUIDE_FAQS;')() : {};
  // Quick answers (answers.js): one searched question per page, linked to its guide.
  const qp = path.join(ROOT, 'answers.js');
  data.ANSWERS = fs.existsSync(qp) ? new Function(fs.readFileSync(qp, 'utf8') + '\n;return QUICK_ANSWERS;')() : [];
  // Prepare levels (const L = [...] inside the planner's render code).
  const ls = src.indexOf('const L = [');
  const le = ls < 0 ? -1 : src.indexOf('\n    ];', ls);
  data.LEVELS = ls < 0 || le < 0 ? [] : new Function(src.slice(ls, le + 7) + '\n;return L;')();
  return data;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = (g) => SLUGS[g.id] || g.id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const robots = INDEXABLE ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex, nofollow';
const json = (o) => JSON.stringify(o, null, 1).replace(/</g, '\\u003c');

// The "you are here" trail under the header: [[name, link], ..., [this page]].
const crumbBar = (trail) => `<nav class="gwp-crumbs" aria-label="You are here"><ol>${trail.map(([name, href]) =>
  href ? `<li><a href="${href}">${esc(name)}</a></li>` : `<li><span aria-current="page">${esc(name)}</span></li>`).join('')}</ol></nav>`;

function head({ title, desc, canonical, depth, type, ld, crumbs }) {
  const up = depth ? '../' : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- Built by .github/scripts/gwp_pages.js from prepared/app.js. Edit the guide there, not here. -->
  <meta name="robots" content="${robots}">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${type || 'website'}">
  <meta property="og:site_name" content="Glad We Prepared">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://gladweprepared.com/share.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Glad We Prepared: Someday you'll be glad you prepared. Guides for cyberattacks, scams, bank, phone, internet and power outages.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://gladweprepared.com/share.png">
  <meta name="theme-color" content="#ffffff">
  <link rel="icon" href="${up}icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${up}prepared.css?v=9">
  <link rel="stylesheet" href="${up}ai.css?v=2">
  <link rel="stylesheet" href="${up}guides.css?v=2">
  <script type="application/ld+json">${json(ld)}</script>
  <!-- Anonymous visit counter (GoatCounter, no cookies). The site name is added so all sites can share one account. -->
  <script>window.goatcounter = { path: function () { return location.host.replace(/^www\\./, '') + location.pathname; } };</script>
  <script data-goatcounter="https://myassistantready.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</head>
<body>
<header class="ai-header">
  <div class="ai-wrap ai-header-row">
    <a class="ai-brand" href="${up}index.html"><span class="ai-logo">★</span><span>Glad We <span class="ai-grad">Prepared</span></span></a>
    <a class="ai-back" href="${up}guides/index.html">All step-by-step how-tos</a>
  </div>
</header>
${crumbBar([['Home', up + 'index.html'], ...crumbs])}
`;
}

function foot(depth) {
  const up = depth ? '../' : '';
  return `<footer class="ai-wrap ai-footer gd-foot">
  <nav aria-label="Site"><a href="${up}index.html">Home</a> · <a href="${up}guides/index.html">Step-by-step how-tos</a> · <a href="${up}answers/index.html">Quick answers</a> · <a href="${up}checklists/index.html">Printable checklists</a> · <a href="${up}ai.html">AI or not AI</a> · <a href="${up}news.html">AI news</a> · <a href="${up}about.html">About</a> · <a href="${up}privacy.html">Privacy</a></nav>
  <p>General safety information, not professional advice. In an emergency, call 911. Small steps. Less worry.</p>
  <p>We never collect or sell your personal data.</p>
</footer>
<script>
(function () {
  var b = document.getElementById('gd-copy'); if (!b) return;
  b.addEventListener('click', function () {
    var u = b.getAttribute('data-url');
    var done = function () { b.textContent = 'Link copied'; };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, function () { prompt('Copy this link:', u); });
    else prompt('Copy this link:', u);
  });
  var p = document.getElementById('gd-print'); if (p) p.addEventListener('click', function () { window.print(); });
})();
</script>
<a class="gwp-kit-fab" href="${up}kit.html"><span aria-hidden="true">★</span> Complete Prep Kit</a>
</body>
</html>
`;
}

const linkFor = (url, bySlug) => {
  const m = /^#guide-([a-z]+)$/.exec(url);
  return m && bySlug[m[1]] ? bySlug[m[1]] + '.html' : url;
};

function guidePage(g, data, bySlug) {
  const slug = slugOf(g);
  const url = `${SITE}/guides/${slug}.html`;
  const sits = g.sits.map((s) => (data.SITS.find((x) => x[0] === s) || [s, s])[1]);
  const fact = data.HISTORY[g.fact];
  const shareText = `This short guide could help us: "${g.title}." ${url}`;
  const faq = (data.FAQS && data.FAQS[g.id]) || [];
  const steps = g.now.map((t, i) => ({ '@type': 'HowToStep', position: i + 1, name: t.split(/(?<=\.)\s/)[0], text: t }));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#article', headline: g.title, description: g.summary, url, inLanguage: 'en-US',
      dateModified: CHECKED_ISO, isAccessibleForFree: true, about: sits,
      publisher: { '@type': 'Organization', name: 'Glad We Prepared', url: SITE + '/' },
      citation: g.sources.filter((s) => /^https?:/.test(s[1])).map((s) => ({ '@type': 'CreativeWork', name: s[0], url: s[1] })) },
    ...(faq.length ? [{ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []),
    { '@type': 'HowTo', name: g.title, description: g.summary, totalTime: 'PT' + (parseInt(g.time, 10) || 3) + 'M', step: steps },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Glad We Prepared', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Step-by-step how-tos', item: SITE + '/guides/' },
      { '@type': 'ListItem', position: 3, name: g.title, item: url }] }
  ] };

  const list = (items) => items.map((t) => `<li>${esc(t)}</li>`).join('\n      ');
  return head({ crumbs: [['Step-by-step how-tos', 'index.html'], [g.title]], title: `${g.title} | Glad We Prepared`, desc: g.summary, canonical: url, depth: 1, type: 'article', ld }) + `<main class="ai-wrap gd-main">
  <article>
    <p class="ai-kicker">Step-by-step how-to · ${esc(g.time)}</p>
    <h1 class="gd-title">${esc(g.title)}</h1>
    <p class="ai-lead gd-lead">${esc(g.summary)}</p>
    <p class="gd-sits">${sits.map((s) => `<span>${esc(s)}</span>`).join(' ')}</p>
    <section class="gd-now" aria-labelledby="now">
      <h2 id="now">Do this now</h2>
      <ol>
      ${list(g.now)}
      </ol>
    </section>
${g.sections.map((s, i) => `    <section class="ai-card" aria-labelledby="s${i}">
      <h2 id="s${i}">${esc(s.h)}</h2>
      <ul>
      ${list(s.items)}
      </ul>
    </section>`).join('\n')}
    <section class="gd-warn" aria-labelledby="safe">
      <h2 id="safe">Stay safe</h2>
      <ul>
      ${list(g.warn)}
      </ul>
    </section>
${fact ? `    <aside class="ai-card gd-fact" aria-label="This happened before">
      <p class="ai-kicker">This happened before · ${esc(fact.yr)}</p>
      <h2>${esc(fact.h)}</h2>
      <p>${esc(fact.t)}</p>
      <p class="ai-small">Source: <a href="${esc(fact.url)}">${esc(fact.src)}</a></p>
    </aside>` : ''}
${faq.length ? `    <section class="ai-card gd-faq" aria-labelledby="faq">
      <h2 id="faq">Common questions</h2>
${faq.map(([q, a]) => `      <h3>${esc(q)}</h3>
      <p>${esc(a)}</p>`).join('\n')}
    </section>
` : ''}${data.ANSWERS.some((qa) => qa.guide === g.id) ? `    <p class="ai-small">Quick answer: ${data.ANSWERS.filter((qa) => qa.guide === g.id).map((qa) => `<a href="../answers/${qa.slug}.html">${esc(qa.q)}</a>`).join(' · ')}</p>
` : ''}    <section class="ai-card" aria-labelledby="src">
      <h2 id="src">Sources</h2>
      <ul>
      ${g.sources.map((s) => `<li><a href="${esc(linkFor(s[1], bySlug))}">${esc(s[0])}</a></li>`).join('\n      ')}
      </ul>
      <p class="ai-small">Facts checked ${CHECKED}.</p>
    </section>
    <section class="ai-card gd-share" aria-labelledby="share">
      <h2 id="share">Share this guide with family</h2>
      <p>
        <a class="ai-btn" href="sms:?&amp;body=${encodeURIComponent(shareText)}">Text message</a>
        <a class="ai-btn ai-btn-o" href="mailto:?subject=${encodeURIComponent(g.title)}&amp;body=${encodeURIComponent(shareText)}">Email</a>
        <button type="button" class="ai-btn ai-btn-o" id="gd-copy" data-url="${url}">Copy link</button>
        <button type="button" class="ai-btn ai-btn-o" id="gd-print">Print</button>
      </p>
      <p class="ai-small"><a href="../index.html#guide-${esc(g.id)}">Open this guide in the full Glad We Prepared planner</a></p>
    </section>
  </article>
</main>
` + foot(1);
}

function guideIndex(data, bySlug) {
  const url = `${SITE}/guides/`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'How-to guides for cyberattacks, tech outages, power outages and storms', url,
    hasPart: data.GUIDES.map((g) => ({ '@type': 'Article', headline: g.title, url: `${SITE}/guides/${slugOf(g)}.html` })) };
  const groups = data.SITS.filter((s) => s[0] !== 'all').map((s) => [s[1], data.GUIDES.filter((g) => g.sits.includes(s[0]))]).filter((x) => x[1].length);
  return head({ crumbs: [['Step-by-step how-tos']], title: 'How-to guides for cyberattacks, outages and storms | Glad We Prepared', desc: `${data.GUIDES.length} short, sourced guides: what to do first, then step by step. Cyberattacks, card, phone and internet outages, scams, power outages, storms and more.`, canonical: url, depth: 1, ld }) + `<main class="ai-wrap gd-main">
  <h1 class="gd-title">Step-by-step how-tos: for cyber or natural disasters</h1>
  <p class="ai-lead gd-lead">Each guide starts with what to do right now, then the steps, with sources from the CDC, FEMA, Ready.gov and other official agencies.</p>
  <section class="ai-card">
    <h2>All ${data.GUIDES.length} guides</h2>
    <ul class="gd-list">
    ${data.GUIDES.map((g) => `<li><a href="${slugOf(g)}.html">${esc(g.title)}</a><br><span class="ai-small">${esc(g.summary)}</span></li>`).join('\n    ')}
    </ul>
  </section>
${groups.map(([name, gs]) => `  <section class="ai-card">
    <h2>${esc(name)}</h2>
    <ul>
    ${gs.map((g) => `<li><a href="${slugOf(g)}.html">${esc(g.title)}</a></li>`).join('\n    ')}
    </ul>
  </section>`).join('\n')}
</main>
` + foot(1);
}

// ---------- Quick answers ----------
function answerPage(qa, data, bySlug) {
  const g = data.GUIDES.find((x) => x.id === qa.guide);
  const url = `${SITE}/answers/${qa.slug}.html`;
  const gUrl = `${SITE}/guides/${bySlug[g.id]}.html`;
  const srcs = g.sources.filter((s) => /^https?:/.test(s[1]));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'FAQPage', '@id': url + '#faq', url, inLanguage: 'en-US', dateModified: CHECKED_ISO,
      isPartOf: { '@type': 'WebSite', name: 'Glad We Prepared', url: SITE + '/' },
      mainEntity: [{ '@type': 'Question', name: qa.q, acceptedAnswer: { '@type': 'Answer', text: qa.a + ' ' + qa.points.join(' '), url } }],
      citation: srcs.map((s) => ({ '@type': 'CreativeWork', name: s[0], url: s[1] })),
      relatedLink: gUrl },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Glad We Prepared', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Quick answers', item: SITE + '/answers/' },
      { '@type': 'ListItem', position: 3, name: qa.q, item: url }] }
  ] };
  const more = data.ANSWERS.filter((x) => x.slug !== qa.slug && x.guide !== qa.guide);
  const pick = [];
  for (let i = 0; pick.length < 3 && i < more.length; i++) pick.push(more[(data.ANSWERS.indexOf(qa) * 7 + i * 5) % more.length]);
  const related = [...new Set(pick)];
  return head({ crumbs: [['Quick answers', 'index.html'], [qa.q]], title: `${qa.q} | Glad We Prepared`, desc: qa.a.length > 155 ? qa.a.slice(0, qa.a.lastIndexOf(' ', 152)) + '...' : qa.a, canonical: url, depth: 1, type: 'article', ld }) + `<main class="ai-wrap gd-main">
  <article>
    <p class="ai-kicker">Quick answer</p>
    <h1 class="gd-title qa-title">${esc(qa.q)}</h1>
    <section class="gd-now qa-answer" aria-label="Short answer">
      <p>${esc(qa.a)}</p>
    </section>
    <section class="ai-card" aria-labelledby="what">
      <h2 id="what">What to do</h2>
      <ul>
      ${qa.points.map((t) => `<li>${esc(t)}</li>`).join('\n      ')}
      </ul>
    </section>
    <section class="ai-card qa-guide" aria-labelledby="full">
      <h2 id="full">The full step-by-step guide</h2>
      <p><a class="ai-btn" href="../guides/${bySlug[g.id]}.html">${esc(g.title)}</a></p>
      <p class="ai-small">${esc(g.summary)}</p>
    </section>
    <section class="ai-card" aria-labelledby="src">
      <h2 id="src">Sources</h2>
      <ul>
      ${srcs.map((s) => `<li><a href="${esc(s[1])}">${esc(s[0])}</a></li>`).join('\n      ')}
      </ul>
      <p class="ai-small">Facts checked ${CHECKED}. General safety information, not professional advice.</p>
    </section>
${related.length ? `    <section class="ai-card" aria-labelledby="more">
      <h2 id="more">More quick answers</h2>
      <ul>
      ${related.map((r) => `<li><a href="${r.slug}.html">${esc(r.q)}</a></li>`).join('\n      ')}
      </ul>
    </section>
` : ''}  </article>
</main>
` + foot(1);
}

function answerIndex(data) {
  const url = `${SITE}/answers/`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Quick answers to common emergency questions', url,
    hasPart: data.ANSWERS.map((qa) => ({ '@type': 'WebPage', name: qa.q, url: `${SITE}/answers/${qa.slug}.html` })) };
  return head({ crumbs: [['Quick answers']], title: 'Quick answers to common emergency questions | Glad We Prepared', desc: `${data.ANSWERS.length} short, sourced answers: cyberattacks, scams, card and phone outages, power outages, storms and more. Each links to a full step-by-step guide.`, canonical: url, depth: 1, ld }) + `<main class="ai-wrap gd-main">
  <h1 class="gd-title">Quick answers</h1>
  <p class="ai-lead gd-lead">Short, sourced answers to the questions people search for most when something goes wrong. Each one links to a full step-by-step guide.</p>
  <section class="ai-card">
    <ul class="gd-list">
    ${data.ANSWERS.map((qa) => `<li><a href="${qa.slug}.html">${esc(qa.q)}</a></li>`).join('\n    ')}
    </ul>
  </section>
</main>
` + foot(1);
}

// ---------- Printable checklists (HTML here; .github/scripts/gwp_pdfs.js prints each to PDF) ----------
const CK_TOPICS = [['money', 'Money'], ['comms', 'Communications'], ['food', 'Food and water'], ['family', 'Family check-ins'], ['ai', 'AI-era safety']];
const CK_SLUGS = { 1: '3-day-emergency-checklist', 2: '2-week-emergency-checklist', 3: '3-month-emergency-checklist', 4: '6-to-12-month-self-reliance-checklist', 5: 'collapse-planning-reading-list' };
const ckSlug = (l) => `level-${l.n}-` + (CK_SLUGS[l.n] || l.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
const ckNote = (l) => l.flagKey === 'conflict' ? 'Use caution: some tips at this level conflict with historical evidence. Treat it as reading, not a to-do list.'
  : l.flagKey === 'caution' ? 'Optional: build this level only if it fits your budget, space and interests.' : '';

function checklistPage(l, levels) {
  const url = `${SITE}/checklists/${ckSlug(l)}.html`;
  const upTo = levels.slice(0, l.n);
  const groups = CK_TOPICS.map(([k, label]) => [label, upTo.reduce((a, lv) => a.concat((lv[k] || []).map((t) => [lv.n, t])), [])]).filter((x) => x[1].length);
  const count = groups.reduce((n, g) => n + g[1].length, 0);
  const title = `Level ${l.n} checklist: ${l.name} (${l.dur})`;
  const desc = `A free printable ${l.dur} preparedness checklist: ${count} steps for money, communications, food and water, family and AI-era safety${l.n > 1 ? ', including everything from the earlier levels' : ''}. Download the PDF or print this page.`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: title, description: desc, url, inLanguage: 'en-US', dateModified: CHECKED_ISO, isAccessibleForFree: true,
      publisher: { '@type': 'Organization', name: 'Glad We Prepared', url: SITE + '/' },
      associatedMedia: { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: `${SITE}/checklists/${ckSlug(l)}.pdf` } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Glad We Prepared', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Printable checklists', item: SITE + '/checklists/' },
      { '@type': 'ListItem', position: 3, name: title, item: url }] }
  ] };
  const note = ckNote(l);
  return head({ crumbs: [['Printable checklists', 'index.html'], [`Level ${l.n}: ${l.name}`]], title: `${title} | Free printable PDF | Glad We Prepared`, desc, canonical: url, depth: 1, type: 'article', ld }) + `<main class="ai-wrap gd-main ck-main">
  <article>
    <p class="ai-kicker ck-brand">Glad We Prepared · Printable checklist</p>
    <h1 class="gd-title ck-title">Level ${l.n} checklist: ${esc(l.name)} <span>(${esc(l.dur)})</span></h1>
    <p class="ai-lead gd-lead ck-lead">For when: ${esc(l.scenario)} ${l.n > 1 ? `Includes everything from ${l.n === 2 ? 'Level 1' : 'Levels 1 to ' + (l.n - 1)}, marked, so nothing basic gets skipped.` : 'This is the starting point most experts agree on.'}</p>
${note ? `    <p class="ck-caution">${esc(note)}</p>\n` : ''}    <p class="ck-actions"><a class="ai-btn" href="${ckSlug(l)}.pdf" download>Download the PDF</a> <button type="button" class="ai-btn ai-btn-o" id="gd-print">Print this page</button></p>
    <div class="ck-grid">
${groups.map(([label, items]) => `      <section class="ck-group">
        <h2>${esc(label)}</h2>
        <ul>
        ${items.map(([n, t]) => `<li><span class="ck-box" aria-hidden="true"></span><span>${esc(t)}${n < l.n ? ` <em class="ck-tag">Level ${n}</em>` : ''}</span></li>`).join('\n        ')}
        </ul>
      </section>`).join('\n')}
    </div>
    <section class="ck-practice">
      <h2>Practice it</h2>
      <p>${esc(l.practice)}</p>
      <p class="ai-small ck-foot">${count} steps. Free from gladweprepared.com, where you can tick these off and find step-by-step how-tos. Based on guidance from ${esc(l.backers)}. Checked ${CHECKED}.</p>
    </section>
  </article>
</main>
` + foot(1);
}

function checklistIndex(levels) {
  const url = `${SITE}/checklists/`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Free printable emergency preparedness checklists', url,
    hasPart: levels.map((l) => ({ '@type': 'WebPage', name: `Level ${l.n} checklist: ${l.name}`, url: `${SITE}/checklists/${ckSlug(l)}.html` })) };
  return head({ crumbs: [['Printable checklists']], title: 'Free printable emergency checklists (PDF) | Glad We Prepared', desc: 'Free printable preparedness checklists from 3 days to a year: money, communications, food and water, family and AI-era safety. PDF, no sign-up.', canonical: url, depth: 1, ld }) + `<main class="ai-wrap gd-main">
  <h1 class="gd-title">Free printable checklists</h1>
  <p class="ai-lead gd-lead">One page per level, from a 3-day kit to a year. Each level includes the earlier ones, so nothing basic gets skipped. Print it and take it to the store. No sign-up.</p>
  <section class="ai-card">
    <ul class="gd-list">
    ${levels.map((l) => `<li><a href="${ckSlug(l)}.html">Level ${l.n}: ${esc(l.name)} (${esc(l.dur)})</a> · <a href="${ckSlug(l)}.pdf" download>PDF</a><br><span class="ai-small">${esc(l.scenario)}${ckNote(l) ? ' ' + esc(ckNote(l)) : ''}</span></li>`).join('\n    ')}
    </ul>
  </section>
</main>
` + foot(1);
}

function writeDir(dir, pages) {
  fs.mkdirSync(dir, { recursive: true });
  const keep = new Set(Object.keys(pages));
  Object.entries(pages).forEach(([f, html]) => fs.writeFileSync(path.join(dir, f), html));
  fs.readdirSync(dir).filter((f) => f.endsWith('.html') && !keep.has(f)).forEach((f) => fs.unlinkSync(path.join(dir, f)));
}

function sitemap(data) {
  const pages = ['', 'guides/', 'kit.html', 'ai.html', 'news.html', 'about.html', 'privacy.html']
    .concat(data.GUIDES.map((g) => `guides/${slugOf(g)}.html`))
    .concat(data.AI ? ['ai/'].concat(data.AI.levels.map((l) => `ai/${aiSlug(l)}.html`)) : [])
    .concat(data.ANSWERS.length ? ['answers/'].concat(data.ANSWERS.map((qa) => `answers/${qa.slug}.html`)) : [])
    .concat(data.LEVELS.length ? ['checklists/'].concat(data.LEVELS.map((l) => `checklists/${ckSlug(l)}.html`)) : []);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}/${p}</loc><lastmod>${p === 'news.html' ? new Date().toISOString().slice(0, 10) : CHECKED_ISO}</lastmod></url>`).join('\n')}
</urlset>
`;
}

function llms(data) {
  return `# Glad We Prepared

> Free, plain-language preparedness guides for the U.S. public: what to do first, then step by step, when the systems we all rely on are hacked or fail. Cyber disasters come first: cyberattacks on pharmacies, hospitals and stores, card, bank and payment app outages, cell phone and internet failures, cloud outages, ransomware, scams and identity theft. Also long power outages, winter storms, tornadoes, earthquakes, floods, heat and wildfire smoke. Every guide cites official sources such as the CDC, FEMA, Ready.gov, FBI, CISA, FCC, FTC and the U.S. State Department. Tone: calm and practical. "Small steps. Less worry."

Each guide opens with a "Do this now" list, then detailed steps, safety warnings, a short historical example and its sources. Facts checked ${CHECKED}. No accounts and no personal data collected.

## How-to guides

${data.GUIDES.map((g) => `- [${g.title}](${SITE}/guides/${slugOf(g)}.html): ${g.summary}`).join('\n')}

${data.ANSWERS.length ? `## Quick answers

${data.ANSWERS.map((qa) => `- [${qa.q}](${SITE}/answers/${qa.slug}.html): ${qa.a.split(/(?<=\.)\s/)[0]}`).join('\n')}

` : ''}${data.LEVELS.length ? `## Free printable checklists

${data.LEVELS.map((l) => `- [Level ${l.n} checklist: ${l.name} (${l.dur})](${SITE}/checklists/${ckSlug(l)}.html) (PDF: ${SITE}/checklists/${ckSlug(l)}.pdf): ${l.scenario}`).join('\n')}

` : ''}## Other sections

- [All guides by situation](${SITE}/guides/): guides grouped by cyberattack, bank, phone or internet outage, scams, power outage, winter storm, tornado, earthquake, hurricane or flood, heat wave, wildfire smoke and travel.
- [AI or not AI](${SITE}/ai/): a 10-level, both-sides guide to the debate about artificial intelligence, with sourced quotes.
${data.AI ? data.AI.levels.map((l) => `  - [Level ${l.n}: ${l.title}](${SITE}/ai/${aiSlug(l)}.html): ${l.oneLine}`).join('\n') : ''}
- [AI news and AI Fear Index](${SITE}/news.html): daily AI headlines from established outlets and a daily gauge of AI-related scam and cyberattack news.
- [Complete Prep Kit](${SITE}/kit.html): a $99 digital download with every guide offline, a printable family binder and a curated offline library.
- [About Glad We Prepared](${SITE}/about.html): how the advice is chosen and checked.
`;
}


function simplePage(file, title, desc, h1, body, data) {
  const url = `${SITE}/${file}`;
  const ld = { '@context': 'https://schema.org', '@type': file === 'about.html' ? 'AboutPage' : 'WebPage', name: title, url, description: desc,
    dateModified: CHECKED_ISO, publisher: { '@type': 'Organization', name: 'Glad We Prepared', url: SITE + '/' } };
  const html = head({ crumbs: [[title]], title: `${title} | Glad We Prepared`, desc, canonical: url, depth: 0, ld })
    .replace(/="\.\.\//g, '="') + `<main class="ai-wrap gd-main">
  <h1 class="gd-title">${esc(h1)}</h1>
${body}
  <p class="ai-small">Last updated ${CHECKED}.</p>
</main>
` + foot(0);
  fs.writeFileSync(path.join(ROOT, file), html);
}

const ABOUT = `  <p class="ai-lead gd-lead">Glad We Prepared is a free, calm, practical guide to getting ready for the disruptions that really happen. Today that increasingly means cyber disasters: cyberattacks on pharmacies, hospitals and stores, card, bank, phone and internet outages, ransomware, scams and identity theft. It also covers long power outages, winter storms, tornadoes, earthquakes, floods, heat waves and wildfire smoke.</p>
  <section class="ai-card">
    <h2>Why it exists</h2>
    <p>Most preparedness advice online is either too thin ("have a kit") or too frightening. We wanted something in between: small, sensible steps that help in everyday emergencies, explained in plain language, without fear or sales pressure. Most preparation never gets used, and that is a good thing.</p>
  </section>
  <section class="ai-card">
    <h2>Where the advice comes from</h2>
    <ul>
      <li>Official U.S. sources come first: Ready.gov and FEMA, the CDC, EPA, the Consumer Product Safety Commission, the National Weather Service, the FTC, the FBI and the State Department, plus the American Red Cross.</li>
      <li>Every guide lists its sources, so you can check them yourself.</li>
      <li>Where independent experts go further than the official advice, we say so and rate the tip: matches the evidence, a reasonable step further, use caution, or conflicts with the evidence.</li>
      <li>We rate individual tips, never people.</li>
    </ul>
  </section>
  <section class="ai-card">
    <h2>How we keep it accurate</h2>
    <p>Facts are checked against the linked sources and re-checked regularly. Each page shows when it was last checked. If you spot a mistake or something out of date, please <a href="mailto:contact@gladweprepared.com?subject=Glad%20We%20Prepared%20correction">tell us</a> and we will fix it.</p>
  </section>
  <section class="ai-card">
    <h2>Not professional advice</h2>
    <p>These guides are general safety information. Follow local officials during an emergency, ask a licensed electrician, doctor or other professional about your own situation, and call 911 when lives are at risk.</p>
  </section>
  <section class="ai-card">
    <h2>Start here</h2>
    <p><a href="guides/index.html">See all how-to guides</a> or <a href="index.html">build your own plan</a>.</p>
  </section>`;

const PRIVACY = `  <p class="ai-lead gd-lead">Short version: we never collect or sell your personal data. Your plan stays on your device.</p>
  <section class="ai-card">
    <h2>What we do not collect</h2>
    <ul>
      <li>No accounts and no sign-in.</li>
      <li>No advertising or tracking cookies, and no analytics that follow you around the web.</li>
      <li>We count page visits with GoatCounter, a simple counter that uses no cookies and stores no personal data. It tells us how many people visited, not who they are.</li>
      <li>We do not sell, rent or share personal information.</li>
    </ul>
  </section>
  <section class="ai-card">
    <h2>What stays on your device</h2>
    <p>Your checklist progress and plan are saved in your own web browser (its "local storage"). They never reach us. Clearing your browser data removes them. The "Save or move my plan" code is created on your device, and you decide where it goes.</p>
  </section>
  <section class="ai-card">
    <h2>If you contact us</h2>
    <p>If you email us, we use your message and address only to reply. If you buy something from us, the payment company handles your payment details, and we receive only what we need to deliver your order.</p>
  </section>
  <section class="ai-card">
    <h2>Other websites</h2>
    <p>Our guides link to official agencies and other trusted sites. Those sites have their own privacy policies.</p>
  </section>`;

/* ---------- AI or not AI: one plain page per level ---------- */
function loadAI() {
  const fp = path.join(ROOT, 'ai-levels.js');
  if (!fs.existsSync(fp)) return null;
  const w = {};
  new Function('window', fs.readFileSync(fp, 'utf8'))(w);
  const js = fs.readFileSync(path.join(ROOT, 'ai.js'), 'utf8');
  const m = /var WHO = (\{[\s\S]*?\n  \});/.exec(js);
  w.GWP_AI.WHO = m ? new Function('return ' + m[1])() : {};
  return w.GWP_AI;
}
// Short, readable addresses for the AI levels. A new level without an entry gets one from its title.
const AI_SLUGS = { 1: 'what-is-ai', 2: 'how-chatbots-work', 3: 'ai-in-everyday-life', 4: 'ai-jobs-and-money', 5: 'getting-ai-to-do-what-we-mean',
  6: 'ai-debate-camps', 7: 'who-controls-ai', 8: 'could-ai-get-out-of-control', 9: 'thinking-clearly-about-ai-risk', 10: 'ai-rules-and-the-big-debate' };
const aiSlug = (l) => `level-${l.n}-` + (AI_SLUGS[l.n] || l.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
const aiLink = (n, u) => `<a href="${esc(u)}">${esc(n)}</a>`;
const aiList = (items) => '<ul>' + items.map((t) => `<li>${esc(t)}</li>`).join('') + '</ul>';

function aiLevelPage(ai, l) {
  const L = ai.levels;
  const slug = aiSlug(l);
  const url = `${SITE}/ai/${slug}.html`;
  const title = `AI or not AI, Level ${l.n}: ${l.title}`;
  let h = `<main class="ai-wrap gd-main">
  <article>
  <div class="ai-level-head"><p class="ai-kicker">AI or not AI · Level ${l.n} of 10</p>
  <h1>${esc(l.title)}</h1>
  <p class="ai-oneline"><strong>In one sentence:</strong> ${esc(l.oneLine)}</p></div>
`;
  l.body.forEach((b) => { h += `  <section class="ai-card"><h2>${esc(b.h)}</h2>${b.html}</section>\n`; });
  if (l.camps) {
    h += '  <section class="ai-card"><h2>The seven camps, as their supporters see it</h2><div class="ai-camps">';
    l.camps.forEach((c) => {
      h += `<div class="ai-camp" style="border-top-color:${esc(c.color)}"><h3>${esc(c.name)}</h3><p class="ai-small">${esc(c.who)}</p><p>${esc(c.view)}</p>` +
        (c.quote ? `<blockquote>${esc(c.quote)} <cite>${aiLink(c.qsrc, c.qurl)}</cite></blockquote>` : `<p class="ai-small">Read more: ${aiLink(c.qsrc, c.qurl)}</p>`) + '</div>';
    });
    h += '</div></section>\n';
  }
  if (l.policies) {
    h += '  <section class="ai-card"><h2>The menu of options</h2><p>These are the main ideas on the table. Each has a real argument for it and a real problem.</p><div class="ai-policies">';
    l.policies.forEach((p) => { h += `<div class="ai-policy"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p><p class="ai-pro"><strong>For:</strong> ${esc(p[2])}</p><p class="ai-con"><strong>Against:</strong> ${esc(p[3])}</p></div>`; });
    h += '</div></section>\n';
  }
  if (l.debate) {
    h += '  <section class="ai-card"><h2>The big debate</h2><p>Three characters on stage, plus a question from the audience. They are <strong>composites, not real people</strong>: every line is built from things real leaders and scientists have said or written, and the links under each line show where.</p>';
    l.debate.forEach((d) => {
      const w = ai.WHO[d.who] || { name: d.who, role: '', color: '#5F6368' };
      h += `<div class="ai-line ai-line-${esc(d.who)}"><div class="ai-who" style="color:${esc(w.color)}">${esc(w.name)} <span>${esc(w.role)}</span></div><p>${esc(d.line)}</p>` +
        (d.basis ? `<p class="ai-basis">Based on: ${d.basis.map((b) => aiLink(b[0], b[1])).join(' · ')}</p>` : '') + '</div>';
    });
    h += '</section>\n';
  }
  h += `  <div class="ai-sides"><div class="ai-side ai-side-w"><h2 class="gd-h3">Worried side says</h2>${aiList(l.sides.worried)}</div><div class="ai-side ai-side-h"><h2 class="gd-h3">Hopeful side says</h2>${aiList(l.sides.hopeful)}</div></div>\n`;
  l.know.forEach((k) => { h += `  <div class="ai-know"><div class="ai-label">Did you know?</div>${esc(k.t)} ${aiLink(k.src, k.url)}</div>\n`; });
  h += `  <div class="ai-sayit"><div class="ai-label">The debate</div>${aiList(l.sayIt)}</div>
  <div class="ai-grid2"><section class="ai-card"><h2>Words to know</h2><dl class="ai-terms">${l.terms.map((t) => `<dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd>`).join('')}</dl></section>
  <section class="ai-card"><h2>Talk it over</h2>${aiList(l.talk)}</section></div>
  <p class="ai-sources"><strong>Sources and further reading:</strong> ${l.sources.map((x) => aiLink(x[0], x[1])).join(' · ')}</p>
  <p class="ai-small">Facts checked ${esc(ai.asOf || CHECKED)}. We present many sides and do not tell you what to think.</p>
  <section class="ai-card gd-share" aria-labelledby="share">
    <h2 id="share">Share this level</h2>
    <p>
      <a class="ai-btn" href="sms:?&amp;body=${encodeURIComponent(title + ' ' + url)}">Text message</a>
      <a class="ai-btn ai-btn-o" href="mailto:?subject=${encodeURIComponent(title)}&amp;body=${encodeURIComponent(url)}">Email</a>
      <button type="button" class="ai-btn ai-btn-o" id="gd-copy" data-url="${url}">Copy link</button>
    </p>
    <p class="ai-small"><a href="../ai.html#level-${l.n}">Open the interactive version, with "where do you stand" questions</a></p>
  </section>
  </article>
  <nav class="ai-pager" aria-label="Levels">
    ${l.n > 1 ? `<a class="ai-btn ai-btn-o" href="${aiSlug(L[l.n - 2])}.html">← Level ${l.n - 1}</a>` : '<a class="ai-btn ai-btn-o" href="index.html">← All levels</a>'}
    ${l.n < L.length ? `<a class="ai-btn" href="${aiSlug(L[l.n])}.html">Level ${l.n + 1}: ${esc(L[l.n].title)} →</a>` : '<a class="ai-btn" href="index.html">All levels →</a>'}
  </nav>
</main>
`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#article', headline: title, description: l.oneLine, url, inLanguage: 'en-US', dateModified: CHECKED_ISO,
      isAccessibleForFree: true, isPartOf: { '@type': 'CreativeWorkSeries', name: 'AI or not AI', url: `${SITE}/ai/` },
      publisher: { '@type': 'Organization', name: 'Glad We Prepared', url: SITE + '/' },
      citation: l.sources.map((x) => ({ '@type': 'CreativeWork', name: x[0], url: x[1] })) },
    { '@type': 'DefinedTermSet', name: `Words to know: ${l.title}`, hasDefinedTerm: l.terms.map((t) => ({ '@type': 'DefinedTerm', name: t[0], description: t[1] })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Glad We Prepared', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'AI or not AI', item: `${SITE}/ai/` },
      { '@type': 'ListItem', position: 3, name: `Level ${l.n}: ${l.title}`, item: url }] }
  ] };
  return head({ crumbs: [['AI or not AI', 'index.html'], [`Level ${l.n}: ${l.title}`]], title: `${title} | Glad We Prepared`, desc: l.oneLine, canonical: url, depth: 1, type: 'article', ld })
    .replace('guides.css?v=2">', 'guides.css?v=2">') + h + foot(1);
}

function aiIndex(ai) {
  const url = `${SITE}/ai/`;
  const desc = 'A calm, 10-level guide to the AI debate that shows both sides: what AI is, jobs, scams, who controls it, the risks, and the rules being argued over.';
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'AI or not AI: a 10-level guide to the AI debate', url, description: desc,
    hasPart: ai.levels.map((l) => ({ '@type': 'Article', headline: `Level ${l.n}: ${l.title}`, url: `${SITE}/ai/${aiSlug(l)}.html` })) };
  return head({ crumbs: [['AI or not AI']], title: 'AI or not AI: a 10-level guide to the AI debate | Glad We Prepared', desc, canonical: url, depth: 1, ld }) + `<main class="ai-wrap gd-main">
  <p class="ai-kicker">AI or not AI</p>
  <h1 class="gd-title">A 10-level guide to the AI debate</h1>
  <p class="ai-lead gd-lead">${esc(desc)} Start at Level 1 or jump to what interests you. We present many sides and do not tell you what to think.</p>
  <section class="ai-card">
    <ol class="gd-list">
    ${ai.levels.map((l) => `<li><a href="${aiSlug(l)}.html">Level ${l.n}: ${esc(l.title)}</a><br><span class="ai-small">${esc(l.oneLine)}</span></li>`).join('\n    ')}
    </ol>
  </section>
  <p><a class="ai-btn ai-btn-o" href="../ai.html">Open the interactive version</a></p>
</main>
` + foot(1);
}

const ROBOTS = `# Glad We Prepared welcomes search engines and AI assistants.
User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

function main() {
  const data = loadData();
  data.AI = loadAI();
  const bySlug = {};
  data.GUIDES.forEach((g) => { bySlug[g.id] = slugOf(g); });
  const outDir = path.join(ROOT, 'guides');
  fs.mkdirSync(outDir, { recursive: true });
  const keep = new Set(['index.html']);
  data.GUIDES.forEach((g) => {
    const f = slugOf(g) + '.html';
    keep.add(f);
    fs.writeFileSync(path.join(outDir, f), guidePage(g, data, bySlug));
  });
  // Remove pages for guides that no longer exist.
  fs.readdirSync(outDir).filter((f) => f.endsWith('.html') && !keep.has(f)).forEach((f) => fs.unlinkSync(path.join(outDir, f)));
  fs.writeFileSync(path.join(outDir, 'index.html'), guideIndex(data, bySlug));
  // Map of guide id -> its page, so the planner can link and share each guide's own page.
  fs.writeFileSync(path.join(ROOT, 'guide-pages.js'), '/* Built by .github/scripts/gwp_pages.js from app.js. Do not edit by hand. */\nconst GUIDE_PAGES = ' +
    JSON.stringify(Object.fromEntries(data.GUIDES.map((g) => [g.id, `guides/${slugOf(g)}.html`])), null, 1) + ';\n');
  if (data.ANSWERS.length) {
    const bad = data.ANSWERS.filter((qa) => !bySlug[qa.guide]);
    if (bad.length) throw new Error('Quick answers point to unknown guides: ' + bad.map((qa) => qa.slug).join(', '));
    writeDir(path.join(ROOT, 'answers'), Object.assign({ 'index.html': answerIndex(data) },
      ...data.ANSWERS.map((qa) => ({ [qa.slug + '.html']: answerPage(qa, data, bySlug) }))));
  }
  if (data.LEVELS.length) {
    writeDir(path.join(ROOT, 'checklists'), Object.assign({ 'index.html': checklistIndex(data.LEVELS) },
      ...data.LEVELS.map((l) => ({ [ckSlug(l) + '.html']: checklistPage(l, data.LEVELS) }))));
    // Map of level -> PDF, so the planner can offer the download.
    fs.writeFileSync(path.join(ROOT, 'checklist-pdfs.js'), '/* Built by .github/scripts/gwp_pages.js. Do not edit by hand. */\nconst CHECKLIST_PDFS = ' +
      JSON.stringify(Object.fromEntries(data.LEVELS.map((l) => [l.n, `checklists/${ckSlug(l)}.pdf`])), null, 1) + ';\n');
  }
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap(data));
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llms(data));
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), ROBOTS);
  simplePage('about.html', 'About', 'Why Glad We Prepared exists, where its advice comes from, and how it is checked.', 'About Glad We Prepared', ABOUT, data);
  simplePage('privacy.html', 'Privacy', 'Glad We Prepared never collects or sells your personal data. Your plan stays on your device.', 'Privacy', PRIVACY, data);
  // Plain links to every guide inside the home page's <noscript>, for readers and crawlers without JavaScript.
  const ip = path.join(ROOT, 'index.html');
  const ih = fs.readFileSync(ip, 'utf8');
  const links = '<ul>\n' + data.GUIDES.map((g) => `<li><a href="guides/${slugOf(g)}.html">${esc(g.title)}</a></li>`).join('\n') + '\n</ul>\n';
  const ih2 = ih.replace(/(<!-- gwp-guides:start[^>]*-->\n)[\s\S]*?(<!-- gwp-guides:end -->)/, (m, a, b) => a + links + b);
  if (ih2 !== ih) fs.writeFileSync(ip, ih2);
  // AI or not AI: one plain page per level, plus a list page and links in ai.html's <noscript>.
  if (data.AI) {
    const aiDir = path.join(ROOT, 'ai');
    fs.mkdirSync(aiDir, { recursive: true });
    const aiKeep = new Set(['index.html']);
    data.AI.levels.forEach((l) => { aiKeep.add(aiSlug(l) + '.html'); fs.writeFileSync(path.join(aiDir, aiSlug(l) + '.html'), aiLevelPage(data.AI, l)); });
    fs.readdirSync(aiDir).filter((f) => f.endsWith('.html') && !aiKeep.has(f)).forEach((f) => fs.unlinkSync(path.join(aiDir, f)));
    fs.writeFileSync(path.join(aiDir, 'index.html'), aiIndex(data.AI));
    const ap = path.join(ROOT, 'ai.html');
    const ah = fs.readFileSync(ap, 'utf8');
    const al = '<ul>\n' + data.AI.levels.map((l) => `<li><a href="ai/${aiSlug(l)}.html">Level ${l.n}: ${esc(l.title)}</a></li>`).join('\n') + '\n</ul>\n';
    const ah2 = ah.replace(/(<!-- gwp-ai:start[^>]*-->\n)[\s\S]*?(<!-- gwp-ai:end -->)/, (m, a, b) => a + al + b);
    if (ah2 !== ah) fs.writeFileSync(ap, ah2);
  }
  console.log(`Built ${data.GUIDES.length} guide pages, ${data.AI ? data.AI.levels.length + ' AI level pages, ' : ''}${data.ANSWERS.length} quick answers, ${data.LEVELS.length} checklists, guides/index.html, sitemap.xml, llms.txt, robots.txt, about.html, privacy.html`);
}

main();
