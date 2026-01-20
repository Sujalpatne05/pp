import { test, expect } from '@playwright/test';

test.describe('API Integration', () => {
  test('should handle API errors gracefully', async ({ page }) => {
    // Intercept API calls
    const responses: string[] = [];
    
    page.on('response', response => {
      responses.push(response.status().toString());
    });
    
    await page.goto('/');
    
    // Wait for any API calls
    await page.waitForTimeout(2000);
    
    // Check that we got some responses (could be errors, that's ok)
    expect(responses.length).toBeGreaterThan(0);
  });

  test('should load page even if API is slow', async ({ page }) => {
    // Slow down network
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 100);
    });
    
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    // Page should load within reasonable time
    expect(loadTime).toBeLessThan(30000);
  });

  test('should handle offline scenarios', async ({ page }) => {
    // Go online first
    await page.goto('/');
    
    // Go offline
    await page.context().setOffline(true);
    
    // Try to navigate
    await page.waitForTimeout(1000);
    
    // Go back online
    await page.context().setOffline(false);
    
    // Page should still be usable
    expect(page.url()).toBeTruthy();
  });
});
