import { databaseService } from './database';
import { client as sanityClient } from './sanity';
import { queries } from './sanity';
import { prisma } from './prisma';
import cron from 'node-cron';

export class SyncService {
  private isOnline: boolean = true;
  private syncInProgress: boolean = false;
  private syncQueue: Array<() => Promise<void>> = [];

  constructor() {
    // Only initialize if we're in the browser
    if (typeof window !== 'undefined') {
      this.checkOnlineStatus();
      this.startPeriodicSync();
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

  // Start periodic sync every 15 minutes
  private startPeriodicSync() {
    // Sync every 15 minutes
    cron.schedule('*/15 * * * *', () => {
      this.syncAll();
    });

    // Initial sync on startup
    setTimeout(() => this.syncAll(), 2000);
  }

  // Main sync function
  async syncAll(): Promise<{ success: boolean; errors: string[] }> {
    if (this.syncInProgress) {
      console.log('Sync already in progress, skipping...');
      return { success: false, errors: ['Sync already in progress'] };
    }

    this.syncInProgress = true;
    const errors: string[] = [];

    try {
      console.log('Starting sync process...');
      
      // Check online status
      await this.checkOnlineStatus();
      
      if (this.isOnline) {
        // Sync from Sanity to local database
        await this.syncFromSanity();
      } else {
        console.log('Offline: Skipping Sanity sync');
        errors.push('Offline: Cannot sync from Sanity');
      }

      // Sync to PostgreSQL
      await this.syncToPostgres();

      console.log('Sync process completed');
      return { success: errors.length === 0, errors };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Sync process failed:', errorMessage);
      errors.push(errorMessage);
      return { success: false, errors };

    } finally {
      this.syncInProgress = false;
    }
  }

  // Sync data from Sanity to local database
  private async syncFromSanity() {
    try {
      console.log('Syncing from Sanity...');

      // Sync services
      await this.syncServices();
      
      // Sync staff
      await this.syncStaff();

      console.log('Sanity sync completed successfully');

    } catch (error) {
      console.error('Sanity sync failed:', error);
      throw error;
    }
  }

  // Sync services from Sanity
  private async syncServices() {
    try {
      console.log('Fetching services from Sanity...');
      
      const services = await sanityClient.fetch(queries.getAllServices);
      
      if (services && services.length > 0) {
        databaseService.syncServices(services);
        console.log(`Synced ${services.length} services from Sanity`);
      } else {
        console.log('No services found in Sanity');
      }

    } catch (error) {
      console.error('Failed to sync services:', error);
      throw error;
    }
  }

  // Sync staff from Sanity
  private async syncStaff() {
    try {
      console.log('Fetching staff from Sanity...');
      
      const staff = await sanityClient.fetch(queries.getAllStaff);
      
      if (staff && staff.length > 0) {
        databaseService.syncStaff(staff);
        console.log(`Synced ${staff.length} staff members from Sanity`);
      } else {
        console.log('No staff found in Sanity');
      }

    } catch (error) {
      console.error('Failed to sync staff:', error);
      throw error;
    }
  }

  // Sync data from Dexie to PostgreSQL
  private async syncToPostgres() {
    try {
      // Skip if not in browser environment
      if (typeof window === 'undefined') {
        console.log('Skipping Dexie sync - not in browser environment');
        return;
      }

      console.log('Syncing from Dexie to PostgreSQL...');

      // Sync clients
      const clients = await databaseService.getAllClients();
      console.log(`Found ${clients.length} clients in Dexie`);
      
      for (const client of clients) {
        await prisma.client.upsert({
          where: { id: client.id },
          update: {
            firstName: client.first_name,
            lastName: client.last_name,
            email: client.email,
            phone: client.phone,
            dateOfBirth: client.date_of_birth ? new Date(client.date_of_birth) : null,
            address: client.address,
            membershipStatus: client.membership_status as any,
            totalBookings: client.total_bookings,
            notes: client.notes,
            emergencyContact: client.emergency_contact || {},
            medicalRecords: client.medical_records || {},
            preferences: client.preferences || {},
            updatedAt: new Date(client.updated_at),
          },
          create: {
            id: client.id,
            firstName: client.first_name,
            lastName: client.last_name,
            email: client.email,
            phone: client.phone,
            dateOfBirth: client.date_of_birth ? new Date(client.date_of_birth) : null,
            address: client.address,
            membershipStatus: client.membership_status as any,
            totalBookings: client.total_bookings,
            notes: client.notes,
            emergencyContact: client.emergency_contact || {},
            medicalRecords: client.medical_records || {},
            preferences: client.preferences || {},
            createdAt: new Date(client.created_at),
            updatedAt: new Date(client.updated_at),
          }
        });
      }

      // Sync services
      const services = await databaseService.getAllServices();
      console.log(`Found ${services.length} services in Dexie`);
      
      for (const service of services) {
        await prisma.service.upsert({
          where: { id: service.id },
          update: {
            name: service.name,
            description: service.description,
            shortDescription: service.short_description,
            price: service.price,
            duration: service.duration,
            category: service.category,
            status: service.status as any,
            updatedAt: new Date(service.updated_at),
          },
          create: {
            id: service.id,
            name: service.name,
            description: service.description,
            shortDescription: service.short_description,
            price: service.price,
            duration: service.duration,
            category: service.category,
            status: service.status as any,
            createdAt: new Date(service.created_at),
            updatedAt: new Date(service.updated_at),
          }
        });
      }

      console.log('PostgreSQL sync completed successfully');

    } catch (error) {
      console.error('PostgreSQL sync failed:', error);
      throw error;
    }
  }

  // Manual sync trigger
  async triggerManualSync(): Promise<{ success: boolean; message: string; errors?: string[] }> {
    console.log('Manual sync triggered');
    
    const result = await this.syncAll();
    
    if (result.success) {
      return {
        success: true,
        message: 'Sync completed successfully'
      };
    } else {
      return {
        success: false,
        message: 'Sync failed',
        errors: result.errors
      };
    }
  }

  // Get sync status
  getSyncStatus() {
    return {
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
      lastSyncData: databaseService.getSyncStatus()
    };
  }

  // Force offline mode (for testing)
  setOfflineMode(offline: boolean = true) {
    this.isOnline = !offline;
    console.log(`Sync service set to ${offline ? 'offline' : 'online'} mode`);
  }
}

// Export singleton instance - DISABLED (using client-sync instead)
// export const syncService = new SyncService();