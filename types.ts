
export type ViewState = 
  | 'splash' 
  | 'onboarding' 
  | 'state-blocked' 
  | 'disclaimer' 
  | 'home' 
  | 'sc-view' 
  | 'hc-view' 
  | 'dc-view' 
  | 'library-view' 
  | 'ai-drafting' 
  | 'case-vault'
  | 'profile'
  | 'law-comparison';

export interface LegalResource {
  title: string;
  url: string;
  category?: string;
  isCached?: boolean;
}

export interface SavedDraft {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface UserProfile {
  name: string;
  state: string;
  barId: string;
  isPremium: boolean;
  userType: 'individual';
}

export interface LegalFilingDetails {
  judgeName: string;
  designation: string;
  courtName: string;
  district: string;
  firNo: string;
  firYear: string;
  policeStation: string;
  sections: string;
  accusedName: string;
  accusedFatherName: string;
  accusedAddress: string;
  bailGrounds?: string; // Added field for bail ground inquiry
}

export interface Annotation {
  id: string;
  x: number;
  y: number;
  text: string;
  type: 'none' | 'comment' | 'highlight' | 'flag';
  author: string;
  timestamp: string;
}

export interface WorkspaceFile {
  id: string;
  file: File;
  base64: string;
  previewUrl: string | null;
  type: string;
  annotations: Annotation[];
}

export interface CollaborationSession {
  sessionId: string;
  activeUsers: string[];
  lastSync: string;
}
