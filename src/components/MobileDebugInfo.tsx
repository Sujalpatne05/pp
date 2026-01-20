import React, { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  detectDevice,
  matchesBreakpoint,
  getSafeViewport,
  getSafeAreaInsets,
} from "@/hooks/useDeviceDetection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

/**
 * Mobile Testing & Debug Component
 * Shows device information and responsive breakpoints
 * Only visible in development mode
 */
export function MobileDebugInfo() {
  const isMobile = useIsMobile();
  const [deviceInfo, setDeviceInfo] = useState<ReturnType<typeof detectDevice>>();
  const [viewport, setViewport] = useState<ReturnType<typeof getSafeViewport>>();
  const [safeAreaInsets, setSafeAreaInsets] = useState<ReturnType<typeof getSafeAreaInsets>>();

  useEffect(() => {
    setDeviceInfo(detectDevice());
    setViewport(getSafeViewport());
    setSafeAreaInsets(getSafeAreaInsets());

    const handleResize = () => {
      setDeviceInfo(detectDevice());
      setViewport(getSafeViewport());
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (import.meta.env.PROD) return null; // Hide in production

  if (!deviceInfo || !viewport) return null;

  return (
    <div className="fixed bottom-4 right-4 w-80 max-h-96 z-50">
      <Card className="bg-black/90 border-white/20 text-white text-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">📱 Mobile Debug</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-white/80">
          {/* Device Type */}
          <div className="space-y-1">
            <p className="font-semibold text-white">Device</p>
            <div className="flex gap-2">
              <Badge
                variant={deviceInfo.isMobile ? "default" : "outline"}
                className="text-xs"
              >
                Mobile
              </Badge>
              <Badge
                variant={deviceInfo.isTablet ? "default" : "outline"}
                className="text-xs"
              >
                Tablet
              </Badge>
              <Badge
                variant={deviceInfo.isDesktop ? "default" : "outline"}
                className="text-xs"
              >
                Desktop
              </Badge>
            </div>
          </div>

          {/* Screen Size */}
          <div className="space-y-1 border-t border-white/10 pt-2">
            <p className="font-semibold text-white">Screen Size</p>
            <p>{viewport.width}x{viewport.height}px</p>
            <p className="text-white/60">
              {deviceInfo.orientation.charAt(0).toUpperCase() +
                deviceInfo.orientation.slice(1)}
            </p>
          </div>

          {/* Breakpoints */}
          <div className="space-y-1 border-t border-white/10 pt-2">
            <p className="font-semibold text-white">Breakpoints</p>
            <div className="flex gap-1 flex-wrap">
              {["sm", "md", "lg", "xl", "2xl"].map((bp) => (
                <Badge
                  key={bp}
                  variant={
                    matchesBreakpoint(
                      bp as "sm" | "md" | "lg" | "xl" | "2xl"
                    )
                      ? "default"
                      : "outline"
                  }
                  className="text-xs"
                >
                  {bp}
                </Badge>
              ))}
            </div>
          </div>

          {/* Device Info */}
          <div className="space-y-1 border-t border-white/10 pt-2">
            <p className="font-semibold text-white">Info</p>
            <div className="space-y-0.5">
              <p>OS: {deviceInfo.os}</p>
              <p>Browser: {deviceInfo.browser}</p>
              <p>Touch: {deviceInfo.hasTouch ? "✓" : "✗"}</p>
            </div>
          </div>

          {/* Safe Area */}
          {(safeAreaInsets.top ||
            safeAreaInsets.right ||
            safeAreaInsets.bottom ||
            safeAreaInsets.left) && (
            <div className="space-y-1 border-t border-white/10 pt-2">
              <p className="font-semibold text-white">Safe Area</p>
              <div className="space-y-0.5">
                <p>Top: {safeAreaInsets.top}px</p>
                <p>Right: {safeAreaInsets.right}px</p>
                <p>Bottom: {safeAreaInsets.bottom}px</p>
                <p>Left: {safeAreaInsets.left}px</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default MobileDebugInfo;
