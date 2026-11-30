import { test, expect } from '../e2e/fixtures'
import { createPool } from '../../src/server/database'
import { seedDemo } from '../../src/server/seedRecords'

test('синтетический дневник на всех экранах', async ({ page, account }, info) => {
  const admin = createPool(process.env['HEALTH_E2E_ADMIN_URL'])
  const runtime = createPool(process.env['HEALTH_E2E_RUNTIME_URL'])
  const today = new Date('2026-10-14T12:00:00Z')
  try {
    await seedDemo(admin, runtime, { login: account.login, timezone: account.timezone }, today)
  } finally {
    await Promise.all([admin.end(), runtime.end()])
  }
  await page.clock.setFixedTime(today)
  await page.goto('/#today')
  const nav = page.getByRole('navigation', { name: 'Разделы дневника', exact: true })
  const theme = process.env['HEALTH_CAPTURE_THEME'] ?? 'light'
  if (theme !== 'light' && theme !== 'dark') throw new Error('Неподдерживаемая тема')
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
  for (const title of ['Сегодня', 'Питание', 'Активность', 'Вес', 'Фото', 'Документы', 'Профиль', 'Настройки']) {
    await nav.getByRole('link', { name: title, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
    await expect(page.getByRole('main').getByRole('status').filter({ hasText: /^Загружаем/ })).toHaveCount(0)
    await page.screenshot({ path: info.outputPath(title + '-' + theme + '.png'), fullPage: true, animations: 'disabled' })
    for (const width of [360, 390, 768, 1024, 1280, 1440, 1920, 2560]) {
      const original = page.viewportSize()
      if (!original) throw new Error('Проверка требует заданного viewport')
      await page.setViewportSize({ width, height: original.height })
      expect(await page.evaluate(() => document.documentElement.scrollWidth), title + ' @ ' + String(width))
        .toBeLessThanOrEqual(width)
      await page.setViewportSize(original)
    }
  }
})
