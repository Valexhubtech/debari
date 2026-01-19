'use client';

import { useEffect } from 'react';

// Extend window object for testing
declare global {
  interface Window {
    clientSyncService?: any;
  }
}

export function SyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    console.log('📱 SyncProvider mounted in browser');
    
    // Dynamic import to ensure it only runs on client
    import('@/lib/client-sync').then(({ clientSyncService }) => {
      console.log('🔧 Client sync service loaded:', clientSyncService);
      console.log('🔧 Sync status:', clientSyncService.getSyncStatus());
      console.log('✅ Client sync service initialized and active');
      
      // Test manual sync
      window.clientSyncService = clientSyncService;
      console.log('🌐 clientSyncService available on window object');
    }).catch(error => {
      console.error('❌ Failed to load client sync service:', error);
    });
    
    return () => {
      console.log('📱 SyncProvider unmounting');
    };
  }, []);

  return <>{children}</>;
}