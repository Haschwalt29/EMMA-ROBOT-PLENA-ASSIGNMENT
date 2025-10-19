import { Sequelize } from 'sequelize';
import config from './env';
import logger from '../utils/logger';

const sequelize = new Sequelize({
  host: config.DB_HOST,
  username: config.DB_USER,
  password: config.DB_PASS,
  database: config.DB_NAME,
  dialect: 'mysql',
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: true
  }
});

export async function connectDB(): Promise<void> {
  try {
    logger.info('🔌 Connecting to MySQL database...');
    
    await sequelize.authenticate();
    logger.info('✅ Connected to MySQL database successfully');
    
    await sequelize.sync({ alter: true });
    logger.info('📋 Database models synchronized');
    
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    throw new Error(`Database connection failed: ${error}`);
  }
}

export async function closeDB(): Promise<void> {
  try {
    await sequelize.close();
    logger.info('🔌 Database connection closed');
  } catch (error) {
    logger.error('❌ Error closing database connection:', error);
  }
}

export { sequelize };
export default sequelize;
