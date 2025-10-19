import { BabyName } from '../database/models/BabyName';
import { hubspotClient, createHubSpotContact, validateHubSpotConnection, isHubSpotConfigured } from './hubspotClient';
import logger from '../utils/logger';
import { sleep } from '../utils/wait';

interface SyncStats {
  total: number;
  synced: number;
  failed: number;
  skipped: number;
}

interface SyncSummary {
  stats: SyncStats;
  executionTime: number;
  timestamp: string;
}

export async function syncContactsToHubspot(): Promise<void> {
  const startTime = Date.now();
  
  try {
    logger.info('🚀 Starting HubSpot contact sync...');
    
    if (!isHubSpotConfigured()) {
      throw new Error('HubSpot API key not configured. Please set HUBSPOT_API_KEY in .env');
    }
    
    const isValid = await validateHubSpotConnection();
    if (!isValid) {
      throw new Error('HubSpot API connection validation failed');
    }
    
    logger.info('📊 Fetching contacts from database...');
    const contacts = await BabyName.findAll({
      where: {
        sync_status: 'pending'
      },
      limit: 30,
      order: [['id', 'ASC']]
    });
    
    if (contacts.length === 0) {
      logger.info('ℹ️ No pending contacts to sync');
      return;
    }
    
    logger.info(`📋 Found ${contacts.length} contacts to sync`);
    
    const stats: SyncStats = {
      total: contacts.length,
      synced: 0,
      failed: 0,
      skipped: 0
    };
    
    const retryQueue: BabyName[] = [];
    
    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i];
      
      try {
        logger.info(`🔄 Syncing contact ${i + 1}/${contacts.length}: ${contact.name} (${contact.sex})`);
        
        const hubspotContact = await createHubSpotContact({
          firstname: contact.name,
          gender: contact.sex === 'F' ? 'female' : 'male'
        });
        
        await contact.update({ sync_status: 'synced' });
        
        stats.synced++;
        logger.info(`✅ Synced ${contact.name} (${contact.sex}) - HubSpot ID: ${hubspotContact.id}`);
        
        const delay = 200 + Math.random() * 100;
        await sleep(delay);
        
      } catch (error: any) {
        logger.error(`❌ Failed to sync ${contact.name}: ${error.message}`);
        
        if (error.response?.status === 429) {
          logger.warn(`⏰ Rate limit exceeded for ${contact.name}. Adding to retry queue...`);
          retryQueue.push(contact);
          
          await sleep(10000);
        } else {
          await contact.update({ sync_status: 'failed' });
          stats.failed++;
        }
      }
    }
    
    if (retryQueue.length > 0) {
      logger.info(`🔄 Processing ${retryQueue.length} contacts from retry queue...`);
      
      for (const contact of retryQueue) {
        try {
          logger.info(`🔄 Retrying sync for: ${contact.name} (${contact.sex})`);
          
          const hubspotContact = await createHubSpotContact({
            firstname: contact.name,
            gender: contact.sex === 'F' ? 'female' : 'male'
          });
          
          await contact.update({ sync_status: 'synced' });
          stats.synced++;
          stats.failed--;
          
          logger.info(`✅ Retry successful for ${contact.name} - HubSpot ID: ${hubspotContact.id}`);
          
          await sleep(250);
          
        } catch (error: any) {
          logger.error(`❌ Retry failed for ${contact.name}: ${error.message}`);
          await contact.update({ sync_status: 'failed' });
          stats.failed++;
        }
      }
    }
    
    const executionTime = Date.now() - startTime;
    
    const summary: SyncSummary = {
      stats,
      executionTime,
      timestamp: new Date().toISOString()
    };
    
    logger.info('📊 HubSpot sync completed!');
    logger.info(`📈 Statistics:`);
    logger.info(`   • Total contacts: ${stats.total}`);
    logger.info(`   • Successfully synced: ${stats.synced}`);
    logger.info(`   • Failed: ${stats.failed}`);
    logger.info(`   • Skipped: ${stats.skipped}`);
    logger.info(`   • Execution time: ${(executionTime / 1000).toFixed(2)} seconds`);
    logger.info(`   • Success rate: ${((stats.synced / stats.total) * 100).toFixed(2)}%`);
    
    await saveSyncSummary(summary);
    
    logger.info('🎉 HubSpot contact sync completed successfully!');
    
  } catch (error) {
    logger.error('❌ HubSpot sync failed:', error);
    throw error;
  }
}

async function saveSyncSummary(summary: SyncSummary): Promise<void> {
  try {
    const fs = require('fs').promises;
    const path = require('path');
    
    const summaryPath = path.join(process.cwd(), 'data', 'hubspot-sync-summary.json');
    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
    
    logger.info(`📄 Sync summary saved to: ${summaryPath}`);
  } catch (error) {
    logger.error('❌ Failed to save sync summary:', error);
  }
}

export async function getSyncStats(): Promise<SyncStats> {
  try {
    const [total, synced, failed, pending] = await Promise.all([
      BabyName.count(),
      BabyName.count({ where: { sync_status: 'synced' } }),
      BabyName.count({ where: { sync_status: 'failed' } }),
      BabyName.count({ where: { sync_status: 'pending' } })
    ]);
    
    return {
      total,
      synced,
      failed,
      skipped: pending
    };
  } catch (error) {
    logger.error('❌ Failed to get sync stats:', error);
    throw error;
  }
}

export async function resetSyncStatus(): Promise<void> {
  try {
    logger.info('🔄 Resetting sync status for all contacts...');
    
    await BabyName.update(
      { sync_status: 'pending' },
      { where: {} }
    );
    
    logger.info('✅ Sync status reset completed');
  } catch (error) {
    logger.error('❌ Failed to reset sync status:', error);
    throw error;
  }
}
