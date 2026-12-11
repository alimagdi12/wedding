import puppeteer from 'puppeteer-core';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto('file:///' + here.replace(/\\/g, '/') + '/captions.html', { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 400));
for (const id of ['c1', 'c2', 'c3', 'c4', 'c5']) {
  const el = await page.$('#' + id);
  await el.screenshot({ path: path.join(here, `${id}.png`), omitBackground: true });
}
console.log('captions rendered');
await browser.close();
