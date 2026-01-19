# Debari Spa - Hybrid Offline-First Architecture

## Overview
A three-tier architecture supporting both online website and offline booking operations.

## System Architecture

### 1. Data Storage Layers

#### **Sanity (Master Content Store)**
```
Role: Content Management System (Online)
Data:
├── site_settings (title, logo, description)
├── services (service descriptions, pricing, images)
├── staff (profiles, specialties, photos)
├── blog_posts (content marketing)
└── media (images, videos)

Access: Online only
Purpose: Content management for website
```

#### **SQLite (Local Database - RECOMMENDED)**
```
Role: Offline-first operational database
Data:
├── services (synced from Sanity)
├── staff (synced from Sanity) 
├── clients (local only)
├── appointments (offline booking)
├── availability (staff schedules)
├── financial_records (payments, invoices)
└── sync_status (tracking sync state)

Access: Offline/Online
Purpose: Core business operations
Storage: Local file (debari.db)
```

#### **PostgreSQL (Cloud Backup/Analytics)**
```
Role: Online backup and business intelligence
Data:
├── booking_history (synced from SQLite)
├── financial_reports (synced from SQLite)
├── client_records (synced from SQLite)
├── analytics_data (business metrics)
└── audit_logs (change tracking)

Access: Online only
Purpose: Data backup, reporting, analytics
Provider: Supabase/Railway/Neon
```

### 2. Application Layers

#### **Website (Next.js)**
```
Platform: Web (Vercel/Netlify)
URL: yoursite.com
Data Sources: Sanity only
Features:
├── Service listings
├── Staff profiles
├── Blog
├── Contact forms
└── Basic booking inquiries
```

#### **Admin Panel (Electron)**
```
Platform: Desktop App (.exe/.dmg/.AppImage)
Data Sources: SQLite + Sanity + PostgreSQL
Features:
├── Offline booking management
├── Client management
├── Staff scheduling
├── Financial tracking
├── Content management (sync to Sanity)
└── Reporting/Analytics
```

## Data Flow & Synchronization

### SQLite vs IndexedDB Comparison

| Feature | SQLite | IndexedDB |
|---------|--------|-----------|
| **Performance** | ⭐⭐⭐⭐⭐ Native, very fast | ⭐⭐⭐ Browser-based |
| **Storage Size** | ⭐⭐⭐⭐⭐ No practical limit | ⭐⭐⭐ Browser quota limits |
| **Query Power** | ⭐⭐⭐⭐⭐ Full SQL support | ⭐⭐ Limited query options |
| **Transactions** | ⭐⭐⭐⭐⭐ ACID compliance | ⭐⭐⭐ Basic transactions |
| **Backup/Export** | ⭐⭐⭐⭐⭐ Simple file copy | ⭐⭐ Complex export process |
| **Offline Access** | ⭐⭐⭐⭐⭐ Always available | ⭐⭐⭐⭐⭐ Always available |
| **Cross-platform** | ⭐⭐⭐⭐⭐ Electron compatible | ⭐⭐⭐⭐ Browser only |

**RECOMMENDATION: SQLite** for better performance, unlimited storage, and powerful SQL queries.

### Auto-Sync Strategy

#### **Sync Schedule**
```typescript
Sync Triggers:
├── App startup (immediate)
├── Every 15 minutes (background)
├── Before/after booking operations
├── Manual trigger button
└── Network reconnection
```

#### **Sync Flow**
```
1. Sanity → SQLite (Content Sync)
   ├── services: Pull latest service data
   ├── staff: Pull latest staff profiles  
   └── site_settings: Pull latest settings

2. SQLite → PostgreSQL (Backup Sync)
   ├── appointments: Push new bookings
   ├── clients: Push new client data
   ├── financial_records: Push payment data
   └── analytics: Push usage metrics

3. Conflict Resolution
   ├── Timestamp-based (latest wins)
   ├── Manual resolution for critical conflicts
   └── Audit log for tracking changes
```

## Backend Technology Stack

### **Web Backend (Next.js API Routes)**
```typescript
Framework: Next.js 15 API Routes
Database: Sanity (read-only)
Purpose: Website content delivery

Endpoints:
├── /api/services (fetch from Sanity)
├── /api/staff (fetch from Sanity)
├── /api/blog (fetch from Sanity)
└── /api/contact (form submission)
```

### **Electron Backend (Local Services)**
```typescript
Framework: Node.js (within Electron)
Database: SQLite + HTTP clients
Purpose: Offline operations + sync

Services:
├── BookingService (SQLite operations)
├── SanitySync (pull content)
├── PostgresSync (push data)
├── FinancialService (payments/invoicing)
└── ReportingService (analytics)
```

### **Cloud Backend (PostgreSQL)**
```typescript
Platform: Supabase/Railway/Neon
Database: PostgreSQL 15+
Purpose: Data backup, analytics, reporting

API Features:
├── REST API (auto-generated)
├── Real-time subscriptions
├── Row Level Security (RLS)
├── Database functions
└── Analytics dashboard
```

## Auto-Sync Implementation

### **Libraries & Tools**

#### **SQLite Integration**
```bash
npm install sqlite3 better-sqlite3
npm install @types/better-sqlite3
```

#### **Sync Management**
```bash
npm install p-queue           # Queue management
npm install node-cron         # Scheduled tasks  
npm install connectivity      # Network detection
npm install retry-axios       # HTTP retry logic
```

#### **Electron Setup**
```bash
npm install electron
npm install electron-builder  # App packaging
npm install electron-updater  # Auto-updates
```

### **Sync Service Architecture**

```typescript
// Auto-sync service structure
class SyncManager {
  private sqliteDB: Database
  private sanityClient: SanityClient
  private postgresClient: SupabaseClient
  
  async startAutoSync() {
    // Every 15 minutes
    setInterval(this.syncAll, 15 * 60 * 1000)
    
    // On network reconnect
    this.onNetworkReconnect(this.syncAll)
    
    // Manual trigger
    this.setupSyncTriggers()
  }
  
  async syncAll() {
    await this.syncFromSanity()    // Content updates
    await this.syncToPostgres()    // Backup booking data
    await this.updateSyncStatus()  // Track sync state
  }
}
```

### **Conflict Resolution Strategy**
```
Priority Order:
1. Local SQLite (highest) - for booking operations
2. Sanity (medium) - for content updates
3. PostgreSQL (lowest) - for analytics/backup

Resolution Rules:
├── Bookings: Local always wins
├── Content: Sanity always wins  
├── Client data: Last modified wins
└── Financial: Merge with audit trail
```

## Database Schemas

### **SQLite Schema**
```sql
-- Services (synced from Sanity)
CREATE TABLE services (
  id TEXT PRIMARY KEY,
  sanity_id TEXT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2),
  duration INTEGER,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Staff (synced from Sanity)
CREATE TABLE staff (
  id TEXT PRIMARY KEY,
  sanity_id TEXT UNIQUE,
  name TEXT NOT NULL,
  specialties TEXT, -- JSON array
  schedule TEXT,    -- JSON object
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Clients (local only)
CREATE TABLE clients (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  preferences TEXT, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Appointments (offline booking)
CREATE TABLE appointments (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES clients(id),
  staff_id TEXT REFERENCES staff(id),
  service_id TEXT REFERENCES services(id),
  appointment_date DATETIME NOT NULL,
  status TEXT DEFAULT 'pending',
  notes TEXT,
  synced_to_postgres BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **PostgreSQL Schema**
```sql
-- Backup tables (mirror SQLite)
CREATE TABLE booking_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  local_id TEXT UNIQUE, -- Reference to SQLite
  client_data JSONB,
  staff_data JSONB,
  service_data JSONB,
  appointment_date TIMESTAMPTZ,
  status TEXT,
  financial_data JSONB,
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics aggregation
CREATE TABLE daily_metrics (
  date DATE PRIMARY KEY,
  total_bookings INTEGER DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  top_services JSONB,
  staff_utilization JSONB
);
```

## Deployment Strategy

### **Website Deployment**
```bash
# Build and deploy website
npm run build
vercel deploy

# Environment variables
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=your_token
```

### **Electron App Packaging**
```bash
# Build Electron app
npm run electron:build

# Package for different platforms
electron-builder --win --x64  # Windows
electron-builder --mac        # macOS  
electron-builder --linux      # Linux

# Auto-updater setup
ELECTRON_UPDATER_URL=https://your-update-server.com
```

### **Database Setup**
```bash
# SQLite (automatic - bundled with Electron)
# No setup required

# PostgreSQL (Supabase)
1. Create Supabase project
2. Run schema migrations
3. Set up Row Level Security
4. Configure API keys
```

## Implementation Phases

### **Phase 1: Foundation**
- [x] Current Next.js setup with Sanity
- [ ] Add SQLite integration
- [ ] Basic Electron wrapper
- [ ] Simple booking form (offline)

### **Phase 2: Sync System**
- [ ] Sanity → SQLite sync
- [ ] SQLite → PostgreSQL backup
- [ ] Auto-sync scheduler
- [ ] Conflict resolution

### **Phase 3: Full Features**
- [ ] Complete booking management
- [ ] Client management
- [ ] Financial tracking
- [ ] Reporting dashboard

### **Phase 4: Production**
- [ ] Electron app packaging
- [ ] Auto-updater
- [ ] Production deployment
- [ ] User training

This architecture provides true offline capability while maintaining data integrity and business continuity.