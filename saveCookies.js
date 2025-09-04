const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: false }); // show browser
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log("Go log in manually with Google or Email OTP...");
  await page.goto('https://www.twine.net/jobs');

  // Wait until you finish logging in
  await page.waitForTimeout(60000); // ⏳ gives you 60 seconds to login

  // Save cookies
  const cookies = await context.cookies();
  fs.writeFileSync('cookies.json', JSON.stringify(cookies, null, 2));
  console.log("✅ Cookies saved to cookies.json");

  await browser.close();
})();
