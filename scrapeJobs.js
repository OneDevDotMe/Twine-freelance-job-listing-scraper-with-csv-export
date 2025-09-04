const { chromium } = require('playwright');
const fs = require('fs');
const ObjectsToCsv = require('objects-to-csv');

(async () => {
  // Check if cookies file exists
  if (!fs.existsSync('cookies.json')) {
    console.log("❌ No cookies.json found. Please run saveCookies.js first.");
    return;
  }

  // Load cookies
  const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));

  // Launch browser
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  await context.addCookies(cookies);
  const page = await context.newPage();

  // Go to jobs page
  await page.goto('https://www.twine.net/jobs', { waitUntil: 'networkidle' });

  // Infinite scroll to load all jobs
  let previousHeight;
  while (true) {
    previousHeight = await page.evaluate('document.body.scrollHeight');
    await page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
    await page.waitForTimeout(2000); // wait for new jobs to load
    let newHeight = await page.evaluate('document.body.scrollHeight');
    if (newHeight === previousHeight) break; // stop if no more new jobs
  }

  console.log("✅ All jobs loaded. Extracting data...");

  // Extract job details
  const jobs = await page.evaluate(() => {
    const jobCards = document.querySelectorAll('[data-testid="job-card"]');
    return Array.from(jobCards).map(card => {
      const title = card.querySelector('h3')?.innerText.trim() || '';
      const company = card.querySelector('[data-testid="job-company"]')?.innerText.trim() || '';
      const location = card.querySelector('[data-testid="job-location"]')?.innerText.trim() || '';
      const type = card.querySelector('[data-testid="job-type"]')?.innerText.trim() || '';
      const posted = card.querySelector('[data-testid="job-posted-time"]')?.innerText.trim() || '';
      return { title, company, location, type, posted };
    });
  });

  console.log(`✅ Extracted ${jobs.length} jobs`);

  // Save to CSV
  const csv = new ObjectsToCsv(jobs);
  await csv.toDisk('./jobs.csv');
  console.log("📂 Jobs saved to jobs.csv");

  await browser.close();
})();
