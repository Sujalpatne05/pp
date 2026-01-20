# 📱 Mobile Development Examples

## Using Mobile Utilities in Your Code

### 1. Conditional Rendering Based on Device

```tsx
import { useIsMobile } from "@/hooks/use-mobile";

function ResponsiveComponent() {
  const isMobile = useIsMobile();

  return (
    <div>
      {isMobile ? (
        <MobileLayout>
          {/* Optimized for small screens */}
          <h1 className="text-2xl">Mobile Title</h1>
          <MobileNavigation />
        </MobileLayout>
      ) : (
        <DesktopLayout>
          {/* Full-featured desktop view */}
          <h1 className="text-4xl">Desktop Title</h1>
          <FullNavigation />
        </DesktopLayout>
      )}
    </div>
  );
}
```

---

### 2. Responsive Grid Layouts

```tsx
import { mobileResponsiveClasses } from "@/lib/mobile-utils";

function ResponsiveGrid() {
  return (
    <div className={`grid ${mobileResponsiveClasses.grid.cols1to3} gap-4`}>
      {/* 1 column on mobile, 2 on tablet, 3 on desktop */}
      <Card>Item 1</Card>
      <Card>Item 2</Card>
      <Card>Item 3</Card>
    </div>
  );
}
```

---

### 3. Detect Device Details

```tsx
import { detectDevice } from "@/hooks/useDeviceDetection";
import { useEffect, useState } from "react";

function DeviceInfo() {
  const [device, setDevice] = useState<ReturnType<typeof detectDevice>>();

  useEffect(() => {
    const info = detectDevice();
    setDevice(info);
  }, []);

  if (!device) return null;

  return (
    <div>
      <p>Device: {device.isMobile ? "Mobile" : "Desktop"}</p>
      <p>OS: {device.os}</p>
      <p>Browser: {device.browser}</p>
      <p>Screen: {device.screenWidth}x{device.screenHeight}</p>
      <p>Orientation: {device.orientation}</p>
      <p>Touch: {device.hasTouch ? "Yes" : "No"}</p>
    </div>
  );
}
```

---

### 4. Responsive Form

```tsx
import { mobileResponsiveClasses } from "@/lib/mobile-utils";

function ResponsiveForm() {
  return (
    <form className={`space-y-4 ${mobileResponsiveClasses.padding.section}`}>
      <div>
        <label className={mobileResponsiveClasses.text.h4}>Name</label>
        <input
          type="text"
          className={`w-full ${mobileResponsiveClasses.height.input} px-3 border rounded`}
          placeholder="Enter name"
        />
      </div>

      <div>
        <label className={mobileResponsiveClasses.text.h4}>Email</label>
        <input
          type="email"
          className={`w-full ${mobileResponsiveClasses.height.input} px-3 border rounded`}
          placeholder="Enter email"
        />
      </div>

      <button
        className={`w-full ${mobileResponsiveClasses.height.button} bg-blue-500 text-white rounded font-semibold`}
      >
        Submit
      </button>
    </form>
  );
}
```

---

### 5. Handle Orientation Changes

```tsx
import { useEffect, useState } from "react";
import { onOrientationChange } from "@/hooks/useDeviceDetection";

function OrientationAwareComponent() {
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");

  useEffect(() => {
    const unsubscribe = onOrientationChange((newOrientation) => {
      setOrientation(newOrientation);
      console.log("Device rotated to:", newOrientation);
    });

    return unsubscribe;
  }, []);

  return (
    <div>
      <p>Current Orientation: {orientation}</p>
      {orientation === "portrait" ? (
        <div className="flex flex-col gap-4">
          {/* Portrait layout */}
        </div>
      ) : (
        <div className="flex flex-row gap-4">
          {/* Landscape layout */}
        </div>
      )}
    </div>
  );
}
```

---

### 6. Breakpoint-Based Rendering

```tsx
import { matchesBreakpoint } from "@/hooks/useDeviceDetection";
import { useEffect, useState } from "react";

function BreakpointComponent() {
  const [isTablet, setIsTablet] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsTablet(matchesBreakpoint("md"));
      setIsDesktop(matchesBreakpoint("lg"));
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div>
      {!isTablet && <h1>Mobile</h1>}
      {isTablet && !isDesktop && <h1>Tablet</h1>}
      {isDesktop && <h1>Desktop</h1>}
    </div>
  );
}
```

---

### 7. Touch-Friendly Buttons

```tsx
import { getTouchTargetSize } from "@/hooks/useDeviceDetection";

function TouchFriendlyButton() {
  const minSize = getTouchTargetSize(); // 48px for touch, 32px for mouse

  return (
    <button
      className={`px-4`}
      style={{
        height: minSize,
        minHeight: minSize,
      }}
    >
      Click Me
    </button>
  );
}
```

---

### 8. Safe Area Support (Notched Devices)

```tsx
import { getSafeAreaInsets } from "@/hooks/useDeviceDetection";

function SafeAreaComponent() {
  const safeArea = getSafeAreaInsets();

  return (
    <div
      style={{
        paddingTop: `${safeArea.top}px`,
        paddingRight: `${safeArea.right}px`,
        paddingBottom: `${safeArea.bottom}px`,
        paddingLeft: `${safeArea.left}px`,
      }}
    >
      {/* Content stays within safe area */}
      Content here won't be under notch
    </div>
  );
}
```

---

### 9. Responsive Navigation

```tsx
import { useIsMobile } from "@/hooks/use-mobile";
import { Menu } from "lucide-react";
import { useState } from "react";

function ResponsiveNav() {
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="border-b">
      <div className="flex justify-between items-center p-4">
        <h1 className="text-xl font-bold">App</h1>

        {isMobile && (
          <button onClick={() => setMenuOpen(!menuOpen)}>
            <Menu className="w-6 h-6" />
          </button>
        )}

        <ul className={`${isMobile ? (menuOpen ? "block" : "hidden") : "flex"} gap-4`}>
          <li><a href="#home">Home</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </div>
    </nav>
  );
}
```

---

### 10. Responsive Table

```tsx
function ResponsiveTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm md:text-base">
        <thead>
          <tr className="border-b">
            <th className="p-2 text-left">Product</th>
            <th className="p-2 text-right">Price</th>
            <th className="p-2 text-right hidden md:table-cell">Quantity</th>
            <th className="p-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="p-2">Product 1</td>
            <td className="p-2 text-right">$10</td>
            <td className="p-2 text-right hidden md:table-cell">5</td>
            <td className="p-2 text-right">$50</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
```

---

### 11. Using Mobile Classes

```tsx
import { mobileResponsiveClasses } from "@/lib/mobile-utils";

function StyledComponent() {
  return (
    <section className={mobileResponsiveClasses.padding.section}>
      <h2 className={mobileResponsiveClasses.text.h2}>
        Responsive Heading
      </h2>

      <div className={`grid ${mobileResponsiveClasses.grid.cols1to3} ${mobileResponsiveClasses.gap.medium}`}>
        <div>Item 1</div>
        <div>Item 2</div>
        <div>Item 3</div>
      </div>

      <button className={`h-${mobileResponsiveClasses.height.button}`}>
        Action
      </button>
    </section>
  );
}
```

---

### 12. Mobile Menu with Sidebar

```tsx
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";

function MobileAwareSidebar() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  return (
    <div className="flex">
      {sidebarOpen && (
        <aside className={`${isMobile ? "fixed inset-0" : "w-64"} bg-gray-900 text-white p-4`}>
          <nav className="space-y-4">
            <a href="#home" className="block">Home</a>
            <a href="#products" className="block">Products</a>
            <a href="#settings" className="block">Settings</a>
          </nav>
          {isMobile && (
            <button onClick={() => setSidebarOpen(false)} className="mt-4">
              Close
            </button>
          )}
        </aside>
      )}

      <main className="flex-1">
        {isMobile && !sidebarOpen && (
          <button onClick={() => setSidebarOpen(true)}>☰ Menu</button>
        )}
        {/* Page content */}
      </main>
    </div>
  );
}
```

---

### 13. Testing Mobile Preview Integration

```tsx
// To test mobile preview in your component
function TestMobilePreview() {
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl sm:text-3xl md:text-4xl">
        Resize window or use mobile preview to test
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-blue-100 p-4 rounded">
            Card {i}
          </div>
        ))}
      </div>

      <button className="h-12 bg-blue-500 text-white px-4 rounded w-full sm:w-auto">
        Touch-friendly button (48px height)
      </button>
    </div>
  );
}
```

---

## 🎯 Quick Reference

### Imports
```tsx
// Mobile detection
import { useIsMobile } from "@/hooks/use-mobile";
import { detectDevice, matchesBreakpoint, onOrientationChange } from "@/hooks/useDeviceDetection";

// Utilities
import { mobileResponsiveClasses } from "@/lib/mobile-utils";

// Components
import MobilePreview from "@/components/MobilePreview";
import MobileDebugInfo from "@/components/MobileDebugInfo";
```

### Common Patterns
```tsx
// Check if mobile
const isMobile = useIsMobile();

// Get full device info
const device = detectDevice();

// Check specific breakpoint
const isDesktop = matchesBreakpoint("lg");

// Listen to orientation
useEffect(() => {
  const unsubscribe = onOrientationChange((orientation) => {
    // Handle orientation change
  });
  return unsubscribe;
}, []);

// Responsive classes
className={mobileResponsiveClasses.padding.section}
className={`grid ${mobileResponsiveClasses.grid.cols1to3}`}
```

---

**Ready to build mobile-first! 🚀**
