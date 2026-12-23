import { test, expect } from '@playwright/test';

test.describe('ORB CLASH: CHAIN REACTION E2E Tests', () => {
  test('loads game container and mounts canvas successfully', async ({ page }) => {
    await page.goto('/');

    // Wait for the container to mount
    const container = page.locator('#game-container');
    await expect(container).toBeVisible();

    // Verify canvas is created by Phaser
    const canvas = page.locator('#game-container canvas');
    await expect(canvas).toBeVisible({ timeout: 10000 });
  });

  test('verifies YouTube Playables SDK presence and lifecycle hook invocation', async ({ page }) => {
    // Expose fake mock ytgame on window prior to navigation
    await page.addInitScript(() => {
      (window as unknown as { ytgame: unknown }).ytgame = {
        IN_PLAYABLES_ENV: true,
        game: {
          firstFrameReady: () => {
            (window as unknown as { __firstFrameCalled: boolean }).__firstFrameCalled = true;
          },
          gameReady: () => {
            (window as unknown as { __gameReadyCalled: boolean }).__gameReadyCalled = true;
          },
          loadData: async () => null,
          saveData: async () => {}
        },
        system: {
          isAudioEnabled: () => true,
          onAudioEnabledChange: () => {},
          onPause: () => {},
          onResume: () => {}
        },
        engagement: {
          sendScore: async () => {}
        }
      };
    });

    await page.goto('/');

    // Verify firstFrameReady and gameReady are called through lifecycle
    await page.waitForFunction(() => (window as unknown as { __firstFrameCalled?: boolean }).__firstFrameCalled === true, { timeout: 10000 });
    await page.waitForFunction(() => (window as unknown as { __gameReadyCalled?: boolean }).__gameReadyCalled === true, { timeout: 10000 });
  });
});
