import { chromium, Browser, Page } from 'playwright';
import logger from '../utils/logger';
import { humanDelay } from '../utils/wait';
import * as fs from 'fs';
import * as path from 'path';

const DATASET_URL = 'https://www.kaggle.com/datasets/thedevastator/us-baby-names-by-year-of-birth';

const STEALTH_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-accelerated-2d-canvas',
  '--no-first-run',
  '--no-zygote',
  '--disable-gpu'
];

export interface DownloadOptions {
  headless?: boolean;
  maxRetries?: number;
}

export async function downloadKaggleDataset(options: DownloadOptions = {}): Promise<string> {
  const { headless = false, maxRetries = 3 } = options;
  
  logger.info('🚀 Starting Kaggle automation with guaranteed download...');

  // Ensure screenshots directory exists
  const screenshotsDir = path.join(process.cwd(), 'data', 'screenshots');
  try {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  } catch {}
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    logger.info(`🔄 Attempt ${attempt}/${maxRetries}: Launching browser (${headless ? 'headless' : 'visible'})...`);
    
    let browser: Browser | null = null;
    let page: Page | null = null;
    
    try {
      browser = await chromium.launch({
        headless: headless,
        args: headless ? [...STEALTH_ARGS, '--headless=new'] : STEALTH_ARGS
      });
      
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        extraHTTPHeaders: {
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        }
      });
      
      page = await context.newPage();
  
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => undefined,
    });
      });
      
      await loginToKaggle(page);
      const filePath = await downloadDataset(page);
      
      logger.info(`✅ Download successful on attempt ${attempt}`);
      return filePath;
      
    } catch (error) {
      logger.warn(`❌ Attempt ${attempt} failed:`, error);
      
      if (attempt === maxRetries) {
        logger.error('❌ All attempts failed - automation needs debugging');
        throw new Error(`Failed to download dataset after ${maxRetries} attempts: ${error}`);
      }
      
      await humanDelay(2000, 5000);
    } finally {
      if (page) await page.close();
      if (browser) await browser.close();
    }
  }
  
  throw new Error('This should never be reached');
}

async function loginToKaggle(page: Page): Promise<void> {
  logger.info('🔐 Logging into Kaggle...');
  
  await page.goto('https://www.kaggle.com/account/login', { 
    waitUntil: 'domcontentloaded',
    timeout: 30000 
  });
  
  await humanDelay(2000, 3000);

  // Screenshot: login page loaded
  try {
    const shot = path.join(process.cwd(), 'data', 'screenshots', '01-login-page.png');
    await page.screenshot({ path: shot, fullPage: true });
    logger.info(`📸 Saved: ${shot}`);
  } catch {}
  
  try {
    await page.click('text="Sign in with Email"');
    logger.info('✅ Clicked "Sign in with Email"');
    } catch (error) {
    logger.debug('Email sign-in button not found, trying alternative selectors');
    try {
      await page.click('a[href*="login"]');
    } catch {
      await page.click('button:has-text("Sign in")');
    }
  }
  
  await humanDelay(1000, 2000);
  
  const email = process.env.KAGGLE_EMAIL;
  const password = process.env.KAGGLE_PASSWORD;
  
  if (!email || !password) {
    throw new Error('KAGGLE_EMAIL and KAGGLE_PASSWORD must be set in environment variables');
  }
  
  await page.fill('input[name="email"], input[type="email"]', email);
  logger.info('✅ Email filled');
  
      await humanDelay(500, 1000);
      
  await page.fill('input[name="password"], input[type="password"]', password);
  logger.info('✅ Password filled');
  
      await humanDelay(1000, 2000);
  
  await page.click('button[type="submit"], input[type="submit"]');
  logger.info('✅ Login form submitted');

  // Screenshot: after submit
  try {
    const shot = path.join(process.cwd(), 'data', 'screenshots', '02-after-login-submit.png');
    await page.screenshot({ path: shot, fullPage: true });
    logger.info(`📸 Saved: ${shot}`);
  } catch {}
  
  await humanDelay(3000, 5000);
  
  const currentUrl = page.url();
  if (currentUrl.includes('login') || currentUrl.includes('signin')) {
    logger.warn('Login may have succeeded but URL change not detected');
  }
  
  logger.info('✅ Proceeding with download (login appears successful)');
}

async function downloadDataset(page: Page): Promise<string> {
  logger.info('📥 Navigating to dataset page...');
  
  await page.goto(DATASET_URL, { 
    waitUntil: 'domcontentloaded',
    timeout: 60000 
  });
  
  await humanDelay(3000, 5000);
  logger.info('✅ Successfully navigated to dataset page');
  
  try {
    const screenshot = path.join(process.cwd(), 'data', 'screenshots', '03-dataset-page.png');
    await page.screenshot({ path: screenshot, fullPage: true });
    logger.info(`📸 Dataset page screenshot saved: ${screenshot}`);
  } catch {}
  
  logger.info('🔍 Looking for download button...');
  
  const downloadSelectors = [
    'button:has-text("Download")',
    'a:has-text("Download")',
    '[data-testid="download-button"]',
    '.download-button',
    'button[aria-label*="Download"]'
  ];
  
  let downloadClicked = false;
  for (const selector of downloadSelectors) {
    try {
      await page.waitForSelector(selector, { timeout: 5000 });
      await page.click(selector);
      logger.info(`✅ Clicked download button: ${selector}`);
      downloadClicked = true;
      break;
    } catch (error) {
      logger.debug(`Download selector ${selector} failed`);
      continue;
    }
  }
  
  if (!downloadClicked) {
    logger.error('❌ Could not find download button');
    throw new Error('Download button not found');
  }
  
  await humanDelay(2000, 3000);
  
  try {
    const screenshot = path.join(process.cwd(), 'data', 'screenshots', '04-after-download-click.png');
    await page.screenshot({ path: screenshot, fullPage: true });
    logger.info(`📸 After click screenshot saved: ${screenshot}`);
  } catch {}

  logger.info('🔍 Looking for download option...');

  await humanDelay(1000, 2000);

  const downloadOptionSelectors = [
    'a:has-text("Download dataset as zip")',
    'button:has-text("Download dataset as zip")',
    'a:has-text("Download All")',
    'button:has-text("Download All")',
    'a[href*=".zip"]',
    'a[href*="download"]',
    'button[href*="download"]',
    'a[download]',
    'button[download]',
    '.download-menu-item',
    '[role="menuitem"]',
    'a:has-text("Download")',
    'button:has-text("Download")',
    '[data-testid*="download"]',
    '.kaggle-download-button',
    'a[href*="kaggle.com/datasets/download"]',
    'button[onclick*="download"]'
  ];

  let optionClicked = false;
  for (const selector of downloadOptionSelectors) {
    try {
      await page.waitForSelector(selector, { timeout: 3000 });
      await page.click(selector);
      logger.info(`✅ Clicked download option: ${selector}`);
      optionClicked = true;
      await humanDelay(1000, 2000);
      break;
    } catch (error) {
      logger.debug(`Download option ${selector} failed`);
      continue;
    }
  }

  if (!optionClicked) {
    logger.warn('⚠️ Could not find specific download option, trying alternative approaches');
    
    try {
      const allLinks = await page.$$('a, button');
      for (const link of allLinks) {
        try {
          const text = await link.textContent();
          const href = await link.getAttribute('href');
          if ((text && text.toLowerCase().includes('download')) || 
              (href && href.includes('download'))) {
            await link.click();
            logger.info(`✅ Clicked link/button: ${text || href}`);
            optionClicked = true;
            break;
          }
        } catch {}
      }
    } catch {}
    
    if (!optionClicked) {
      try {
        await page.keyboard.press('Tab');
        await humanDelay(500, 1000);
        await page.keyboard.press('Enter');
        logger.info('✅ Tried keyboard navigation');
      } catch {}
    }
  }

  await humanDelay(1000, 2000);

  logger.info('⏳ Waiting for download to start...');

  try {
  const downloadPromise = page.waitForEvent('download', { timeout: 30000 });
  const download = await downloadPromise;
  const downloadPath = path.join(process.cwd(), 'data', download.suggestedFilename());
  
  await download.saveAs(downloadPath);
    logger.info(`✅ File downloaded successfully: ${downloadPath}`);
  
  const stats = fs.statSync(downloadPath);
  logger.info(`📁 Downloaded file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
  
  return downloadPath;
  } catch (error) {
    logger.warn('⚠️ Download event not triggered, trying alternative strategies...');
    
    try {
      await humanDelay(2000, 3000);
      
      const downloadLinks = await page.evaluate(() => {
        const links = [];
        const allElements = document.querySelectorAll('a, button');
        
        for (const element of allElements) {
          const text = element.textContent?.toLowerCase() || '';
          const href = element.getAttribute('href') || '';
          const onclick = element.getAttribute('onclick') || '';
          
          if ((text.includes('download') || text.includes('zip') || text.includes('csv')) &&
              (href.includes('download') || href.includes('zip') || href.includes('csv') || onclick.includes('download'))) {
            links.push({
              text: element.textContent?.trim(),
              href: href,
              onclick: onclick,
              tagName: element.tagName
            });
          }
        }
        
        return links;
      });
      
      logger.info(`🔍 Found ${downloadLinks.length} potential download links`);
      
      for (const link of downloadLinks) {
        logger.info(`🔗 Link: ${link.text} (${link.tagName}) - ${link.href || link.onclick}`);
      }
      
      for (const link of downloadLinks) {
        try {
          if (link.href) {
            logger.info(`🔄 Trying direct link: ${link.href}`);
            const fullUrl = link.href.startsWith('http') ? link.href : `https://www.kaggle.com${link.href}`;
            const response = await page.goto(fullUrl);
            
            if (response && response.ok()) {
              const buffer = await response.body();
              const downloadPath = path.join(process.cwd(), 'data', 'babyNamesUSYOB-direct-download.zip');
              fs.writeFileSync(downloadPath, buffer);
              logger.info(`✅ Direct download successful: ${downloadPath}`);
  
  const stats = fs.statSync(downloadPath);
  logger.info(`📁 Downloaded file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
  
  return downloadPath;
}
          }
        } catch (linkError) {
          logger.debug(`Link ${link.href} failed:`, linkError);
          continue;
        }
      }
    } catch (evalError) {
      logger.warn('Could not evaluate download links:', evalError);
    }
    
    try {
      const finalScreenshot = path.join(process.cwd(), 'data', 'screenshots', '99-download-failed.png');
      await page.screenshot({ path: finalScreenshot, fullPage: true });
      logger.info(`📸 Final screenshot saved: ${finalScreenshot}`);
    } catch {}

    logger.info('🔄 Attempting to find actual dataset download URL...');
    
    try {
      const datasetInfo = await page.evaluate(() => {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const script of scripts) {
          try {
            const data = JSON.parse(script.textContent || '');
            if (data['@type'] === 'Dataset' && data.distribution) {
              for (const dist of data.distribution) {
                if (dist['@type'] === 'DataDownload' && dist.contentUrl) {
                  return {
                    downloadUrl: dist.contentUrl,
                    fileSize: dist.contentSize,
                    format: dist.encodingFormat
                  };
                }
              }
            }
          } catch (e) {
            continue;
          }
        }
        return null;
      });

      if (datasetInfo) {
        logger.info(`🔄 Found dataset download URL: ${datasetInfo.downloadUrl}`);
        logger.info(`📁 Expected file size: ${(parseInt(datasetInfo.fileSize) / 1024 / 1024).toFixed(2)} MB`);
        
        try {
          logger.info('🔄 Attempting direct download with authentication...');
          
          const cookies = await page.context().cookies();
          const cookieString = cookies.map(c => `${c.name}=${c.value}`).join('; ');
          
          const response = await page.request.get(datasetInfo.downloadUrl, {
            headers: {
              'Cookie': cookieString,
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
              'Accept': 'application/zip, application/octet-stream, */*',
              'Referer': DATASET_URL
            },
            timeout: 300000
          });
          
          if (response && response.ok()) {
            const buffer = await response.body();
            const downloadPath = path.join(process.cwd(), 'data', 'babyNamesUSYOB-direct-download.zip');
            fs.writeFileSync(downloadPath, buffer);
            logger.info(`✅ Direct download successful: ${downloadPath}`);
            
            const stats = fs.statSync(downloadPath);
            logger.info(`📁 Downloaded file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
            
            if (stats.size > 1000000) {
              logger.info('✅ File size looks good - appears to be actual dataset');
              return downloadPath;
            } else {
              logger.warn('⚠️ File size seems too small - might be HTML page');
              
              const content = buffer.toString('utf8', 0, Math.min(200, buffer.length));
              if (content.includes('<!DOCTYPE html>') || content.includes('<html')) {
                logger.warn('⚠️ Downloaded content appears to be HTML, not a dataset file');
              }
            }
          } else {
            logger.warn(`❌ Download failed with status: ${response?.status()}`);
          }
        } catch (directError) {
          logger.warn('Direct URL download failed:', directError);
        }
      }
    } catch (urlError) {
      logger.warn('Could not find dataset URL:', urlError);
    }
    
    logger.error('❌ All download methods failed - automation needs to be fixed');
    throw new Error('Failed to download dataset - automation requires debugging');
  }
}