import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { id } = params;

    // Update appointment in PostgreSQL
    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        clientId: body.clientId,
        staffId: body.staffId,
        serviceId: body.serviceId,
        appointmentDate: body.appointmentDate ? new Date(body.appointmentDate) : undefined,
        endDateTime: body.endDateTime ? new Date(body.endDateTime) : undefined,
        status: body.status,
        paymentStatus: body.paymentStatus,
        paymentAmount: body.paymentAmount,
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
      message: 'Appointment updated successfully' 
    });

  } catch (error) {
    console.error('Failed to update appointment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update appointment' },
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

    // Delete appointment from PostgreSQL
    await prisma.appointment.delete({
      where: { id }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Appointment deleted successfully' 
    });

  } catch (error) {
    console.error('Failed to delete appointment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete appointment' },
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

    // Get appointment by ID from PostgreSQL
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        client: true,
        staff: true,
        service: true
      }
    });
    
    if (!appointment) {
      return NextResponse.json(
        { success: false, error: 'Appointment not found' },
        { status: 404 }
      );
    }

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
      data: transformedAppointment
    });

  } catch (error) {
    console.error('Failed to fetch appointment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch appointment' },
      { status: 500 }
    );
  }
}