import axe from 'axe-core'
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
  const theme = process.env['HEALTH_CAPTURE_THEME'] ?? 'light'
  if (theme !== 'light' && theme !== 'dark') throw new Error('Неподдерживаемая тема')
  await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
  await page.goto('/#today')
  await page.evaluate(axe.source)
  const nav = page.getByRole('navigation', { name: 'Разделы дневника', exact: true })
  for (const title of ['Сегодня', 'Питание', 'Активность', 'Вес', 'Фото', 'Документы', 'Профиль', 'Настройки']) {
    await nav.getByRole('link', { name: title, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
    await expect(page.getByRole('main').getByRole('status').filter({ hasText: /^Загружаем/ })).toHaveCount(0)
    if (title === 'Сегодня' && info.project.name === 'chromium') {
      await page.getByRole('link', { name: 'Записать вес', exact: true }).hover()
    }
    const violations = await page.evaluate(async () => {
      const results = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
      return results.violations.map(result => ({ id: result.id, targets: result.nodes.map(node => node.target) }))
    })
    expect.soft(violations, title + ' — ' + theme).toEqual([])
    await page.mouse.move(0, 0)
    await page.screenshot({ path: info.outputPath(title + '-' + theme + '.png'), fullPage: true, animations: 'disabled' })
    if (title === 'Сегодня') {
      await page.screenshot({ path: info.outputPath('overview-' + theme + '.png'), animations: 'disabled' })
    }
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
