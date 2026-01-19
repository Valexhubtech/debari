import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { lastName: 'asc' }
    });
    
    // Transform to match frontend expectations
    const transformedClients = clients.map(client => ({
      id: client.id,
      first_name: client.firstName,
      last_name: client.lastName,
      email: client.email,
      phone: client.phone,
      date_of_birth: client.dateOfBirth?.toISOString(),
      address: client.address,
      emergency_contact: client.emergencyContact,
      medical_records: client.medicalRecords,
      preferences: client.preferences,
      membership_status: client.membershipStatus,
      client_since: client.createdAt.toISOString(),
      last_visit: client.updatedAt.toISOString(),
      total_bookings: client.totalBookings,
      notes: client.notes,
      created_at: client.createdAt.toISOString(),
      updated_at: client.updatedAt.toISOString()
    }));

    return NextResponse.json({ success: true, data: transformedClients });
  } catch (error) {
    console.error('Failed to fetch clients:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Missing required fields: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Create client in PostgreSQL
    const client = await prisma.client.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email?.trim() || null,
        phone: body.phone,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        address: body.address,
        membershipStatus: body.membershipStatus || 'REGULAR',
        totalBookings: 0,
        notes: body.notes,
        emergencyContact: body.emergencyContact || {},
        medicalRecords: body.medicalRecords || {},
        preferences: body.preferences || {}
      }
    });

    // Transform response to match frontend expectations
    const transformedClient = {
      id: client.id,
      first_name: client.firstName,
      last_name: client.lastName,
      email: client.email,
      phone: client.phone,
      date_of_birth: client.dateOfBirth?.toISOString(),
      address: client.address,
      emergency_contact: client.emergencyContact,
      medical_records: client.medicalRecords,
      preferences: client.preferences,
      membership_status: client.membershipStatus,
      client_since: client.createdAt.toISOString(),
      last_visit: client.updatedAt.toISOString(),
      total_bookings: client.totalBookings,
      notes: client.notes,
      created_at: client.createdAt.toISOString(),
      updated_at: client.updatedAt.toISOString()
    };
    
    return NextResponse.json({ 
      success: true, 
      data: transformedClient,
      message: 'Client created successfully' 
    });

  } catch (error) {
    console.error('Failed to create client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create client' },
      { status: 500 }
    );
  }
}