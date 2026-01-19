import { NextRequest, NextResponse } from 'next/server';
import { databaseService } from '@/lib/database';

export async function GET() {
  try {
    const appointments = databaseService.getAllAppointments();
    return NextResponse.json({ success: true, data: appointments });
  } catch (error) {
    console.error('Failed to fetch appointments:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['clientId', 'staffId', 'serviceId', 'appointmentDate'];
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

    // Create appointment
    const result = databaseService.createAppointment(body);
    
    return NextResponse.json({ 
      success: true, 
      data: { id: result.lastInsertRowid, bookingNumber: body.bookingNumber },
      message: 'Appointment created successfully (offline)' 
    });

  } catch (error) {
    console.error('Failed to create appointment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}