import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  lastSync: string | null;
  pendingCount: number;
  setIsOnline: (online: boolean) => void;
  setIsSyncing: (syncing: boolean) => void;
  setLastSync: (date: string) => void;
  setPendingCount: (count: number) => void;
}

export const useSyncStore = create<SyncState>()(
  persist(
    (set) => ({
      isOnline: navigator.onLine ?? true,
      isSyncing: false,
      lastSync: null,
      pendingCount: 0,
      setIsOnline: (online) => set({ isOnline: online }),
      setIsSyncing: (syncing) => set({ isSyncing: syncing }),
      setLastSync: (date) => set({ lastSync: date }),
      setPendingCount: (count) => set({ pendingCount: count }),
    }),
    {
      name: 'formayuda-sync-store',
      partialize: (state) => ({ lastSync: state.lastSync }),
    }
  )
);
