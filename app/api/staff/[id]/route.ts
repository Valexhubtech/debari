import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { id } = params;

    // Update staff member in PostgreSQL
    const staffMember = await prisma.staff.update({
      where: { id },
      data: {
        name: body.name,
        title: body.title,
        email: body.email?.trim() || null,
        phone: body.phone,
        specialties: body.specialties || [],
        schedule: body.schedule || {},
        status: body.status
      }
    });
    
    // Transform response to match frontend expectations
    const transformedStaff = {
      id: staffMember.id,
      name: staffMember.name,
      title: staffMember.title,
      email: staffMember.email,
      phone: staffMember.phone,
      specialties: staffMember.specialties,
      schedule: staffMember.schedule,
      status: staffMember.status,
      created_at: staffMember.createdAt.toISOString(),
      updated_at: staffMember.updatedAt.toISOString()
    };

    return NextResponse.json({ 
      success: true, 
      data: transformedStaff,
      message: 'Staff member updated successfully' 
    });

  } catch (error) {
    console.error('Failed to update staff member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update staff member' },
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

    // Delete staff member from PostgreSQL
    await prisma.staff.delete({
      where: { id }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Staff member deleted successfully' 
    });

  } catch (error) {
    console.error('Failed to delete staff member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete staff member' },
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

    // Get staff member by ID from PostgreSQL
    const staffMember = await prisma.staff.findUnique({
      where: { id }
    });
    
    if (!staffMember) {
      return NextResponse.json(
        { success: false, error: 'Staff member not found' },
        { status: 404 }
      );
    }

    // Transform response to match frontend expectations
    const transformedStaff = {
      id: staffMember.id,
      name: staffMember.name,
      title: staffMember.title,
      email: staffMember.email,
      phone: staffMember.phone,
      specialties: staffMember.specialties,
      schedule: staffMember.schedule,
      status: staffMember.status,
      created_at: staffMember.createdAt.toISOString(),
      updated_at: staffMember.updatedAt.toISOString()
    };

    return NextResponse.json({ 
      success: true, 
      data: transformedStaff
    });

  } catch (error) {
    console.error('Failed to fetch staff member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch staff member' },
      { status: 500 }
    );
  }
}