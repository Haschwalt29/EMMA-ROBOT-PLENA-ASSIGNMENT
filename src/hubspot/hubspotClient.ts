import axios, { AxiosInstance, AxiosResponse } from 'axios';
import config from '../config/env';
import logger from '../utils/logger';

export const hubspotClient: AxiosInstance = axios.create({
  baseURL: 'https://api.hubapi.com',
  headers: {
    'Authorization': `Bearer ${config.HUBSPOT_API_KEY}`,
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

hubspotClient.interceptors.request.use(
  (config) => {
    logger.debug(`🌐 HubSpot API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    logger.error('❌ HubSpot API Request Error:', error);
    return Promise.reject(error);
  }
);

hubspotClient.interceptors.response.use(
  (response: AxiosResponse) => {
      logger.debug(`✅ HubSpot API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      logger.error(`❌ HubSpot API Error: ${status} - ${JSON.stringify(data)}`);
      
      if (status === 401) {
        logger.error('🔐 HubSpot API: Unauthorized - Check your API key');
      } else if (status === 429) {
        logger.warn('⏰ HubSpot API: Rate limit exceeded');
      } else if (status >= 500) {
        logger.error('🚨 HubSpot API: Server error');
      }
    } else if (error.request) {
      logger.error('🌐 HubSpot API: Network error - No response received');
    } else {
      logger.error('❌ HubSpot API: Request setup error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export async function validateHubSpotConnection(): Promise<boolean> {
  try {
    logger.info('🔍 Validating HubSpot API connection...');
    
    const response = await hubspotClient.get('/crm/v3/objects/contacts?limit=1');
    
    if (response.status === 200) {
      logger.info('✅ HubSpot API connection validated successfully');
      return true;
    } else {
      logger.error(`❌ HubSpot API validation failed: ${response.status}`);
      return false;
    }
  } catch (error: any) {
    if (error.response?.status === 401) {
      logger.error('🔐 HubSpot API: Invalid API key. Please check your HUBSPOT_API_KEY in .env');
    } else {
      logger.error('❌ HubSpot API validation failed:', error.message);
    }
    return false;
  }
}

export async function createHubSpotContact(properties: {
  firstname: string;
  gender?: string;
}): Promise<any> {
  try {
    const response = await hubspotClient.post('/crm/v3/objects/contacts', {
      properties: properties
    });
    
    return response.data;
  } catch (error: any) {
    throw error;
  }
}

export function isHubSpotConfigured(): boolean {
  return !!(config.HUBSPOT_API_KEY && config.HUBSPOT_API_KEY.trim() !== '');
}

export default hubspotClient;
