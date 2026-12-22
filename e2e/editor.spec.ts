import { expect, test } from '@playwright/test';

test('запуск кнопкой и Ctrl+Enter возвращает результаты выбранных запросов', async ({ page }) => {
  await page.goto('/metaquery');
  await page.getByRole('button', { name: 'Выполнить' }).click();
  await expect(page.getByText('Выполняем запрос…')).toBeVisible();
  await expect(page.locator('pre')).toContainText('Анна');
  await page.getByText('Количество студентов').click();
  await page.getByLabel('Редактор запроса MetaQuery').press('Control+Enter');
  await expect(page.locator('pre')).toHaveText('5');
});

test('подсказка Monaco и очистка ошибки после исправления', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Запрос с ошибкой').click();
  const run = page.getByRole('button', { name: 'Выполнить' });
  await run.click();
  const result = page.getByRole('region', { name: 'Результат' });
  await expect(result.getByRole('alert')).toContainText('Строка 2, столбец 1');
  const marker = page.locator('.squiggly-error');
  await expect(marker).toBeVisible();
  await page.locator('.view-lines').getByText('wher', { exact: true }).hover();
  await expect(
    page.getByRole('tooltip').filter({ hasText: 'Ожидалось ключевое слово where.' }),
  ).toBeVisible();
  const input = page.getByLabel('Редактор запроса MetaQuery');
  await input.press('Control+Home');
  await input.press('ArrowDown');
  for (let i = 0; i < 4; i++) await input.press('ArrowRight');
  await input.press('e');
  await expect(marker).toHaveCount(0);
  await run.click();
  await expect(page.locator('pre')).toContainText('Анна');
});
