import type { PlatformId } from '../types/release';

export interface ClientPlatformInfo {
  isMobile: boolean;
  recommendedPlatformId: PlatformId;
  isDetected: boolean;
}

export const DEFAULT_SERVER_PLATFORM_INFO: ClientPlatformInfo = {
  isMobile: false,
  recommendedPlatformId: 'windows-x64',
  isDetected: false,
};

/**
 * Pure client-side OS / form-factor detector.
 * Never touches `window` or `navigator` directly so it stays safe to import
 * from server modules and deterministic in tests.
 */
export function detectClientPlatform(
  userAgent: string | null | undefined,
  platformHint?: string | null
): ClientPlatformInfo {
  const ua = (userAgent ?? '').trim();
  const hint = (platformHint ?? '').trim();

  if (!ua && !hint) {
    return DEFAULT_SERVER_PLATFORM_INFO;
  }

  const combined = `${ua} ${hint}`.toLowerCase();

  // Detect phones/tablets first so mobile visitors do not receive fake mobile installers.
  const isMobile =
    /\b(iphone|ipad|ipod|android|mobile|windows phone|blackberry|opera mini|iemobile)\b/i.test(
      ua
    );

  if (isMobile) {
    return {
      isMobile: true,
      recommendedPlatformId: 'windows-x64',
      isDetected: true,
    };
  }

  if (combined.includes('mac') || combined.includes('darwin')) {
    return {
      isMobile: false,
      recommendedPlatformId: 'macos-arm64',
      isDetected: true,
    };
  }

  if (combined.includes('linux') || combined.includes('x11') || combined.includes('ubuntu')) {
    return {
      isMobile: false,
      recommendedPlatformId: 'linux-x64',
      isDetected: true,
    };
  }

  if (combined.includes('win')) {
    return {
      isMobile: false,
      recommendedPlatformId: 'windows-x64',
      isDetected: true,
    };
  }

  return {
    isMobile: false,
    recommendedPlatformId: 'windows-x64',
    isDetected: false,
  };
}
