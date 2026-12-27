import { test, expect } from '@playwright/test'

const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' })
const card = (page, name) => page.getByRole('article').filter({ hasText: name })

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('article')).toHaveCount(5)
})

test('directory filters and map open the same mobile provider', async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await button(page, '33880').click()
  await expect(page.getByPlaceholder(/ZIP/)).toHaveValue('33880')
  await button(page, 'A Domicilio').click()
  await page.getByRole('combobox').selectOption('battery')
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(card(page, 'Carlos Méndez Móvil')).toBeVisible()
  await button(page, '$55').click()
  await expect(page.getByRole('heading', { level: 2, name: 'Carlos Méndez Móvil' })).toBeVisible()
  await expect(button(page, /08:00 AM.*Reservado/i)).toBeDisabled()
})

test('language and theme work without losing the filtered directory', async ({ page }) => {
  await page.getByPlaceholder(/ZIP/).fill('33884')
  await expect(card(page, 'Chain of Lakes Garage')).toBeVisible()
  await page.getByTitle('Toggle Language').click()
  await expect(page.getByText('1 mechanic found')).toBeVisible()
  await page.getByTitle('Toggle Dark Mode').click()
  await expect(page.locator('#root > div').first()).toHaveCSS('background-color', 'rgb(16, 16, 16)')
  await page.getByTitle('Toggle Language').click()
  await expect(page.getByText('1 mecánico encontrado')).toBeVisible()
})

test('a demo booking blocks a slot and reaches the correct mechanic', async ({ page }) => {
  const car = '2023 Hyundai Sonata'
  await button(card(page, 'Carlos Méndez Móvil'), '09:30 AM').click()
  await button(page, /Batería.*45/).click()
  await page.getByPlaceholder(/Año, Marca/).fill(car)
  await button(page, /Confirmar Cita/).click()
  await button(page, 'Ver en Portal Mecánico').click()
  await expect(page.getByRole('combobox')).toHaveValue('m2')
  await expect(page.getByText(car)).toBeVisible()
  await expect(button(page, /09:30 AM.*Reservado/i)).toBeDisabled()
  await button(page, 'Aceptar').click()
  await expect(button(page, 'En Camino')).toBeVisible()
  await button(page, 'Explorar').click()
  await button(card(page, 'Carlos Méndez Móvil'), 'Ver Perfil y Reservar').click()
  await expect(button(page, /09:30 AM.*Reservado/i)).toBeDisabled()
})

test('manual blocks are scoped to the chosen provider and day', async ({ page }) => {
  await button(page, /Portal Mecánico/).click()
  await button(page, /08:00 AM.*OK/).click()
  await button(page, 'Explorar').click()
  await button(card(page, 'Apex Auto Care'), 'Ver Perfil y Reservar').click()
  await expect(button(page, /08:00 AM.*Bloqueado/i)).toBeDisabled()
  await button(page, /Dom.*27/).click()
  await expect(button(page.locator('.fixed'), '08:00 AM')).toBeEnabled()
})
