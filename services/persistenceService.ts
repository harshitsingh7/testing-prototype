
import { SavedDraft, WorkspaceFile } from '../types';

const MASTER_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyRzhu0QZWbvJ3XHefJRK2UsOtBAc0fFniYQH79uIQW3bH2Rfl_PIxQxVJFjWa6tjRW/exec';

export const PersistenceService = {
  saveDraft: async (draft: SavedDraft) => {
    const local = localStorage.getItem('juritix-saved-drafts');
    const drafts = local ? JSON.parse(local) : [];
    localStorage.setItem('juritix-saved-drafts', JSON.stringify([draft, ...drafts].slice(0, 50)));
    return null;
  },

  getSavedDrafts: async (): Promise<SavedDraft[]> => {
    const data = localStorage.getItem('juritix-saved-drafts');
    return data ? JSON.parse(data) : [];
  },

  removeDraft: async (id: string) => {
    const local = localStorage.getItem('juritix-saved-drafts');
    if (local) {
      const drafts = JSON.parse(local).filter((d: any) => d.id !== id);
      localStorage.setItem('juritix-saved-drafts', JSON.stringify(drafts));
    }
  },

  // Added getWorkspaceVault to retrieve persisted workspace node state
  getWorkspaceVault: (): WorkspaceFile[] => {
    const data = localStorage.getItem('juritix-workspace-vault');
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      // Reconstruct minimal File-like objects because native File objects aren't JSON-persistable
      return parsed.map((f: any) => ({
        ...f,
        file: { name: f.name || 'Restored Document' } as File
      }));
    } catch (e) {
      console.error("Workspace Vault Access Failure", e);
      return [];
    }
  },

  // Added saveWorkspaceFile to store workspace documents in local persistence
  saveWorkspaceFile: (file: WorkspaceFile) => {
    const local = localStorage.getItem('juritix-workspace-vault');
    const files = local ? JSON.parse(local) : [];
    // Serialize with document name metadata since File instance is stripped by stringify
    const toSave = {
      ...file,
      name: file.file.name,
    };
    // @ts-ignore - removing native File object reference which is incompatible with JSON storage
    delete toSave.file;
    localStorage.setItem('juritix-workspace-vault', JSON.stringify([toSave, ...files].slice(0, 20)));
  },

  // Added deleteWorkspaceFile to purge documents from the local workspace node
  deleteWorkspaceFile: (id: string) => {
    const local = localStorage.getItem('juritix-workspace-vault');
    if (local) {
      try {
        const files = JSON.parse(local).filter((f: any) => f.id !== id);
        localStorage.setItem('juritix-workspace-vault', JSON.stringify(files));
      } catch (e) {
        console.error("Workspace Vault Deletion Failure", e);
      }
    }
  },

  syncToSpreadsheet: async (name: string, state: string, barId: string) => {
    try {
      await fetch(MASTER_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          state, 
          barId, 
          source: 'Juritix Native Client',
          timestamp: new Date().toISOString()
        })
      });
      console.log('Neural Node Sync: Success');
    } catch (e) {
      console.error('Neural Node Sync: Failed', e);
    }
  },

  syncProfile: async (name: string, state: string, barId: string) => {
    localStorage.setItem('juritix-user-name', name);
    localStorage.setItem('juritix-user-state', state);
    localStorage.setItem('juritix-bar-id', barId);
    await PersistenceService.syncToSpreadsheet(name, state, barId);
    return true;
  }
};
