const { webkit } = require('playwright');

(async () => {
  const browser = await webkit.launch({
    headless: true
  });

  const page = await browser.newPage();

  await page.goto('https://example.com');

  console.log('Browser:', browser.browserType().name());
  console.log('Title:', await page.title());

  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});