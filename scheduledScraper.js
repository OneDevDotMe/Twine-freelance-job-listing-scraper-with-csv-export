const { chromium } = require('playwright');
const fs = require('fs');
const ObjectsToCsv = require('objects-to-csv');
const cron = require('node-cron');

async function saveCookies() {
  const browser = await chromium.launch({ headless: false });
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
}

async function scrapeJobs() {
  // Check if cookies file exists
  if (!fs.existsSync('cookies.json')) {
    console.log("❌ No cookies.json found. Running cookie save process first...");
    await saveCookies();
  }

  // Load cookies
  const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));

  // Launch browser
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  await context.addCookies(cookies);
  const page = await context.newPage();

  try {
    // Go to jobs page
    await page.goto('https://www.twine.net/jobs', { waitUntil: 'networkidle' });

    // Check if we're still logged in
    const isLoggedOut = await page.evaluate(() => {
      return document.body.textContent.includes('Sign in') || document.body.textContent.includes('Log in');
    });

    if (isLoggedOut) {
      console.log("🔄 Session expired. Getting new cookies...");
      await browser.close();
      await saveCookies();
      return await scrapeJobs(); // Retry with new cookies
    }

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

    // Create timestamp for the filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `jobs_${timestamp}.csv`;

    // Save to CSV
    const csv = new ObjectsToCsv(jobs);
    await csv.toDisk(`./${filename}`);
    console.log(`📂 Jobs saved to ${filename}`);

  } catch (error) {
    console.error('Error during scraping:', error);
  } finally {
    await browser.close();
  }
}

// Schedule the scraper to run every day at 9:00 AM
cron.schedule('0 9 * * *', async () => {
  console.log('🤖 Starting scheduled job scraping...');
  try {
    await scrapeJobs();
    console.log('✅ Scheduled scraping completed successfully');
  } catch (error) {
    console.error('❌ Error during scheduled scraping:', error);
  }
});

console.log('🕒 Job scraper scheduled to run every day at 9:00 AM');