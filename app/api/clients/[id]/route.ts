import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { id } = params;

    // Update client in PostgreSQL
    const client = await prisma.client.update({
      where: { id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email?.trim() || null,
        phone: body.phone,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        address: body.address,
        membershipStatus: body.membershipStatus,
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
      message: 'Client updated successfully' 
    });

  } catch (error) {
    console.error('Failed to update client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update client' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Delete client from PostgreSQL
    await prisma.client.delete({
      where: { id }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Client deleted successfully' 
    });

  } catch (error) {
    console.error('Failed to delete client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete client' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Get client by ID from PostgreSQL
    const client = await prisma.client.findUnique({
      where: { id }
    });
    
    if (!client) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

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
      data: transformedClient
    });

  } catch (error) {
    console.error('Failed to fetch client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch client' },
      { status: 500 }
    );
  }
}