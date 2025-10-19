/**
 * @fileoverview Emma Robot - Main Application Entry Point
 * 
 * This module orchestrates the complete data pipeline workflow:
 * 1. Database connection establishment
 * 2. Kaggle dataset download and extraction
 * 3. CSV data processing and database import
 * 4. HubSpot CRM synchronization
 * 5. Performance reporting and cleanup
 * 
 * @author Emma Robot Development Team
 * @version 1.0.0
 * @since 2025-01-01
 */

import logger from './utils/logger';
import config from './config/env';
import { connectDB, closeDB } from './config/db';
import { downloadKaggleDataset } from './automation/kaggleDownloader';
import { importBabyNames, displaySampleData } from './database/importCSV';
import { syncContactsToHubspot, getSyncStats } from './hubspot/syncContacts';
import * as fs from 'fs';
import * as path from 'path';
import AdmZip from 'adm-zip';

/**
 * Extracts a ZIP file and locates the main CSV dataset file
 * 
 * @param zipPath - Path to the downloaded ZIP file
 * @returns Path to the extracted CSV file
 * @throws {Error} If no CSV file is found in the ZIP archive
 * 
 * @example
 * ```typescript
 * const csvPath = extractZipFile('/path/to/dataset.zip');
 * console.log(`CSV extracted to: ${csvPath}`);
 * ```
 */
function extractZipFile(zipPath: string): string {
  logger.info('📦 Extracting ZIP file...');
  
  const zip = new AdmZip(zipPath);
  const extractPath = path.join(path.dirname(zipPath), 'extracted');
  
  if (!fs.existsSync(extractPath)) {
    fs.mkdirSync(extractPath, { recursive: true });
  }
  
  zip.extractAllTo(extractPath, true);
  
  const entries = zip.getEntries();
  logger.info(`📁 Extracted ${entries.length} files:`);
  
  let csvFilePath = '';
  for (const entry of entries) {
    logger.info(`   • ${entry.entryName} (${(entry.header.size / 1024 / 1024).toFixed(2)} MB)`);
    if (entry.entryName.endsWith('.csv') && entry.entryName.includes('full')) {
      csvFilePath = path.join(extractPath, entry.entryName);
    }
  }
  
  if (!csvFilePath) {
    throw new Error('No CSV file found in ZIP archive');
  }
  
  logger.info(`✅ Using CSV file: ${csvFilePath}`);
  return csvFilePath;
}

/**
 * Main application entry point that orchestrates the complete data pipeline
 * 
 * This function executes the following workflow:
 * 1. Establishes database connection
 * 2. Downloads Kaggle dataset using web automation
 * 3. Extracts and processes CSV data
 * 4. Imports data into MySQL database
 * 5. Synchronizes contacts to HubSpot CRM
 * 6. Reports final statistics and cleanup
 * 
 * @async
 * @function main
 * @returns {Promise<void>} Resolves when pipeline completes successfully
 * 
 * @throws {Error} If any critical step fails (database connection, download, sync)
 * 
 * @example
 * ```typescript
 * // Run the complete pipeline
 * await main();
 * ```
 */
async function main() {
  logger.info('Emma Robot Initialized ✅');
  logger.info(`Environment: ${config.NODE_ENV}`);
  
  try {
    await connectDB();
    
    logger.info('Starting Kaggle dataset download...');
    const zipPath = await downloadKaggleDataset({ headless: false });
    logger.info(`✅ Kaggle ZIP downloaded at: ${zipPath}`);
    
    const csvPath = extractZipFile(zipPath);
    
    logger.info('📥 Importing records into database...');
    await importBabyNames(csvPath);
    
    await displaySampleData(5);
    
    logger.info('🚀 Starting HubSpot contact sync...');
    await syncContactsToHubspot();
    
    const syncStats = await getSyncStats();
    logger.info('📊 Final Sync Statistics:');
    logger.info(`   • Total contacts: ${syncStats.total}`);
    logger.info(`   • Synced to HubSpot: ${syncStats.synced}`);
    logger.info(`   • Failed: ${syncStats.failed}`);
    logger.info(`   • Pending: ${syncStats.skipped}`);
    
    logger.info('🎉 Phase 4 completed successfully!');
    
  } catch (error) {
    logger.error('❌ Phase 4 failed:', error);
    logger.info('💡 Tip: Check database connection and HubSpot API key in .env file');
    process.exit(1);
  } finally {
    await closeDB();
  }
}

main().catch((error) => {
  logger.error('Startup failed:', error);
  process.exit(1);
});
