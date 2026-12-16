import { expect, test } from '@playwright/test';

test('demo pauses, keeps the chart mounted, then replays', async ({ page }) => {
  await page.goto('/?demo');
  const chart = page.getByTestId('line-chart');
  await expect(page.locator('.result p').first()).toContainText('48%');
  await expect(chart).toHaveAttribute('data-points', /^[1-6]$/, {
    timeout: 8000,
  });
  await expect(page.getByRole('slider')).toHaveCount(0);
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
  await expect(page.locator('.result p').last()).toContainText(
    'Try the slider',
  );
  const slider = page.getByRole('slider', { name: 'Cost reduction' });
  await expect(page.locator('.profit-box output')).toHaveText('$55.00k');
  await slider.press('End');
  await expect(page.locator('.profit-box output')).toHaveText('$64.30k');
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(slider).toHaveCount(0);
  await expect(chart).toHaveCount(0);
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
  const code = page.getByLabel('Streamed markup');
  await expect(code).toHaveCount(1);
  await expect(code.locator('.component-tag')).toHaveText([
    '<line-chart>',
    '</line-chart>',
    '<profit-slider>',
    '</profit-slider>',
  ]);
  await expect(code.locator('.html-tag').first()).toHaveText('<p>');
  await expect
    .poll(() =>
      code.evaluate(
        (el) =>
          el.scrollHeight > el.clientHeight &&
          el.scrollTop + el.clientHeight >= el.scrollHeight - 2,
      ),
    )
    .toBe(true);
  const reply = await code.textContent();
  await expect(page.getByRole('slider')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  await page.getByText('Edit in playground', { exact: false }).click();
  await expect(page.locator('textarea').first()).toHaveValue(reply!);
});
