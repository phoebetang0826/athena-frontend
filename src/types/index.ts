// ============================================================================
// Core App Types
// ============================================================================

export enum AppTab {
  CHAT = 'chat',
  COMMUNITY = 'community',
  ANALYZER = 'analyzer',
  SERVICES = 'services',
  PROFILE = 'profile',
}

// ============================================================================
// User & Profile Types
// ============================================================================

export interface ChildProfile {
  parentName: string;
  relationship: string;
  name: string;
  email: string;
  gender: string;
  age: string; // Stored as string to handle "0.5", "18+", etc.
  birthday?: string; // Optional birthday field
  diagnosis: string[]; // Multi-select
  severity: string; // Mild, Moderate, Severe
  currentTherapies: string[];
  goals: string[];
}

// ============================================================================
// Messaging Types
// ============================================================================

export interface Message {
  id: string;
  text: string;
  sender: 'nomi' | 'user'; // Keep 'nomi' first to match Web project convention
  timestamp: Date;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  text: string;
  category: string;
}

// ============================================================================
// Expert & Services Types
// ============================================================================

/**
 * Expert/Therapist interface
 * Merged from Web project (simpler) and current RN project (more detailed)
 * Includes all fields from both versions for maximum compatibility
 */
export interface Expert {
  id: string;
  name: string;
  role: string;
  credential?: string; // From Web project
  rating: number | string; // Can be number (Web) or string (RN)
  reviews?: string; // Number of reviews
  imageUrl?: string; // From Web project
  img?: string; // From RN project (preferred for RN)
  verified?: boolean; // From Web project
  color?: string; // From RN project
  experience?: string; // Years of experience
  education?: string; // Education credentials
  bio?: string; // Biography
  specialties?: string[]; // Areas of expertise
  age?: number; // Age of expert
  gender?: string; // Gender of expert
  languages?: string[]; // Languages spoken
  serviceType?: string; // Service delivery format
  philosophy?: string; // Clinical philosophy
}

// ============================================================================
// Appointment Types
// ============================================================================

export interface Appointment {
  id: string;
  expertId?: string; // From Web project - optional for backward compatibility
  expertName: string;
  expertRole: string;
  expertImg: string;
  date: string;
  time: string;
}

// ============================================================================
// Clinical Analysis Types
// ============================================================================

export interface ClinicalReport {
  id: string;
  title: string;
  date: string;
  type: string;
  data?: {
    summaryTitle?: string;
    emotions?: {
      happy: number;
      neutral: number;
      angry: number;
      sad: number;
      nervous: number;
    };
    whatToDo?: string;
    triggerContext?: string;
    behaviorData?: Array<{
      label: string;
      value: number;
      type: string;
    }>;
    recommendation?: string;
    clinicalSummary?: string;
    reportDate?: string;
  };
}

// ============================================================================
// Course & Learning Types
// ============================================================================

export interface Course {
  id: string;
  title: string;
  tag: string;
  modules: string;
  img: string;
  style: string;
  videoUrl: string;
  description: string;
  slides: { id: number; img: string; title: string; text: string }[];
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Analysis result from media (image/video) analysis
 * Used in analyzer screen
 */
export interface AnalysisResult {
  summaryTitle?: string;
  emotions?: {
    happy: number;
    neutral: number;
    angry: number;
    sad: number;
    nervous: number;
  };
  whatToDo?: string;
  triggerContext?: string;
  behaviorData?: Array<{
    label: string;
    value: number;
    type: string;
  }>;
  recommendation?: string;
  clinicalSummary?: string;
  reportDate?: string;
}

/**
 * File/Media type for React Native
 * Using string URI instead of File/Blob for RN compatibility
 */
export type MediaSource = {
  uri: string;
  type?: 'image' | 'video';
  mimeType?: string;
};

// ============================================================================
// Community Types
// ============================================================================

export interface Parent {
  id: string;
  name: string;
  child: string;
  distance: string;
  bio: string;
  img: string;
  interests: string[];
}

export interface Group {
  id: string;
  name: string;
  lastMsg: string;
  time: string;
  unread: number;
  img: string;
}
