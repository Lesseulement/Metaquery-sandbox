import { expect, test } from '@playwright/test';

test('запросы выполняет локальный сервер YADRO', async ({ page }) => {
  await page.goto('/metaquery');
  await expect(page.getByText('API YADRO')).toBeVisible();
  const run = page.getByRole('button', { name: 'Выполнить' });
  const output = page.locator('pre');
  const pending = page.waitForResponse('**/api/v1/query');
  await run.click();
  const response = await pending;
  expect(response.fromServiceWorker()).toBe(false);
  expect(response.status()).toBe(200);
  await expect(output).toContainText('Иванов');
  await expect(output).toContainText('Кузнецова');

  const input = page.getByLabel('Редактор запроса MetaQuery');
  await input.press('Control+Home');
  await input.press('ArrowDown');
  await input.press('End');
  await input.press('Backspace');
  await input.press('1');
  await input.press('Control+Enter');
  await expect(output).toContainText('Петров');
  await expect(output).toContainText('Орлова');
  await expect(output).not.toContainText('Иванов');

  await page.getByText('Количество студентов').click();
  await run.click();
  await expect(output).toContainText('"total": 6');
  await page.getByText('Запрос с ошибкой').click();
  await run.click();
  await expect(page.getByText(/Строка 2, столбец 7.*MQ300/)).toBeVisible();
  await expect(page.locator('.squiggly-error')).toBeVisible();
});
