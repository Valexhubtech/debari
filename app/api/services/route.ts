import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      orderBy: { name: 'asc' }
    });
    
    // Transform to match frontend expectations
    const transformedServices = services.map(service => ({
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
    }));

    return NextResponse.json({ success: true, data: transformedServices });
  } catch (error) {
    console.error('Failed to fetch services:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch services' },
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

    // Create service in PostgreSQL
    const service = await prisma.service.create({
      data: {
        name: body.name,
        description: body.description,
        shortDescription: body.shortDescription,
        price: body.price || 0,
        duration: body.duration || 60,
        category: body.category,
        status: body.status || 'ACTIVE'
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
      message: 'Service created successfully' 
    });

  } catch (error) {
    console.error('Failed to create service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create service' },
      { status: 500 }
    );
  }
}