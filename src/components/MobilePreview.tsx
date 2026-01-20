import React, { useState } from "react";
import { Smartphone, Tablet, Monitor, X } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface MobilePreviewProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

type DeviceType = "mobile" | "tablet" | "desktop";

interface DeviceDimensions {
  width: number;
  height: number;
  name: string;
}

const DEVICE_SIZES: Record<DeviceType, DeviceDimensions> = {
  mobile: { width: 375, height: 667, name: "iPhone SE" },
  tablet: { width: 768, height: 1024, name: "iPad" },
  desktop: { width: 1440, height: 900, name: "Desktop" },
};

export function MobilePreview({ isOpen, onClose }: MobilePreviewProps) {
  const [currentDevice, setCurrentDevice] = useState<DeviceType>("mobile");
  const [showGrid, setShowGrid] = useState(false);

  const device = DEVICE_SIZES[currentDevice];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Mobile Preview</DialogTitle>
          <DialogDescription>
            Preview your app on different devices
          </DialogDescription>
        </DialogHeader>

        {/* Device Selector */}
        <div className="flex gap-2 mb-4">
          <Button
            variant={currentDevice === "mobile" ? "default" : "outline"}
            onClick={() => setCurrentDevice("mobile")}
            className="gap-2"
          >
            <Smartphone className="w-4 h-4" />
            Mobile
          </Button>
          <Button
            variant={currentDevice === "tablet" ? "default" : "outline"}
            onClick={() => setCurrentDevice("tablet")}
            className="gap-2"
          >
            <Tablet className="w-4 h-4" />
            Tablet
          </Button>
          <Button
            variant={currentDevice === "desktop" ? "default" : "outline"}
            onClick={() => setCurrentDevice("desktop")}
            className="gap-2"
          >
            <Monitor className="w-4 h-4" />
            Desktop
          </Button>

          <div className="flex-1" />

          <Button
            variant={showGrid ? "default" : "outline"}
            onClick={() => setShowGrid(!showGrid)}
            size="sm"
          >
            {showGrid ? "Hide" : "Show"} Grid
          </Button>

          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Device Preview */}
        <div className="flex-1 flex items-center justify-center bg-gray-100 rounded-lg overflow-hidden p-4">
          <div
            className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            style={{
              width: `${device.width}px`,
              height: `${device.height}px`,
              maxWidth: "100%",
              maxHeight: "100%",
            }}
          >
            {/* Device Header */}
            <div className="bg-gray-900 text-white px-6 py-2 text-center text-sm font-semibold">
              {device.name} ({device.width}x{device.height})
            </div>

            {/* Device Content */}
            <div
              className={`flex-1 overflow-auto ${
                showGrid ? "bg-gradient-to-br from-blue-50 to-transparent" : ""
              }`}
              style={{
                backgroundImage: showGrid
                  ? `
                    repeating-linear-gradient(
                      0deg,
                      transparent,
                      transparent 19px,
                      #e5e7eb 19px,
                      #e5e7eb 20px
                    ),
                    repeating-linear-gradient(
                      90deg,
                      transparent,
                      transparent 19px,
                      #e5e7eb 19px,
                      #e5e7eb 20px
                    )
                  `
                  : "none",
              }}
            >
              <iframe
                src="http://localhost:5173"
                className="w-full h-full border-none"
                title="Mobile Preview"
              />
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded">
          <p className="font-semibold mb-1">💡 Tips:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Test all interactions and UI elements at this screen size</li>
            <li>Enable grid to check alignment and spacing</li>
            <li>Check orientation changes if available</li>
            <li>Test form inputs and touch interactions</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default MobilePreview;
