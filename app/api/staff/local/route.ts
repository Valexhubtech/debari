import { NextResponse } from 'next/server';
import { databaseService } from '@/lib/database';

export async function GET() {
  try {
    const staff = await databaseService.getAllStaff();
    return NextResponse.json({ success: true, data: staff });
  } catch (error) {
    console.error('Failed to fetch local staff:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch local staff' },
      { status: 500 }
    );
  }
}