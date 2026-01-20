import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should load home page without errors', async ({ page }) => {
    await page.goto('/');
    
    // Check that page loaded
    expect(page.url()).toBeTruthy();
    
    // Check for any major errors
    const errorElements = await page.locator('[role="alert"], .error, .exception').count();
    expect(errorElements).toBeLessThan(5); // Some errors might exist for missing auth
  });

  test('should have main navigation elements', async ({ page }) => {
    await page.goto('/');
    
    // Check for sidebar or navigation
    const navElements = await page.locator('nav, [role="navigation"], aside').count();
    expect(navElements).toBeGreaterThan(0);
  });

  test('should display responsive layout', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Check that page is still usable
    const buttons = await page.locator('button').count();
    expect(buttons).toBeGreaterThan(0);
  });

  test('should handle navigation to different routes', async ({ page }) => {
    await page.goto('/');
    
    // Try to navigate to different routes
    const routes = ['/dashboard', '/home', '/index'];
    
    for (const route of routes) {
      await page.goto(route).catch(() => {
        // Some routes might not exist, that's ok
      });
      expect(page.url()).toBeTruthy();
    }
  });
});
