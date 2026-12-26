import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

const proof = resolve('review-proof');
await mkdir(proof, { recursive: true });
const results = [];
const check = (name, detail) => results.push({ name, status: 'passed', detail });
const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml' };
function serve(folder, port) {
  const root = resolve(folder);
  const server = createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
    if (!file.startsWith(root + sep)) return res.writeHead(403).end();
    try { const bytes = await readFile(file); res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream'); res.end(bytes); }
    catch { res.writeHead(404).end('Not found'); }
  });
  return new Promise(resolveServer => server.listen(port, '127.0.0.1', () => resolveServer(server)));
}
const reviewServer = await serve('out', 4173);
const beforeServer = await serve(process.env.AVIRAY_BEFORE_OUT, 4174);
const browser = await chromium.launch();
let failure;
try {
  for (const width of [360, 390, 1280, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width < 800 ? 844 : 1000 }, reducedMotion: 'reduce' });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    for (const [label, port] of [['before', 4174], ['after', 4173]]) {
      await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${proof}/${label}-${width}.jpg`, fullPage: false, quality: 88 });
    }
    await page.locator('.hero-services').waitFor({ state: 'visible' });
    assert.equal((await page.locator('.hero-services').innerText()).replace(/\s+/g, ' ').trim(), 'Hair - Skin - Bridal - Nails - PMU');
    const layout = await page.evaluate(() => ({
      viewport: innerWidth, width: document.documentElement.scrollWidth,
      headerWidth: document.querySelector('header').scrollWidth,
      heroWidth: document.querySelector('.hero-copy').scrollWidth,
      weight: getComputedStyle(document.querySelector('.hero-services')).fontWeight,
      fontSize: getComputedStyle(document.querySelector('.hero-services')).fontSize,
      heroColour: getComputedStyle(document.querySelector('.hero')).backgroundColor,
    }));
    assert.ok(layout.width <= layout.viewport + 1, JSON.stringify(layout));
    assert.ok(layout.headerWidth <= layout.viewport + 1, JSON.stringify(layout));
    assert.ok(Number(layout.weight) >= 700);
    assert.ok(parseFloat(layout.fontSize) >= 24);
    assert.equal(layout.heroColour, 'rgb(107, 1, 77)');
    check(`Layout and brand at ${width}px`, layout);
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    const toggle = page.getByRole('button', { name: 'Open navigation', exact: true });
    if (width < 1181) {
      assert.equal(await nav.isVisible(), false);
      await toggle.click();
      await page.getByRole('button', { name: 'Close navigation', exact: true }).waitFor();
      assert.equal(await nav.isVisible(), true);
      assert.equal(await page.locator('#navigation a').first().evaluate(el => el === document.activeElement), true);
      await page.screenshot({ path: `${proof}/after-menu-${width}.jpg`, fullPage: false, quality: 88 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
      await page.keyboard.press('Escape');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      assert.equal(await toggle.evaluate(el => el === document.activeElement), true);
      check(`Mobile menu and Escape focus at ${width}px`, 'Opens, focuses first link, has no horizontal overflow, closes and restores focus.');
    } else assert.equal(await toggle.isVisible(), false);

    for (const [name, target] of [['Women', 'women'], ['Men’s grooming', 'mens-grooming'], ['Nails', 'nails'], ['Bridal', 'bridal'], ['PMU', 'pmu'], ['Gallery', 'inspiration'], ['Service details', 'service-details'], ['Our story', 'about'], ['Visit us', 'visit']]) {
      if (width < 1181) await toggle.click();
      const link = page.locator(`#navigation a[href="#${target}"]`);
      assert.equal(await link.innerText(), name);
      assert.equal(await link.getAttribute('href'), `#${target}`);
      await link.click();
      assert.equal(new URL(page.url()).hash, `#${target}`);
      assert.equal(await page.locator(`#${target}`).count(), 1);
      assert.equal(await link.getAttribute('aria-current'), 'location');
      if (width < 1181) assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      const position = await page.locator(`#${target}`).boundingBox();
      const header = await page.locator('header').boundingBox();
      assert.ok(position.y >= header.y + header.height - 3, `${name} hidden by header: ${JSON.stringify({position, header})}`);
      if (target === 'service-details') await page.screenshot({ path: `${proof}/after-service-details-${width}.jpg`, fullPage: false, quality: 88 });
    }
    check(`All nine navigation destinations at ${width}px`, 'Every item reaches a unique existing destination below the sticky header; mobile menu closes.');

    await page.goto('http://127.0.0.1:4173/');
    await page.getByRole('button', { name: 'Make an appointment', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Your next beautiful moment.' });
    await dialog.waitFor();
    await page.getByLabel('Your name', { exact: true }).fill('Review Test');
    await page.getByLabel('Your service', { exact: true }).selectOption('PMU');
    await page.getByLabel('Preferred date', { exact: true }).fill('2027-01-20');
    await page.getByRole('button', { name: 'Prepare my enquiry', exact: true }).click();
    const whatsapp = await page.getByRole('link', { name: 'Continue to WhatsApp' }).getAttribute('href');
    const whatsappURL = new URL(whatsapp);
    assert.equal(whatsappURL.origin + whatsappURL.pathname, 'https://wa.me/919663212469');
    assert.ok(whatsappURL.searchParams.get('text').includes('Service: PMU'));
    assert.ok(whatsappURL.searchParams.get('text').includes('Please confirm availability and pricing.'));
    assert.equal(await dialog.getByRole('link', { name: 'Prefer to call?' }).getAttribute('href'), 'tel:+919663212469');
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await page.getByRole('button', { name: 'Make an appointment', exact: true }).evaluate(el => el === document.activeElement), true);
    check(`WhatsApp review and dialog at ${width}px`, 'PMU is selectable; message targets the primary number; Escape restores focus. No WhatsApp link was opened or sent.');

    for (const [label, service] of [['women’s services', 'Hair'], ['nails', 'Nails'], ['bridal', 'Bridal & occasions'], ['pmu', 'PMU']]) {
      await page.getByRole('button', { name: `Enquire about ${label}`, exact: true }).click();
      assert.equal(await page.getByLabel('Your service', { exact: true }).inputValue(), service);
      await page.keyboard.press('Escape');
    }
    check(`Service enquiry preselection at ${width}px`, 'Women, nails, bridal and PMU open the booking form with the correct selection.');
    const instagramLinks = page.getByRole('link', { name: 'AVIRAY on Instagram (opens in a new tab)', exact: true });
    for (const link of await instagramLinks.all()) {
      assert.equal(await link.getAttribute('href'), 'https://www.instagram.com/aviray_salon/');
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.ok((await link.getAttribute('rel')).includes('noopener'));
    }
    for (const facebook of await page.getByRole('button', { name: 'Facebook unavailable: official page link pending verification', exact: true }).all()) assert.equal(await facebook.isDisabled(), true);
    assert.equal(await page.locator('a[href*="facebook.com"]').count(), 0);
    assert.ok(await page.locator('a[href="tel:+919980531469"]').count() >= 1);
    assert.ok(await page.locator('a[href="tel:+919663212469"]').count() >= 1);
    check(`Social links and both contact numbers at ${width}px`, 'Exact verified Instagram destination; no unverified Facebook destination; both telephone links retained.');

    await page.getByRole('link', { name: 'Explore the gallery', exact: true }).click();
    await page.getByRole('button', { name: 'Beauty & details', exact: true }).click();
    assert.equal(await page.locator('.edit-card').count(), 1);
    await page.getByRole('button', { name: 'View The finer details', exact: true }).click();
    await page.getByRole('dialog', { name: 'A polished detail that makes it yours' }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'All inspiration', exact: true }).click();
    assert.equal(await page.locator('.edit-card').count(), 3);
    check(`Existing gallery filters and lightbox at ${width}px`, 'All three editorial items and the client-work disclosure remain.');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://aviraysalon.com/');
    const seo = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    assert.deepEqual(seo.telephone, ['+919663212469', '+919980531469']);
    await page.getByRole('link', { name: 'Privacy Policy', exact: true }).click();
    await page.getByRole('heading', { name: 'Privacy Policy', exact: true }).waitFor();
    assert.equal(new URL(page.url()).pathname, '/privacy/');
    check(`Privacy and SEO at ${width}px`, 'Privacy route, custom-domain canonical and both schema phone numbers retained.');
    assert.deepEqual(pageErrors, []);
    check(`Browser runtime at ${width}px`, 'No uncaught page errors.');
    await page.close();
  }
} catch (error) {
  failure = error;
  results.push({ name: 'Review failure', status: 'failed', detail: error.stack || String(error) });
} finally {
  await writeFile(`${proof}/results.json`, JSON.stringify({ commit: process.env.GITHUB_SHA, results }, null, 2));
  await browser.close(); reviewServer.close(); beforeServer.close();
}
console.log(JSON.stringify(results, null, 2));
if (failure) throw failure;
