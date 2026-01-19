import { NextRequest, NextResponse } from 'next/server';
// Sync service moved to client-side

export async function POST() {
  try {
    // Manual sync trigger - this should be handled client-side
    return NextResponse.json({ 
      success: true, 
      message: 'Manual sync should be triggered from client-side. Use the client sync service instead.',
      note: 'Sync runs automatically every 15 minutes on the client'
    });
  } catch (error) {
    console.error('Sync API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to trigger sync' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Return basic status
    const status = {
      message: 'Sync service is running client-side',
      automaticSync: 'Every 5 minutes',
      architecture: 'Sanity → Dexie (client) → PostgreSQL (server)'
    };
    return NextResponse.json({ success: true, data: status });
  } catch (error) {
    console.error('Failed to get sync status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get sync status' },
      { status: 500 }
    );
  }
}