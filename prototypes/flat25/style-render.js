// node prototypes/flat25/style-render.js [stil.jpg]: draws the style board
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(__dirname, 'style.html')); await p.waitForFunction(() => document.title === 'fertig', null, { timeout: 60000 });
  fs.writeFileSync(process.argv[2] || path.join(__dirname, 'stil.jpg'), Buffer.from((await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .9))).split(',')[1], 'base64')); await b.close();
})();
