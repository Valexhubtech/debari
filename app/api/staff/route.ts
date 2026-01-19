import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const staff = await prisma.staff.findMany({
      orderBy: { name: 'asc' }
    });
    
    // Transform to match frontend expectations
    const transformedStaff = staff.map(member => ({
      id: member.id,
      name: member.name,
      title: member.title,
      email: member.email,
      phone: member.phone,
      specialties: member.specialties,
      schedule: member.schedule,
      status: member.status,
      created_at: member.createdAt.toISOString(),
      updated_at: member.updatedAt.toISOString()
    }));

    return NextResponse.json({ success: true, data: transformedStaff });
  } catch (error) {
    console.error('Failed to fetch staff:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch staff' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['name'];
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

    // Create staff member in PostgreSQL
    const staffMember = await prisma.staff.create({
      data: {
        name: body.name,
        title: body.title,
        email: body.email?.trim() || null,
        phone: body.phone,
        specialties: body.specialties || [],
        schedule: body.schedule || {},
        status: body.status || 'ACTIVE'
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
      message: 'Staff member created successfully' 
    });

  } catch (error) {
    console.error('Failed to create staff member:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create staff member' },
      { status: 500 }
    );
  }
}