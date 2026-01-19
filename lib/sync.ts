import { prisma } from './prisma';
import { databaseService } from './database';

export class SyncService {
  
  // Sync Dexie data to PostgreSQL
  async syncDexieToPostgres() {
    try {
      console.log('Starting sync from Dexie to PostgreSQL...');
      
      // 1. Sync Clients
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
      
      console.log('Sync completed successfully!');
      return { success: true, message: 'Data synced from Dexie to PostgreSQL' };
      
    } catch (error) {
      console.error('Sync failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Get sync stats
  async getSyncStats() {
    try {
      const [pgClients] = await Promise.all([
        prisma.client.count()
      ]);

      const [dexieClients] = await Promise.all([
        databaseService.getAllClients().then(data => data.length)
      ]);

      return {
        postgres: {
          clients: pgClients
        },
        dexie: {
          clients: dexieClients
        }
      };
    } catch (error) {
      console.error('Failed to get sync stats:', error);
      throw error;
    }
  }
}

export const syncService = new SyncService();