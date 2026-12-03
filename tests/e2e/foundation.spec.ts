import { test, expect } from '@playwright/test'

test('La página principal de MULTINAO funciona', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('MULTINAO')

  await expect(
    page.getByRole('heading', { name: 'MULTINAO' })
  ).toBeVisible()
})

test('El backend de MULTINAO responde', async ({ request }) => {
  const response = await request.get(
    'http://127.0.0.1:8787/api/health'
  )

  expect(response.status()).toBe(200)

  const data = await response.json()

  expect(data.success).toBe(true)
  expect(data.project).toBe('MULTINAO')
  expect(data.status).toBe('online')
})
