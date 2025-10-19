import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';
import { BabyName } from './models/BabyName';
import logger from '../utils/logger';

interface CSVRow {
  YearOfBirth: string;
  Name: string;
  Sex: string;
  Number: string;
}

interface ProcessedRow {
  name: string;
  sex: string;
  source: string;
  sync_status: string;
}

async function parseCSVFile(filePath: string): Promise<ProcessedRow[]> {
  return new Promise((resolve, reject) => {
    const results: ProcessedRow[] = [];
    let rowCount = 0;
    let validRowCount = 0;

    logger.info(`📖 Reading CSV file: ${filePath}`);

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row: CSVRow) => {
        rowCount++;
        
        const name = row.Name?.trim();
        const sex = row.Sex?.trim();
        
        if (name && sex && name.length > 0 && sex.length > 0) {
          const normalizedSex = sex.toUpperCase() === 'M' ? 'M' : 
                               sex.toUpperCase() === 'F' ? 'F' :
                               sex.toLowerCase() === 'male' ? 'M' :
                               sex.toLowerCase() === 'female' ? 'F' : sex;
          
          results.push({
            name: name,
            sex: normalizedSex,
            source: 'Kaggle-BabyNames2025',
            sync_status: 'pending'
          });
          
          validRowCount++;
        }
        
        if (rowCount % 100000 === 0) {
          logger.info(`📊 Processed ${rowCount.toLocaleString()} rows, ${validRowCount.toLocaleString()} valid`);
        }
      })
      .on('end', () => {
        logger.info(`✅ CSV parsing completed: ${rowCount.toLocaleString()} total rows, ${validRowCount.toLocaleString()} valid rows`);
        resolve(results);
      })
      .on('error', (error) => {
        logger.error('❌ Error parsing CSV:', error);
        reject(error);
      });
  });
}

function removeDuplicates(data: ProcessedRow[]): ProcessedRow[] {
  logger.info('🔄 Removing duplicate entries...');
  
  const uniqueMap = new Map<string, ProcessedRow>();
  
  data.forEach(row => {
    const key = `${row.name.toLowerCase()}-${row.sex}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, row);
    }
  });
  
  const uniqueData = Array.from(uniqueMap.values());
  logger.info(`📊 Duplicates removed: ${data.length.toLocaleString()} → ${uniqueData.length.toLocaleString()} unique entries`);
  
  return uniqueData;
}

async function bulkInsertData(data: ProcessedRow[]): Promise<number> {
  const batchSize = 1000;
  let totalInserted = 0;
  
  logger.info(`💾 Starting bulk insert of ${data.length.toLocaleString()} records...`);
  
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    
    try {
      const result = await BabyName.bulkCreate(batch, {
        ignoreDuplicates: true,
        validate: true
      });
      
      totalInserted += result.length;
      
      if (Math.floor(i / batchSize) % 10 === 0) {
        logger.info(`📊 Inserted ${totalInserted.toLocaleString()}/${data.length.toLocaleString()} records`);
      }
      
    } catch (error) {
      logger.error(`❌ Error inserting batch ${Math.floor(i / batchSize) + 1}:`, error);
      throw error;
    }
  }
  
  return totalInserted;
}

export async function importBabyNames(csvPath: string): Promise<void> {
  const startTime = Date.now();
  
  try {
    logger.info('📥 Starting CSV import process...');
    
    if (!fs.existsSync(csvPath)) {
      throw new Error(`CSV file not found: ${csvPath}`);
    }
    
    const stats = fs.statSync(csvPath);
    logger.info(`📁 File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    
    const rawData = await parseCSVFile(csvPath);
    const uniqueData = removeDuplicates(rawData);
    const insertedCount = await bulkInsertData(uniqueData);
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    logger.info(`✅ Import completed successfully!`);
    logger.info(`📊 Statistics:`);
    logger.info(`   • Total records processed: ${rawData.length.toLocaleString()}`);
    logger.info(`   • Unique records: ${uniqueData.length.toLocaleString()}`);
    logger.info(`   • Records inserted: ${insertedCount.toLocaleString()}`);
    logger.info(`   • Duration: ${duration.toFixed(2)} seconds`);
    logger.info(`   • Rate: ${(insertedCount / duration).toFixed(0)} records/second`);
    
  } catch (error) {
    logger.error('❌ CSV import failed:', error);
    throw error;
  }
}

export async function displaySampleData(limit: number = 5): Promise<void> {
  try {
    logger.info(`🔍 Fetching top ${limit} records from baby_names table...`);
    
    const sampleData = await BabyName.findAll({
      limit: limit,
      order: [['id', 'ASC']]
    });
    
    logger.info('📋 Sample data:');
    sampleData.forEach((record, index) => {
      logger.info(`   ${index + 1}. ID: ${record.id}, Name: "${record.name}", Sex: ${record.sex}, Source: ${record.source}`);
    });
    
    const totalCount = await BabyName.count();
    logger.info(`📊 Total records in database: ${totalCount.toLocaleString()}`);
    
  } catch (error) {
    logger.error('❌ Error fetching sample data:', error);
    throw error;
  }
}
