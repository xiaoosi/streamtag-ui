import { expect, test } from '@playwright/test';

test('demo pauses, keeps the chart mounted, then replays', async ({ page }) => {
  await page.goto('/?demo');
  const chart = page.getByTestId('line-chart');
  await page.getByRole('button', { name: 'Pause' }).click();
  const points = await chart.getAttribute('data-points');
  await chart.evaluate((el) => el.setAttribute('data-original', 'yes'));
  await page.waitForTimeout(650);
  await expect(chart).toHaveAttribute('data-points', points!);
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible({
    timeout: 20000,
  });
  await expect(chart).toHaveAttribute('data-points', '12');
  await expect(chart).toHaveAttribute('data-original', 'yes');
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(chart).toHaveAttribute('data-points', '1');
  await page.getByText('Edit in playground', { exact: false }).click();
  await expect(page.getByLabel('Example', { exact: true })).toHaveValue(
    'chart',
  );
  await expect(page.getByText('Play stream')).toBeVisible();
});
test('reduced motion shows a complete chart on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?demo');
  await expect(page.getByTestId('line-chart')).toHaveAttribute(
    'data-points',
    '12',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
