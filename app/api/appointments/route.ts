import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      include: {
        client: true,
        staff: true,
        service: true
      },
      orderBy: { appointmentDate: 'desc' }
    });
    
    // Transform to match frontend expectations
    const transformedAppointments = appointments.map(appointment => ({
      id: appointment.id,
      booking_number: appointment.bookingNumber,
      client_id: appointment.clientId,
      staff_id: appointment.staffId,
      service_id: appointment.serviceId,
      appointment_date: appointment.appointmentDate.toISOString(),
      end_date_time: appointment.endDateTime?.toISOString(),
      status: appointment.status,
      payment_status: appointment.paymentStatus,
      payment_amount: appointment.paymentAmount,
      client_notes: appointment.clientNotes,
      staff_notes: appointment.staffNotes,
      treatment_notes: appointment.treatmentNotes,
      room: appointment.room,
      created_at: appointment.createdAt.toISOString(),
      updated_at: appointment.updatedAt.toISOString(),
      // Include related data
      client: appointment.client ? {
        id: appointment.client.id,
        firstName: appointment.client.firstName,
        lastName: appointment.client.lastName,
        email: appointment.client.email,
        phone: appointment.client.phone
      } : null,
      staff: appointment.staff ? {
        id: appointment.staff.id,
        name: appointment.staff.name,
        title: appointment.staff.title
      } : null,
      service: appointment.service ? {
        id: appointment.service.id,
        name: appointment.service.name,
        price: appointment.service.price,
        duration: appointment.service.duration
      } : null
    }));

    return NextResponse.json({ success: true, data: transformedAppointments });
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

    // Generate booking number
    const bookingNumber = `DBR${Date.now().toString().slice(-6)}`;

    // Create appointment in PostgreSQL
    const appointment = await prisma.appointment.create({
      data: {
        bookingNumber,
        clientId: body.clientId,
        staffId: body.staffId,
        serviceId: body.serviceId,
        appointmentDate: new Date(body.appointmentDate),
        endDateTime: body.endDateTime ? new Date(body.endDateTime) : null,
        status: body.status || 'PENDING',
        paymentStatus: body.paymentStatus || 'UNPAID',
        paymentAmount: body.paymentAmount || 0,
        clientNotes: body.clientNotes,
        staffNotes: body.staffNotes,
        treatmentNotes: body.treatmentNotes,
        room: body.room
      },
      include: {
        client: true,
        staff: true,
        service: true
      }
    });

    // Transform response to match frontend expectations
    const transformedAppointment = {
      id: appointment.id,
      booking_number: appointment.bookingNumber,
      client_id: appointment.clientId,
      staff_id: appointment.staffId,
      service_id: appointment.serviceId,
      appointment_date: appointment.appointmentDate.toISOString(),
      end_date_time: appointment.endDateTime?.toISOString(),
      status: appointment.status,
      payment_status: appointment.paymentStatus,
      payment_amount: appointment.paymentAmount,
      client_notes: appointment.clientNotes,
      staff_notes: appointment.staffNotes,
      treatment_notes: appointment.treatmentNotes,
      room: appointment.room,
      created_at: appointment.createdAt.toISOString(),
      updated_at: appointment.updatedAt.toISOString(),
      client: appointment.client ? {
        id: appointment.client.id,
        firstName: appointment.client.firstName,
        lastName: appointment.client.lastName,
        email: appointment.client.email,
        phone: appointment.client.phone
      } : null,
      staff: appointment.staff ? {
        id: appointment.staff.id,
        name: appointment.staff.name,
        title: appointment.staff.title
      } : null,
      service: appointment.service ? {
        id: appointment.service.id,
        name: appointment.service.name,
        price: appointment.service.price,
        duration: appointment.service.duration
      } : null
    };
    
    return NextResponse.json({ 
      success: true, 
      data: transformedAppointment,
      message: 'Appointment created successfully' 
    });

  } catch (error) {
    console.error('Failed to create appointment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}