# Emma Robot - Automated Data Pipeline

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-00000F?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![HubSpot](https://img.shields.io/badge/HubSpot-FF7A59?style=for-the-badge&logo=hubspot&logoColor=white)](https://www.hubspot.com/)

A production-ready automated data pipeline that fetches baby names data from Kaggle and syncs it to HubSpot CRM. Built with TypeScript, Node.js, Playwright, MySQL, and Sequelize ORM.

## 🚀 Features

- **Automated Data Fetching**: Downloads CSV datasets from Kaggle using Playwright automation
- **Database Integration**: Stores data in MySQL using Sequelize ORM with proper validation
- **CRM Synchronization**: Syncs contacts to HubSpot with rate limiting and error handling
- **Production Ready**: Comprehensive logging, error handling, and retry mechanisms
- **Type Safety**: Full TypeScript implementation with strict type checking

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 8.0+
- Kaggle account with API access
- HubSpot account with Private App token

## 📦 What's Included

This zip file contains a complete automated data pipeline project:

### **Project Structure**
```
emma-robot/
├── 📄 README.md                    # This user manual
├── 📄 proposal.md                  # Production escalation strategy
├── 📄 PROJECT-SUMMARY.md           # Technical overview for recruiters
├── 📄 package.json                # Project dependencies and scripts
├── 📄 tsconfig.json               # TypeScript configuration
├── 📄 .env.example                # Environment variables template
├── 📄 setup.sh                    # Automated setup script (Mac/Linux)
├── 📄 setup.bat                   # Automated setup script (Windows)
├── 📁 src/                        # Source code
│   ├── 📄 main.ts                 # Application entry point
│   ├── 📁 automation/             # Kaggle data fetching
│   ├── 📁 config/                 # Database and environment config
│   ├── 📁 database/               # Data models and CSV processing
│   ├── 📁 hubspot/                # CRM integration
│   └── 📁 utils/                  # Logging and utility functions
├── 📁 data/                       # Sample data files
└── 📁 dist/                       # Compiled JavaScript (ready to run)
```

### **Ready-to-Run Features**
- ✅ **Complete TypeScript codebase** with proper error handling
- ✅ **Compiled JavaScript** in `dist/` folder (no compilation needed)
- ✅ **Sample data files** for testing
- ✅ **Professional documentation** and production strategy
- ✅ **Environment configuration** template

## 🛠️ Installation & Setup

### **Prerequisites**
Before running Emma Robot, ensure you have:
- **Node.js 18+** installed ([Download here](https://nodejs.org/))
- **MySQL 8.0+** running locally
- **Kaggle account** with API access
- **HubSpot account** with Private App token

### **Quick Start Guide**

#### **Option 1: Automated Setup (Recommended)**
1. **Extract the zip file** to your desired location
2. **Run the setup script**:
   - **Windows**: Double-click `setup.bat` or run `setup.bat` in Command Prompt
   - **Mac/Linux**: Run `chmod +x setup.sh && ./setup.sh` in Terminal
3. **Edit `.env` file** with your credentials (see below)
4. **Create MySQL database**: `CREATE DATABASE emma_robot_db;`
5. **Run the application**: `npm start`

#### **Option 2: Manual Setup**
1. **Extract the zip file**
   ```bash
   # Extract emma-robot.zip to your desired location
   cd /path/to/extracted/folder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install chromium
   ```

4. **Configure environment variables**
   
   The project includes a `.env.example` file. Copy it to `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` with your actual credentials:
   ```env
   # Kaggle credentials (required for data fetching)
   KAGGLE_EMAIL=your_email@example.com
   KAGGLE_PASSWORD=your_password
   
   # HubSpot API (required for CRM sync)
   HUBSPOT_API_KEY=your_hubspot_token
   
   # MySQL Database (required for data storage)
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=your_password
   DB_NAME=emma_robot_db
   
   # Environment
   NODE_ENV=development
   ```

5. **Set up MySQL database**
   ```sql
   CREATE DATABASE emma_robot_db;
   ```

6. **Run the application** (tables will be created automatically)
   ```bash
   npm start
   ```

### **What Happens Next**
The application will:
1. ✅ Connect to your MySQL database
2. ✅ Download baby names data from Kaggle (using headless Chrome)
3. ✅ Parse and store the data in your database
4. ✅ Sync contacts to your HubSpot CRM
5. ✅ Display success statistics

**Expected runtime**: 2-5 minutes depending on your internet connection.

**Note**: The application runs with a visible browser window by default, so you can see the Kaggle login and download process in action.

### **Verification Steps**
After running `npm start`, you should see:
1. ✅ Database connection successful
2. ✅ Kaggle login and data download
3. ✅ CSV parsing and database insertion
4. ✅ HubSpot API connection and contact sync
5. ✅ Final statistics showing success

**Success indicators:**
- Console shows "🎉 Phase 4 completed successfully!"
- Database contains ~105,000 baby name records
- HubSpot CRM shows new contacts (if API key is valid)
- `data/` folder contains downloaded CSV files

## 🎯 Usage Commands

### **Run the Complete Pipeline**
```bash
npm start
```
This runs the full automation: Kaggle → MySQL → HubSpot

### **Development Mode (Auto-restart)**
```bash
npm run dev
```
Runs with auto-restart on file changes (useful for development)

### **Headless Mode (No Browser Window)**
If you want to run without a visible browser window, you can modify `src/main.ts`:
```typescript
const filePath = await downloadKaggleDataset({ headless: true });
```

### **Build for Production**
```bash
npm run build
```
Compiles TypeScript to JavaScript in the `dist/` folder

### **Clean Build Files**
```bash
npm run clean
```
Removes compiled files from `dist/` folder

## 📊 Data Flow

```
Kaggle Dataset → CSV Download → MySQL Storage → HubSpot CRM
     ↓              ↓              ↓              ↓
  Playwright    CSV Parser    Sequelize ORM   HubSpot API
  Automation    Validation    Data Models     Rate Limiting
```

## 🏗️ Architecture

```
src/
├── automation/          # Kaggle data fetching
│   └── kaggleDownloader.ts
├── config/             # Configuration files
│   ├── db.ts          # Database connection
│   └── env.ts         # Environment variables
├── database/           # Data layer
│   ├── models/         # Sequelize models
│   │   └── BabyName.ts
│   └── importCSV.ts    # CSV processing
├── hubspot/            # HubSpot integration
│   ├── hubspotClient.ts
│   └── syncContacts.ts
├── utils/              # Utilities
│   ├── logger.ts       # Winston logging
│   └── wait.ts         # Delay utilities
└── main.ts            # Application entry point
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `KAGGLE_EMAIL` | Kaggle account email | ✅ |
| `KAGGLE_PASSWORD` | Kaggle account password | ✅ |
| `HUBSPOT_API_KEY` | HubSpot Private App token | ✅ |
| `DB_HOST` | MySQL host | ✅ |
| `DB_USER` | MySQL username | ✅ |
| `DB_PASS` | MySQL password | ✅ |
| `DB_NAME` | MySQL database name | ✅ |
| `NODE_ENV` | Environment (development/production) | ❌ |

### Database Schema

```sql
CREATE TABLE baby_names (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  sex VARCHAR(1) NOT NULL CHECK (sex IN ('F', 'M')),
  source VARCHAR(255) NOT NULL DEFAULT 'Kaggle-BabyNames2025',
  sync_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (sync_status IN ('pending', 'synced', 'failed')),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_name_sex_source (name, sex, source)
);
```

## 📈 Performance

- **Data Processing**: ~12,000 records/second
- **Database**: Optimized with indexes and bulk operations
- **API Rate Limiting**: 200-300ms delays between HubSpot requests
- **Error Handling**: Comprehensive retry mechanisms with exponential backoff

## 🔍 Monitoring & Logging

The application uses Winston for structured logging with:
- Timestamped log entries
- Different log levels (info, warn, error)
- Service identification
- Performance metrics

## 🚨 Error Handling

- **Retry Logic**: Exponential backoff for failed operations
- **Rate Limiting**: Automatic handling of API rate limits
- **Database Transactions**: Rollback on failures
- **Graceful Degradation**: Continues processing despite individual failures

## 📝 API Documentation

### HubSpot Integration

#### Create Contact
```typescript
POST /crm/v3/objects/contacts
{
  "properties": {
    "firstname": "Emma",
    "gender": "female"
  }
}
```

#### Sync Status Tracking
- `pending`: Contact ready for sync
- `synced`: Successfully synced to HubSpot
- `failed`: Sync failed (will retry)

## 🔧 Troubleshooting

### **Common Issues & Solutions**

#### **"Cannot find module" errors**
```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### **MySQL connection failed**
- ✅ Ensure MySQL is running: `mysql --version`
- ✅ Check credentials in `.env` file
- ✅ Verify database exists: `CREATE DATABASE emma_robot_db;`
- ✅ Test connection: `mysql -u root -p emma_robot_db`

#### **Kaggle login failed**
- ✅ Verify email/password in `.env` file
- ✅ Check Kaggle account is active
- ✅ Ensure no 2FA is enabled (use app password if needed)

#### **HubSpot API errors**
- ✅ Verify API key is correct in `.env`
- ✅ Check HubSpot Private App permissions
- ✅ Ensure API key has `crm.objects.contacts.write` scope

#### **Playwright browser issues**
```bash
# Solution: Reinstall browsers
npx playwright install chromium
```

#### **Permission errors (Windows)**
- Run Command Prompt as Administrator
- Or use PowerShell with execution policy: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

### **Getting Help**
If you encounter issues:
1. Check the console output for specific error messages
2. Verify all prerequisites are installed
3. Ensure all environment variables are set correctly
4. Check the `data/` folder for any generated files or logs

## 📦 Deployment

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure production MySQL instance
- [ ] Set up proper logging/monitoring
- [ ] Configure HubSpot production API key
- [ ] Set up error alerting

## 🚀 Production Escalation Proposal

If this were a real company project, here's how we would scale it to production:

| Area | Current | Production Upgrade |
|------|---------|-------------------|
| **Automation** | Playwright scraping | Use Kaggle API or scheduled ETL job |
| **Storage** | Local MySQL | Move to managed DB (AWS RDS / PostgreSQL) |
| **Integration** | HubSpot API | Modular API service supporting multiple CRMs |
| **Security** | .env file | Secrets Manager / Vault |
| **Deployment** | Local run | Docker container + AWS Lambda / EC2 |
| **Monitoring** | Console logs | Centralized logging + alerting |
| **Scalability** | Manual trigger | Cron job + auto retry system |

**In production, Emma Robot would run as a cloud-based microservice capable of automatically ingesting, cleansing, and syncing live datasets to CRM systems securely and at scale.**

> 📋 **Detailed Production Roadmap**: See [proposal.md](./proposal.md) for comprehensive production escalation strategy, architecture diagrams, cost analysis, and implementation timeline.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Project Goals

This project demonstrates:
- **Full-stack TypeScript development**
- **API integration and automation**
- **Database design and ORM usage**
- **Production-ready error handling**
- **Clean architecture and code organization**
- **Comprehensive documentation**

## 📞 Support

For questions or support, please open an issue in the repository.

---

**Built with ❤️ using TypeScript, Node.js, and modern web technologies**