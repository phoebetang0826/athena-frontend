/**
 * Application Metadata Constants
 * 
 * Business configuration and copy text for the Athena app.
 * These constants are used throughout the app for consistent branding and messaging.
 */

/**
 * Application display name
 * Used in UI headers, about pages, and user-facing text
 */
export const APP_NAME = 'Athena Assistant';

/**
 * Application description
 * Used in about pages, app store listings, and user onboarding
 */
export const APP_DESCRIPTION =
  'A divine support companion for Sammy, providing behavior analysis, community connection, and expert clinical resources.';

/**
 * Application tagline/slogan
 * Used in headers and marketing copy
 */
export const APP_TAGLINE = 'Understanding together ✨';

/**
 * Application version
 * Should match app.json version
 */
export const APP_VERSION = '1.0.0';

/**
 * Default child name (fallback)
 * Used when child name is not available from profile
 */
export const DEFAULT_CHILD_NAME = 'Sammy';

/**
 * Application metadata object
 * Convenient export for accessing all metadata at once
 */
export const AppMetadata = {
  name: APP_NAME,
  description: APP_DESCRIPTION,
  tagline: APP_TAGLINE,
  version: APP_VERSION,
  defaultChildName: DEFAULT_CHILD_NAME,
} as const;

