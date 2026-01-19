import { NextResponse } from 'next/server';
import { databaseService } from '@/lib/database';

export async function GET() {
  try {
    const services = await databaseService.getAllServices();
    return NextResponse.json({ success: true, data: services });
  } catch (error) {
    console.error('Failed to fetch local services:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch local services' },
      { status: 500 }
    );
  }
}