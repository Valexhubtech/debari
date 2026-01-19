import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { id } = params;

    // Update service in PostgreSQL
    const service = await prisma.service.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        shortDescription: body.shortDescription,
        price: body.price,
        duration: body.duration,
        category: body.category,
        status: body.status
      }
    });
    
    // Transform response to match frontend expectations
    const transformedService = {
      id: service.id,
      name: service.name,
      description: service.description,
      short_description: service.shortDescription,
      price: service.price,
      duration: service.duration,
      category: service.category,
      status: service.status,
      created_at: service.createdAt.toISOString(),
      updated_at: service.updatedAt.toISOString()
    };

    return NextResponse.json({ 
      success: true, 
      data: transformedService,
      message: 'Service updated successfully' 
    });

  } catch (error) {
    console.error('Failed to update service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update service' },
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

    // Delete service from PostgreSQL
    await prisma.service.delete({
      where: { id }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Service deleted successfully' 
    });

  } catch (error) {
    console.error('Failed to delete service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete service' },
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

    // Get service by ID from PostgreSQL
    const service = await prisma.service.findUnique({
      where: { id }
    });
    
    if (!service) {
      return NextResponse.json(
        { success: false, error: 'Service not found' },
        { status: 404 }
      );
    }

    // Transform response to match frontend expectations
    const transformedService = {
      id: service.id,
      name: service.name,
      description: service.description,
      short_description: service.shortDescription,
      price: service.price,
      duration: service.duration,
      category: service.category,
      status: service.status,
      created_at: service.createdAt.toISOString(),
      updated_at: service.updatedAt.toISOString()
    };

    return NextResponse.json({ 
      success: true, 
      data: transformedService
    });

  } catch (error) {
    console.error('Failed to fetch service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch service' },
      { status: 500 }
    );
  }
}