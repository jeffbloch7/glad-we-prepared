/*
  Glad We Prepared: print each checklist page (checklists/*.html, built by gwp_pages.js)
  to a matching one- or two-page PDF, letter size.
  Run after gwp_pages.js:  node .github/scripts/gwp_pdfs.js
  Needs Playwright with Chromium (the GitHub Action installs it).
*/
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const REPO = path.resolve(__dirname, '..', '..');
const DIR = path.join(REPO, 'checklists');

(async () => {
  const files = fs.readdirSync(DIR).filter((f) => /^level-.*\.html$/.test(f));
  const keep = new Set(files.map((f) => f.replace(/\.html$/, '.pdf')));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const f of files) {
    await page.goto(pathToFileURL(path.join(DIR, f)).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    const title = await page.title();
    await page.pdf({
      path: path.join(DIR, f.replace(/\.html$/, '.pdf')),
      format: 'Letter', printBackground: true,
      margin: { top: '0.5in', bottom: '0.6in', left: '0.6in', right: '0.6in' },
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-size:8px;color:#777;text-align:center;font-family:sans-serif">' +
        title.replace(/ \|.*$/, '').replace(/[<>&]/g, '') + ' · gladweprepared.com · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
    });
    console.log('PDF:', f.replace(/\.html$/, '.pdf'));
  }
  await browser.close();
  // Remove PDFs for levels that no longer exist.
  fs.readdirSync(DIR).filter((f) => f.endsWith('.pdf') && !keep.has(f)).forEach((f) => fs.unlinkSync(path.join(DIR, f)));
})().catch((e) => { console.error(e); process.exit(1); });
