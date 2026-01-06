import {
  ChildProfile,
  Appointment,
  Expert,
  Course,
  AnalysisResult,
  Parent,
  Group,
} from '@/src/types';

// Get API base URL from environment variable, fallback to localhost
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

/**
 * Helper function to handle API responses with proper error handling
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`API Error (${response.status}): ${errorText}`);
  }
  return response.json();
}

/**
 * API service for backend communication
 * All Gemini/OpenAI API calls are proxied through the backend
 */
export const api = {
  // ============================================================================
  // Authentication & Profile
  // ============================================================================

  // Send verification code
  sendVerificationCode: async (email: string): Promise<{ success: boolean }> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/send-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse(response);
  },

  // Verify code
  verifyCode: async (
    email: string,
    code: string,
  ): Promise<{ success: boolean; profile?: ChildProfile }> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    return handleResponse(response);
  },

  // Save profile
  saveProfile: async (profile: ChildProfile): Promise<{ success: boolean }> => {
    const response = await fetch(`${API_BASE_URL}/api/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    return handleResponse(response);
  },

  // Profile API - get user profile
  profile: async (): Promise<{ profile: ChildProfile }> => {
    const response = await fetch(`${API_BASE_URL}/api/profile`);
    return handleResponse(response);
  },

  // ============================================================================
  // Chat & AI Services (Gemini Proxy)
  // ============================================================================

  /**
   * Get Nomi (Athena) chat response
   * Replaces getNomiResponse from geminiService.ts
   * 
   * @param userMessage - The user's message
   * @param childName - The child's name (default: "Sammy")
   * @returns The AI response text
   * 
   * Backend endpoint: POST /api/chat
   * Backend should return: { text: string }
   */
  getNomiResponse: async (userMessage: string, childName: string = 'Sammy'): Promise<string> => {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userMessage,
        childName: childName,
      }),
    });

    const data = await handleResponse<{ text: string }>(response);
    return data.text;
  },

  /**
   * Chat API - send message and get response (wrapper for getNomiResponse)
   * Maintains compatibility with existing code
   * 
   * @param message - The user's message
   * @param childName - Optional child name
   * @returns Object with response text
   */
  chat: async (message: string, childName?: string): Promise<{ response: string }> => {
    const text = await api.getNomiResponse(message, childName || 'Sammy');
    return { response: text };
  },

  // ============================================================================
  // Media Analysis (Gemini Vision Proxy)
  // ============================================================================

  /**
   * Analyze media (image/video) using Gemini Vision API
   * Replaces analyzeMedia from geminiService.ts
   * 
   * @param base64Data - Base64 encoded image/video data (with or without data URI prefix)
   * @param mimeType - MIME type of the media (e.g., 'image/jpeg', 'image/png')
   * @param retryCount - Internal retry counter (default: 0)
   * @returns Analysis result with emotions, behaviors, and recommendations
   * 
   * Backend endpoint: POST /api/analyze
   * Backend should return: AnalysisResult (see types/index.ts)
   */
  analyzeMedia: async (
    base64Data: string,
    mimeType: string,
    retryCount: number = 0,
  ): Promise<AnalysisResult> => {
    try {
      // Remove data URI prefix if present (e.g., "data:image/jpeg;base64,")
      const base64Content = base64Data.includes(',') 
        ? base64Data.split(',')[1] 
        : base64Data;

      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data: base64Content,
          mimeType: mimeType,
        }),
      });

      const result = await handleResponse<AnalysisResult>(response);
      return result;
    } catch (error) {
      // Retry logic (max 2 retries with exponential backoff)
      if (retryCount < 2) {
        const delay = 1000 * (retryCount + 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
        return api.analyzeMedia(base64Data, mimeType, retryCount + 1);
      }
      throw error;
    }
  },

  /**
   * Analyze API placeholder (legacy support)
   */
  analyze: async (data: any): Promise<{ result: any }> => {
    const response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  // ============================================================================
  // Appointments
  // ============================================================================

  // Get appointments
  getAppointments: async (): Promise<{ appointments: Appointment[] }> => {
    const response = await fetch(`${API_BASE_URL}/api/appointments`);
    return handleResponse(response);
  },

  // Book appointment
  bookAppointment: async (appointment: Appointment): Promise<{ success: boolean }> => {
    const response = await fetch(`${API_BASE_URL}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment),
    });
    return handleResponse(response);
  },

  // ============================================================================
  // Experts & Courses
  // ============================================================================

  // Get experts
  getExperts: async (): Promise<{ experts: Expert[] }> => {
    const response = await fetch(`${API_BASE_URL}/api/experts`);
    return handleResponse(response);
  },

  // Get courses
  getCourses: async (): Promise<{ courses: Course[] }> => {
    const response = await fetch(`${API_BASE_URL}/api/courses`);
    return handleResponse(response);
  },

  // ============================================================================
  // Community
  // ============================================================================

  // Get nearby parents
  getNearbyParents: async (location?: string): Promise<{ parents: Parent[] }> => {
    const response = await fetch(
      `${API_BASE_URL}/api/community/parents${location ? `?location=${location}` : ''}`,
    );
    return handleResponse(response);
  },

  // Get groups
  getGroups: async (): Promise<{ groups: Group[] }> => {
    const response = await fetch(`${API_BASE_URL}/api/community/groups`);
    return handleResponse(response);
  },

  // Get parent profile
  getParentProfile: async (parentId: string): Promise<{ parent: Parent }> => {
    const response = await fetch(`${API_BASE_URL}/api/community/parents/${parentId}`);
    return handleResponse(response);
  },
};

// Export individual functions for backward compatibility
export const getNomiResponse = api.getNomiResponse;
export const analyzeMedia = api.analyzeMedia;
