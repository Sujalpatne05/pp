/**
 * Enhanced Mobile Utilities
 * Provides device detection, viewport management, and mobile-specific helpers
 */

export interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenWidth: number;
  screenHeight: number;
  orientation: "portrait" | "landscape";
  hasTouch: boolean;
  browser: string;
  os: string;
}

/**
 * Detect current device type and capabilities
 */
export function detectDevice(): DeviceInfo {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      screenWidth: 1440,
      screenHeight: 900,
      orientation: "landscape",
      hasTouch: false,
      browser: "unknown",
      os: "unknown",
    };
  }

  const ua = navigator.userAgent.toLowerCase();
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;

  // Device detection
  const isMobile =
    /mobile|phone|android|iphone|webos|blackberry|iemobile/.test(ua) ||
    screenWidth < 768;
  const isTablet =
    /tablet|ipad|kindle|playbook/.test(ua) || (screenWidth >= 768 && screenWidth < 1024);
  const isDesktop = screenWidth >= 1024;

  // OS detection
  let os = "unknown";
  if (/windows/.test(ua)) os = "Windows";
  else if (/macintosh|macos/.test(ua)) os = "macOS";
  else if (/android/.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/.test(ua)) os = "iOS";
  else if (/linux/.test(ua)) os = "Linux";

  // Browser detection
  let browser = "unknown";
  if (/chrome/.test(ua) && !/edg/.test(ua)) browser = "Chrome";
  else if (/edg/.test(ua)) browser = "Edge";
  else if (/firefox/.test(ua)) browser = "Firefox";
  else if (/safari/.test(ua)) browser = "Safari";
  else if (/trident|msie/.test(ua)) browser = "IE";

  return {
    isMobile,
    isTablet,
    isDesktop,
    screenWidth,
    screenHeight,
    orientation: screenHeight > screenWidth ? "portrait" : "landscape",
    hasTouch: () => "ontouchstart" in window || navigator.maxTouchPoints > 0,
    browser,
    os,
  };
}

/**
 * Check if device supports touch
 */
export function supportsTouch(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
}

/**
 * Get safe viewport dimensions (accounting for toolbars, notches, etc.)
 */
export function getSafeViewport(): {
  width: number;
  height: number;
  top: number;
  left: number;
} {
  if (typeof window === "undefined") {
    return { width: 1440, height: 900, top: 0, left: 0 };
  }

  return {
    width: window.innerWidth,
    height: window.innerHeight,
    top: window.visualViewport?.offsetTop || 0,
    left: window.visualViewport?.offsetLeft || 0,
  };
}

/**
 * Check if viewport matches a breakpoint
 */
export function matchesBreakpoint(
  breakpoint: "sm" | "md" | "lg" | "xl" | "2xl"
): boolean {
  if (typeof window === "undefined") return false;

  const breakpoints = {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    "2xl": 1536,
  };

  const width = window.innerWidth;
  return width >= breakpoints[breakpoint];
}

/**
 * Debounce orientation change events
 */
export function onOrientationChange(
  callback: (orientation: "portrait" | "landscape") => void
): () => void {
  let timeout: NodeJS.Timeout;

  const handleChange = () => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      const orientation =
        window.innerHeight > window.innerWidth ? "portrait" : "landscape";
      callback(orientation);
    }, 100);
  };

  window.addEventListener("orientationchange", handleChange);
  window.addEventListener("resize", handleChange);

  return () => {
    window.removeEventListener("orientationchange", handleChange);
    window.removeEventListener("resize", handleChange);
    clearTimeout(timeout);
  };
}

/**
 * Format dimensions for responsive displays
 */
export function formatDimensions(
  width: number,
  height: number
): "mobile" | "tablet" | "desktop" {
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

/**
 * Get recommended touch target size (WCAG AA)
 */
export function getTouchTargetSize(): number {
  return supportsTouch() ? 48 : 32; // 48px for touch, 32px for mouse
}

/**
 * Safe area insets (for notched devices)
 */
export function getSafeAreaInsets(): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  if (typeof CSS === "undefined" || typeof CSS.supports === "undefined") {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }

  // Try to get safe-area-inset values
  if (CSS.supports("padding-top: max(env(safe-area-inset-top))")) {
    const root = document.documentElement;
    const top =
      parseInt(
        getComputedStyle(root).getPropertyValue("--safe-area-inset-top")
      ) || 0;
    const right =
      parseInt(
        getComputedStyle(root).getPropertyValue("--safe-area-inset-right")
      ) || 0;
    const bottom =
      parseInt(
        getComputedStyle(root).getPropertyValue("--safe-area-inset-bottom")
      ) || 0;
    const left =
      parseInt(
        getComputedStyle(root).getPropertyValue("--safe-area-inset-left")
      ) || 0;

    return { top, right, bottom, left };
  }

  return { top: 0, right: 0, bottom: 0, left: 0 };
}
