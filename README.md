# Twine Job Scraper

An automated tool to scrape job listings from Twine.net. This scraper supports both scheduled and manual operation modes, with built-in handling for browser detection.

## Prerequisites

- Node.js (v14 or higher)
- NPM (Node Package Manager)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

There are two main approaches to running the scraper:

### Approach 1: Scheduled Automated Scraping

This approach runs the scraper automatically every day at 9:00 AM:

```bash
npm start
```

The scheduled scraper will:
- Automatically check and handle cookie authentication
- Scrape jobs daily at 9:00 AM
- Save results to timestamped CSV files
- Handle session expiration automatically

### Approach 2: Manual Scraping

For manual control or if you encounter browser detection issues:

1. First, save your login cookies:
   ```bash
   node saveCookies.js
   ```
   - You'll have 60 seconds to log in manually
   - This helps bypass browser detection

2. Then scrape jobs:
   ```bash
   node scrapeJobs.js
   ```

## Anti-Detection Measures

If Twine detects and blocks automated access:

1. The script uses `headless: false` mode to appear more like a real browser
2. Manual cookie saving helps bypass detection
3. The scraper includes delays between actions to mimic human behavior
4. Session handling automatically refreshes expired cookies

## Output

- Scheduled mode: Creates timestamped files (e.g., `jobs_2024-01-20T09-00-00.csv`)
- Manual mode: Creates `jobs.csv`

## Troubleshooting

1. If login fails:
   - Try the manual cookie saving approach
   - Increase the login timeout in `saveCookies.js`
   - Clear your browser cache and cookies

2. If scraping fails:
   - Check your internet connection
   - Verify your Twine.net account is active
   - Try running in manual mode first

## Notes

- Keep the terminal open for scheduled scraping
- Consider using a process manager (like PM2) for 24/7 operation
- Respect Twine.net's terms of service and rate limits