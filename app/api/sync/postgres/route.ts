import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    console.log('Starting PostgreSQL sync from client data...');

    // Get data from client request
    const body = await request.json();
    const { clients = [], services = [], staff = [], appointments = [] } = body;

    let syncedCount = 0;

    // Sync clients - handle unique constraints
    for (const client of clients) {
      try {
        // Ensure email is unique or null
        const email = client.email && client.email.trim() ? client.email.trim() : null;
        
        await prisma.client.upsert({
          where: { id: client.id },
          update: {
            firstName: client.first_name,
            lastName: client.last_name,
            email: email,
            phone: client.phone,
            dateOfBirth: client.date_of_birth ? new Date(client.date_of_birth) : null,
            address: client.address,
            membershipStatus: client.membership_status as any,
            totalBookings: client.total_bookings || 0,
            notes: client.notes,
            emergencyContact: client.emergency_contact || {},
            medicalRecords: client.medical_records || {},
            preferences: client.preferences || {},
            updatedAt: new Date(),
          },
          create: {
            id: client.id,
            firstName: client.first_name,
            lastName: client.last_name,
            email: email,
            phone: client.phone,
            dateOfBirth: client.date_of_birth ? new Date(client.date_of_birth) : null,
            address: client.address,
            membershipStatus: client.membership_status as any,
            totalBookings: client.total_bookings || 0,
            notes: client.notes,
            emergencyContact: client.emergency_contact || {},
            medicalRecords: client.medical_records || {},
            preferences: client.preferences || {},
            createdAt: new Date(client.created_at || new Date()),
            updatedAt: new Date(),
          }
        });
        syncedCount++;
      } catch (error) {
        console.error(`Failed to sync client ${client.id}:`, error);
        // Continue with other clients instead of failing completely
      }
    }

    // Sync services - handle errors gracefully
    for (const service of services) {
      try {
        await prisma.service.upsert({
          where: { id: service.id },
          update: {
            name: service.name,
            description: service.description,
            shortDescription: service.short_description,
            price: service.price || 0,
            duration: service.duration || 60,
            category: service.category,
            status: service.status as any,
            updatedAt: new Date(),
          },
          create: {
            id: service.id,
            name: service.name,
            description: service.description,
            shortDescription: service.short_description,
            price: service.price || 0,
            duration: service.duration || 60,
            category: service.category,
            status: service.status as any,
            createdAt: new Date(service.created_at || new Date()),
            updatedAt: new Date(),
          }
        });
        syncedCount++;
      } catch (error) {
        console.error(`Failed to sync service ${service.id}:`, error);
        // Continue with other services
      }
    }

    console.log(`PostgreSQL sync completed: ${syncedCount} records synced`);

    const response = {
      success: true,
      message: `Successfully synced ${syncedCount} records to PostgreSQL`,
      details: {
        clients: clients.length,
        services: services.length,
        staff: staff.length,
        appointments: appointments.length
      }
    };

    return NextResponse.json(response);
    
  } catch (error) {
    console.error('PostgreSQL sync failed:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'PostgreSQL sync failed',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}