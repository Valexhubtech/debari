'use client';

import { databaseService } from './database';
import { client as sanityClient } from './sanity';
import { queries } from './sanity';

export class ClientSyncService {
  private isOnline: boolean = true;
  private syncInProgress: boolean = false;

  constructor() {
    console.log('🔄 ClientSyncService constructor called');
    console.log('🌐 Window available:', typeof window !== 'undefined');
    
    // Only initialize if we're in the browser environment
    if (typeof window !== 'undefined') {
      console.log('✅ Initializing client sync service...');
      this.checkOnlineStatus();
      this.startPeriodicSync();
    } else {
      console.log('❌ Not in browser environment, skipping sync initialization');
    }
  }

  // Check if we're online
  private async checkOnlineStatus() {
    try {
      // Try to fetch a simple query from Sanity
      await sanityClient.fetch('*[_type == "siteSettings"][0]{_id}');
      this.isOnline = true;
    } catch (error) {
      this.isOnline = false;
      console.warn('Offline mode: Cannot reach Sanity');
    }
  }

  // Start periodic sync every 5 minutes
  private startPeriodicSync() {
    console.log('⏰ Setting up periodic sync (every 5 minutes)');
    
    // Sync every 5 minutes
    const intervalId = setInterval(() => {
      console.log('🔄 Periodic sync triggered (5 minute interval)');
      this.syncFromSanity();
    }, 5 * 60 * 1000); // 5 minutes

    console.log('⏰ Interval set with ID:', intervalId);

    // Initial sync on startup
    console.log('⏰ Setting initial sync timeout (2 seconds)');
    setTimeout(() => {
      console.log('🚀 Initial sync starting...');
      this.syncFromSanity();
    }, 2000);
  }

  // Sync data from Sanity to Dexie (client-side only)
  async syncFromSanity(): Promise<{ success: boolean; errors: string[] }> {
    if (this.syncInProgress) {
      console.log('Client sync already in progress, skipping...');
      return { success: false, errors: ['Sync already in progress'] };
    }

    this.syncInProgress = true;
    const errors: string[] = [];

    try {
      console.log('Starting client sync from Sanity to Dexie...');
      
      // Check online status
      await this.checkOnlineStatus();
      
      if (this.isOnline) {
        console.log('⚠️ Sanity sync disabled for booking data (services, staff, clients, appointments)');
        console.log('📊 Only website content (site settings) should be synced from Sanity');
        
        // Note: Services, staff, clients, and appointments are now managed via PostgreSQL/IndexedDB
        // Only website content like site settings should be synced from Sanity
        
        // Skip PostgreSQL sync as we're not pulling booking data from Sanity anymore
        console.log('🏠 Booking data flows: PostgreSQL → API → Frontend (with IndexedDB offline fallback)');
      } else {
        console.log('Offline: Skipping Sanity sync');
        errors.push('Offline: Cannot sync from Sanity');
      }

      console.log('Client sync process completed');
      return { success: errors.length === 0, errors };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Client sync process failed:', errorMessage);
      errors.push(errorMessage);
      return { success: false, errors };

    } finally {
      this.syncInProgress = false;
    }
  }

  // DISABLED: Services are now managed via PostgreSQL/IndexedDB, not Sanity
  // private async syncServices() {
  //   console.log('🚫 Service sync from Sanity disabled - services managed via PostgreSQL');
  // }

  // DISABLED: Staff are now managed via PostgreSQL/IndexedDB, not Sanity  
  // private async syncStaff() {
  //   console.log('🚫 Staff sync from Sanity disabled - staff managed via PostgreSQL');
  // }

  // Check if PostgreSQL API is available
  private async checkDatabaseConnection(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch('/api/clients', {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.warn('Database connection check failed:', error);
      return false;
    }
  }

  // DISABLED: PostgreSQL sync not needed as data flows directly PostgreSQL → API → Frontend
  // private async triggerServerSync() {
  //   console.log('🚫 PostgreSQL sync disabled - data flows directly: PostgreSQL → API → Frontend');
  //   console.log('💾 IndexedDB is only used as offline fallback cache');
  // }

  // Get sync status
  getSyncStatus() {
    return {
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
    };
  }

  // Manual sync trigger for testing
  async manualSync() {
    console.log('🔧 Manual sync triggered');
    return await this.syncFromSanity();
  }
}

export const clientSyncService = new ClientSyncService();