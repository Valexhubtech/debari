import { NextResponse } from 'next/server';
import { databaseService } from '@/lib/database';

export async function GET() {
  try {
    const todaysAppointments = databaseService.getTodaysAppointments();
    return NextResponse.json({ success: true, data: todaysAppointments });
  } catch (error) {
    console.error('Failed to fetch today\'s appointments:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch today\'s appointments' },
      { status: 500 }
    );
  }
}